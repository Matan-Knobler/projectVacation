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

const tokenFor = (id: number, level: number) =>
  jwt.sign({ id, level }, process.env.JWT_SECRET!, { expiresIn: "1h" });
const userToken = tokenFor(1, 0);
const adminToken = tokenFor(2, 1);

beforeEach(() => execute.mockReset());

// Admin routes first ask the database for the user's current level
const adminCheck = () => execute.mockResolvedValueOnce([{ level: 1 }]);

describe("authentication", () => {
  it("rejects a like from a guest without a token", async () => {
    const res = await request(app).post("/follows/3");
    expect(res.status).toBe(401);
    expect(execute).not.toHaveBeenCalled();
  });

  it("rejects adding a vacation without a token", async () => {
    const res = await request(app).post("/vacations");
    expect(res.status).toBe(401);
  });

  it("rejects an invalid token with 401, not 500", async () => {
    const res = await request(app).get("/vacations").set("Authorization", "Bearer nonsense");
    expect(res.status).toBe(401);
  });

  it("rejects an expired token", async () => {
    const expired = jwt.sign({ id: 1, level: 0 }, "test-secret", { expiresIn: -10 });
    const res = await request(app).get("/vacations").set("Authorization", `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });
});

describe("public vacation list", () => {
  it("shows the vacations to a guest with no token, with nothing liked", async () => {
    execute.mockResolvedValueOnce([
      { id: 1, destination: "Lisbon", followersCount: "3", isFollowing: "0" },
    ]);
    const res = await request(app).get("/vacations");

    expect(res.status).toBe(200);
    expect(res.body[0]).toMatchObject({ destination: "Lisbon", followersCount: 3, isFollowing: false });
    expect(execute.mock.calls[0][1]).toEqual([0]); // no user id for a guest
  });

  it("uses the signed-in user's id when there is a token", async () => {
    execute.mockResolvedValueOnce([]);
    const res = await request(app).get("/vacations").set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(execute.mock.calls[0][1]).toEqual([1]);
  });
});

describe("login", () => {
  it("sends user input to MySQL as a parameter, never inside the SQL", async () => {
    execute.mockResolvedValue([]);
    const attack = "' OR 1=1 -- ";
    const res = await request(app).post("/auth/login").send({ email: attack, password: "x" });

    expect(res.status).toBe(401);
    const [sql, params] = execute.mock.calls[0];
    expect(sql).not.toContain(attack);
    expect(params).toEqual([attack]);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const hash = await bcrypt.hash("right", 4);
    execute.mockResolvedValueOnce([{ id: 1, email: "a@b.co", password: hash, level: 0 }]);
    const wrongPassword = await request(app).post("/auth/login").send({ email: "a@b.co", password: "wrong" });

    execute.mockResolvedValueOnce([]);
    const unknownEmail = await request(app).post("/auth/login").send({ email: "x@b.co", password: "wrong" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it("returns a token with the user's level and never the password", async () => {
    const hash = await bcrypt.hash("right", 4);
    execute.mockResolvedValueOnce([{ id: 7, email: "a@b.co", password: hash, level: 1 }]);
    const res = await request(app).post("/auth/login").send({ email: "a@b.co", password: "right" });

    expect(res.status).toBe(200);
    expect(res.body.user.password).toBeUndefined();
    expect(jwt.verify(res.body.token, "test-secret")).toMatchObject({ id: 7, level: 1 });
  });
});

describe("admin-only routes", () => {
  it("does not let a regular user delete a vacation", async () => {
    const res = await request(app).delete("/vacations/5").set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(403);
    expect(execute).not.toHaveBeenCalled();
  });

  it("lets an admin delete a vacation", async () => {
    adminCheck();
    execute
      .mockResolvedValueOnce([{ id: 5, image: "https://images.unsplash.com/photo-1" }])
      .mockResolvedValueOnce({ affectedRows: 1 });
    const res = await request(app).delete("/vacations/5").set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  it("rejects an id that is not a number", async () => {
    const res = await request(app).delete("/vacations/abc").set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
  });
});

describe("vacation validation", () => {
  const send = (fields: Record<string, string>) => {
    const req = request(app).put("/vacations/5").set("Authorization", `Bearer ${adminToken}`);
    Object.entries(fields).forEach(([k, v]) => req.field(k, v));
    return req;
  };
  const valid = {
    destination: "Lisbon",
    description: "Sunny",
    startDate: "2027-05-01",
    endDate: "2027-05-06",
    price: "900",
  };

  beforeEach(() => {
    adminCheck();
    execute.mockResolvedValueOnce([{ id: 5, image: "old.jpg" }]);
  });

  it("rejects an end date before the start date", async () => {
    const res = await send({ ...valid, endDate: "2027-04-01" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/end date/i);
  });

  it("rejects a price outside $1–$10,000", async () => {
    const res = await send({ ...valid, price: "50000" });
    expect(res.status).toBe(400);
  });

  it("rejects a destination and start date that another vacation already uses", async () => {
    execute.mockResolvedValueOnce([{ id: 9, destination: "Lisbon" }]);
    const res = await send(valid);
    expect(res.status).toBe(409);
  });
});

describe("follows", () => {
  it("takes the user from the token, not from the request", async () => {
    execute
      .mockResolvedValueOnce([{ id: 3 }]) // vacation exists
      .mockResolvedValueOnce({}) // insert
      .mockResolvedValueOnce([{ count: 4 }]); // new count
    const res = await request(app).post("/follows/3").set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ vacationId: 3, isFollowing: true, followersCount: 4 });
    expect(execute.mock.calls[1][1]).toEqual([1, 3]); // user 1 from the token
  });

  it("no longer exposes the list of who follows what", async () => {
    const res = await request(app).get("/follows").set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(404);
  });
});

describe("registration", () => {
  it("rejects a password shorter than 8 characters", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ firstName: "A", lastName: "B", email: "a@b.co", password: "1234567" });
    expect(res.status).toBe(400);
    expect(execute).not.toHaveBeenCalled();
  });
});

describe("image upload", () => {
  it("saves the file with an image extension, not the one from its name", async () => {
    adminCheck();
    execute
      .mockResolvedValueOnce([{ id: 5, image: "https://images.unsplash.com/photo-1" }]) // existing
      .mockResolvedValueOnce([]) // no other vacation with this destination
      .mockResolvedValueOnce({ affectedRows: 1 }) // update
      .mockResolvedValueOnce([{ id: 5 }]); // updated vacation

    const res = await request(app)
      .put("/vacations/5")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("destination", "Lisbon")
      .field("description", "Sunny")
      .field("startDate", "2027-05-01")
      .field("endDate", "2027-05-06")
      .field("price", "900")
      .attach("image", Buffer.from("<script>alert(1)</script>"), {
        filename: "evil.html",
        contentType: "image/png",
      });

    expect(res.status).toBe(200);
    const saved = execute.mock.calls
      .flatMap((call) => call[1] ?? [])
      .find((value: unknown) => typeof value === "string" && value.endsWith(".png")) as string;
    expect(saved).toMatch(/^\d+-[0-9a-f-]+\.png$/);
    fs.unlinkSync(path.join(ASSETS_DIR, saved));
  });
});
