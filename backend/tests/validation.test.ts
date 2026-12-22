import request from "supertest";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";

// Replace the database with a fake, so the tests run without MySQL
jest.mock("../src/utils/dal_mysql", () => ({
  __esModule: true,
  default: { execute: jest.fn() },
}));
import dal_mysql from "../src/utils/dal_mysql";
import { createApp } from "../src/app";
import { ASSETS_DIR } from "../src/middlewares/Upload";

const execute = dal_mysql.execute as jest.Mock;
process.env.JWT_SECRET = "test-secret";
const app = createApp();
const adminToken = jwt.sign({ id: 2, level: 1 }, "test-secret", { expiresIn: "1h" });

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  execute.mockReset();
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe("bad input gets a 400, not a 500", () => {
  const user = { firstName: "Dana", lastName: "Levi", email: "dana@site.dev", password: "long-enough" };

  it.each([
    ["a first name longer than its column", { firstName: "a".repeat(46) }],
    ["a last name longer than its column", { lastName: "a".repeat(46) }],
    ["a name that is an object", { firstName: { x: 1 } }],
    ["a name that is only spaces", { firstName: "   " }],
    ["a password sent as a number", { password: 1234567890 }],
    ["a password longer than bcrypt can read (72 bytes)", { password: "a".repeat(73) }],
    ["a Hebrew password over 72 bytes", { password: "א".repeat(37) }],
    ["an email that is not an email", { email: "dana" }],
    ["an email sent as a list", { email: ["dana@site.dev"] }],
  ])("register: %s", async (_name, change) => {
    const res = await request(app).post("/auth/register").send({ ...user, ...change });
    expect(res.status).toBe(400);
    expect(typeof res.body.message).toBe("string");
    expect(execute).not.toHaveBeenCalled();
  });

  it("login: a password sent as a number", async () => {
    const res = await request(app).post("/auth/login").send({ email: "a@b.co", password: 12345678 });
    expect(res.status).toBe(400);
  });

  it("broken JSON", async () => {
    const res = await request(app).post("/auth/login").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/json/i);
  });
});

describe("capital letters in an email", () => {
  it("don't matter when registering", async () => {
    execute.mockResolvedValue([]);
    const res = await request(app)
      .post("/auth/register")
      .send({ firstName: "A", lastName: "B", email: "Dana@Site.dev", password: "long-enough" });
    expect(res.status).toBe(201);
    expect(execute.mock.calls[0][1]).toEqual(["dana@site.dev"]);
    expect(execute.mock.calls[1][1][2]).toBe("dana@site.dev");
  });

  it("don't matter when logging in", async () => {
    execute.mockResolvedValue([]);
    await request(app).post("/auth/login").send({ email: "Dana@Site.dev", password: "x" });
    expect(execute.mock.calls[0][1]).toEqual(["dana@site.dev"]);
  });
});

describe("adding a vacation", () => {
  const valid = { destination: "Lisbon", description: "Sunny", startDate: day(30), endDate: day(35), price: "900" };
  const add = (change: Record<string, string> = {}) => {
    execute.mockResolvedValueOnce([{ level: 1 }]); // the admin check
    const req = request(app).post("/vacations").set("Authorization", `Bearer ${adminToken}`);
    Object.entries({ ...valid, ...change }).forEach(([k, v]) => req.field(k, v));
    return req.attach("image", Buffer.from("x"), { filename: "a.png", contentType: "image/png" });
  };

  it.each([
    ["a destination longer than its column", { destination: "a".repeat(46) }],
    ["a description longer than its column", { description: "a".repeat(1001) }],
    ["a date that doesn't exist", { startDate: "2027-02-30" }],
    ["a start date in the past", { startDate: "2020-01-01" }],
    ["a price that isn't a number", { price: "cheap" }],
  ])("rejects %s and deletes the uploaded image", async (_name, change) => {
    const unlink = jest.spyOn(fs, "unlink");
    const res = await add(change);
    expect(res.status).toBe(400);
    expect(typeof res.body.error).toBe("string");

    expect(unlink).toHaveBeenCalledTimes(1);
    const uploaded = String(unlink.mock.calls[0][0]);
    expect(path.dirname(uploaded)).toBe(ASSETS_DIR);
    await new Promise((r) => setTimeout(r, 50));
    expect(fs.existsSync(uploaded)).toBe(false);
  });

  it("looks for a duplicate by destination and start date together", async () => {
    const pending = add();
    execute.mockResolvedValueOnce([{ id: 9 }]);
    const res = await pending;
    expect(res.status).toBe(409);
    expect(execute.mock.calls[1][1]).toEqual(["Lisbon", valid.startDate]);
  });
});

describe("login doesn't reveal who is registered", () => {
  it("does the same password work for an unknown email", async () => {
    const compare = jest.spyOn(bcrypt, "compare");
    execute.mockResolvedValueOnce([]);
    const res = await request(app).post("/auth/login").send({ email: "nobody@site.dev", password: "whatever" });
    expect(res.status).toBe(401);
    expect(compare).toHaveBeenCalledTimes(1);
  });
});

describe("admin rights come from the database", () => {
  it("refuses an old admin token after the user was demoted", async () => {
    execute.mockResolvedValueOnce([{ level: 0 }]);
    const res = await request(app).delete("/vacations/5").set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(403);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("refuses an admin token whose user no longer exists", async () => {
    execute.mockResolvedValueOnce([]);
    const res = await request(app).delete("/vacations/5").set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(403);
  });
});

describe("two people registering the same email at once", () => {
  it("answers 409 when the database rejects the second one", async () => {
    execute.mockResolvedValueOnce([]).mockRejectedValueOnce(Object.assign(new Error("dup"), { code: "ER_DUP_ENTRY" }));
    const res = await request(app)
      .post("/auth/register")
      .send({ firstName: "A", lastName: "B", email: "a@b.co", password: "long-enough" });
    expect(res.status).toBe(409);
  });
});

describe("health check", () => {
  it("says which version is running", async () => {
    process.env.RENDER_GIT_COMMIT = "e130909abcdef";
    const res = await request(app).get("/health");
    expect(res.body).toEqual({ ok: true, commit: "e130909" });
    delete process.env.RENDER_GIT_COMMIT;
  });
});
