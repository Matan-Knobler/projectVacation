import request from "supertest";
import dal_mysql from "../src/utils/dal_mysql";
import tableLogic from "../src/logic/MysqlTableLogic";
import { ensureAdmin } from "../src/logic/AdminLogic";
import { createApp } from "../src/app";

// The other tests use a fake database, so they can't notice a value that doesn't
// fit its column. These run against a real MySQL, in GitHub Actions or with
//   TEST_DB=1 npm test
// Use an empty database for them: they add users and vacations.
const describeWithDb = process.env.TEST_DB ? describe : describe.skip;

describeWithDb("with a real database", () => {
  process.env.JWT_SECRET = "test-secret";
  const app = createApp();
  const run = Date.now(); // keeps emails unique between runs
  const admin = { email: `admin-${run}@site.dev`, password: "a-long-admin-password" };
  const user = { firstName: "ד".repeat(45), lastName: "Levi", email: `dana-${run}@site.dev`, password: "long-enough" };
  const trip = {
    destination: `Lisbon ${run}`,
    description: "ש".repeat(1000),
    startDate: "2099-03-01",
    endDate: "2099-03-08",
    price: "900",
  };

  const login = async ({ email, password }: { email: string; password: string }) =>
    (await request(app).post("/auth/login").send({ email, password })).body.token as string;

  const addTrip = (token: string, change = {}) => {
    const req = request(app).post("/vacations").set("Authorization", `Bearer ${token}`);
    Object.entries({ ...trip, ...change }).forEach(([k, v]) => req.field(k, v as string));
    return req.attach("image", Buffer.from("x"), { filename: "a.png", contentType: "image/png" });
  };

  beforeAll(async () => {
    await tableLogic.createTables();
    await ensureAdmin(admin.email, admin.password);
  });
  afterAll(() => dal_mysql.close());

  it("accepts the longest allowed values and rejects one letter more", async () => {
    const tooLong = await request(app).post("/auth/register").send({ ...user, firstName: user.firstName + "ד" });
    expect(tooLong.status).toBe(400);

    const longest = await request(app).post("/auth/register").send(user);
    expect(longest.status).toBe(201);

    const again = await request(app).post("/auth/register").send(user);
    expect(again.status).toBe(409);
  });

  it("lets the same destination come back on another date only", async () => {
    const token = await login(admin);
    expect((await addTrip(token)).status).toBe(201);
    expect((await addTrip(token)).status).toBe(409);
    expect((await addTrip(token, { startDate: "2099-06-01", endDate: "2099-06-08" })).status).toBe(201);
  });

  it("follows and unfollows a vacation, and deletes it with its image", async () => {
    const [userToken, adminToken] = [await login(user), await login(admin)];
    const list = await request(app).get("/vacations");
    const mine = list.body.filter((v: any) => v.destination === trip.destination);
    expect(mine).toHaveLength(2);
    expect(mine[0]).toMatchObject({ startDate: "2099-03-01", price: 900, followersCount: 0, isFollowing: false });

    const follow = await request(app).post(`/follows/${mine[0].id}`).set("Authorization", `Bearer ${userToken}`);
    expect(follow.body).toMatchObject({ isFollowing: true, followersCount: 1 });
    const unfollow = await request(app).delete(`/follows/${mine[0].id}`).set("Authorization", `Bearer ${userToken}`);
    expect(unfollow.body).toMatchObject({ isFollowing: false, followersCount: 0 });

    for (const { id } of mine) {
      const res = await request(app).delete(`/vacations/${id}`).set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    }
  });

  it("takes admin rights away at once, even from a token that is still valid", async () => {
    const token = await login(admin);
    await dal_mysql.execute("UPDATE users SET level = 0 WHERE email = ?", [admin.email]);
    expect((await addTrip(token)).status).toBe(403);
  });
});
