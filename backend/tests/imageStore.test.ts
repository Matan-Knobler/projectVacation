import request from "supertest";
import jwt from "jsonwebtoken";
import fs from "fs";

jest.mock("../src/utils/dal_mysql", () => ({ __esModule: true, default: { execute: jest.fn() } }));
jest.mock("cloudinary", () => ({ v2: { uploader: { upload: jest.fn(), destroy: jest.fn() } } }));
import { v2 as cloudinary } from "cloudinary";
import dal_mysql from "../src/utils/dal_mysql";
import { createApp } from "../src/app";

const execute = dal_mysql.execute as jest.Mock;
const upload = cloudinary.uploader.upload as jest.Mock;
const destroy = cloudinary.uploader.destroy as jest.Mock;
process.env.JWT_SECRET = "test-secret";
const app = createApp();
const token = jwt.sign({ id: 2, level: 1 }, "test-secret");

const OLD = "https://res.cloudinary.com/demo/image/upload/v1/vacations/old.jpg";
const NEW = "https://res.cloudinary.com/demo/image/upload/v2/vacations/new.png";
const trip = { destination: "Lisbon", description: "Sunny", startDate: "2099-05-01", endDate: "2099-05-06", price: "900" };

const send = (method: "post" | "put", url: string) => {
  const req = request(app)[method](url).set("Authorization", `Bearer ${token}`);
  Object.entries(trip).forEach(([k, v]) => req.field(k, v));
  return req.attach("image", Buffer.from("x"), { filename: "a.png", contentType: "image/png" });
};

beforeEach(() => {
  [execute, upload, destroy].forEach((mock) => mock.mockReset());
  execute.mockResolvedValueOnce([{ level: 1 }]); // the admin check
  upload.mockResolvedValue({ secure_url: NEW });
  destroy.mockResolvedValue({ result: "ok" });
  process.env.CLOUDINARY_URL = "cloudinary://key:secret@demo";
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  delete process.env.CLOUDINARY_URL;
  jest.restoreAllMocks();
});

it("keeps a new photo on Cloudinary, and no copy on the server", async () => {
  execute.mockResolvedValueOnce([]).mockResolvedValueOnce({ affectedRows: 1 });
  expect((await send("post", "/vacations")).status).toBe(201);
  expect(execute.mock.calls[2][1]).toContain(NEW);
  await new Promise((r) => setTimeout(r, 50));
  expect(fs.existsSync(upload.mock.calls[0][0])).toBe(false);
});

it("answers 400 when the file isn't really a photo", async () => {
  execute.mockResolvedValueOnce([]);
  upload.mockRejectedValue({ http_code: 400, message: "Invalid image file" });
  const res = await send("post", "/vacations");
  expect(res.status).toBe(400);
  expect(execute).toHaveBeenCalledTimes(2); // nothing was saved
});

it("deletes the uploaded photo when the vacation can't be saved", async () => {
  execute.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("database is down"));
  expect((await send("post", "/vacations")).status).toBe(500);
  expect(destroy.mock.calls.map((c) => c[0])).toEqual(["vacations/new"]);
});

it("deletes the old photo when it is replaced", async () => {
  execute
    .mockResolvedValueOnce([{ id: 5, image: OLD }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce({ affectedRows: 1 })
    .mockResolvedValueOnce([{ id: 5 }]);
  expect((await send("put", "/vacations/5")).status).toBe(200);
  expect(destroy.mock.calls.map((c) => c[0])).toEqual(["vacations/old"]);
});

it("keeps the new photo if only the last read fails after replacing", async () => {
  execute
    .mockResolvedValueOnce([{ id: 5, image: OLD }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce({ affectedRows: 1 })
    .mockRejectedValueOnce(new Error("database is down"));
  await send("put", "/vacations/5");
  expect(destroy.mock.calls.map((c) => c[0])).toEqual(["vacations/old"]);
});

it("deletes the photo together with its vacation, but never an Unsplash one", async () => {
  execute.mockResolvedValueOnce([{ id: 5, image: OLD }]).mockResolvedValueOnce({ affectedRows: 1 });
  await request(app).delete("/vacations/5").set("Authorization", `Bearer ${token}`);
  expect(destroy).toHaveBeenCalledTimes(1);

  execute.mockResolvedValueOnce([{ level: 1 }]).mockResolvedValueOnce([{ id: 6, image: "https://images.unsplash.com/photo-1" }]).mockResolvedValueOnce({ affectedRows: 1 });
  await request(app).delete("/vacations/6").set("Authorization", `Bearer ${token}`);
  expect(destroy).toHaveBeenCalledTimes(1);
});
