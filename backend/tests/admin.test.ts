import bcrypt from "bcrypt";

// Replace the database with a fake, so the tests run without MySQL
jest.mock("../src/utils/dal_mysql", () => ({
  __esModule: true,
  default: { execute: jest.fn() },
}));
import dal_mysql from "../src/utils/dal_mysql";
import { ensureAdmin } from "../src/logic/AdminLogic";

const execute = dal_mysql.execute as jest.Mock;

beforeEach(() => execute.mockReset());

describe("admin account from environment variables", () => {
  it("creates the admin when it doesn't exist yet, with a hashed password", async () => {
    execute
      .mockResolvedValueOnce([]) // no user with this email
      .mockResolvedValueOnce({ affectedRows: 1 }) // insert
      .mockResolvedValueOnce({ affectedRows: 0 }); // nobody else to demote

    await ensureAdmin("boss@site.dev", "a-long-secret-password");

    const [sql, params] = execute.mock.calls[1];
    expect(sql).toMatch(/INSERT INTO users/);
    expect(params[2]).toBe("boss@site.dev");
    expect(params[3]).not.toBe("a-long-secret-password");
    expect(await bcrypt.compare("a-long-secret-password", params[3])).toBe(true);
  });

  it("updates the password of an admin that already exists", async () => {
    execute
      .mockResolvedValueOnce([{ id: 9, email: "boss@site.dev", level: 1 }])
      .mockResolvedValueOnce({ affectedRows: 1 }) // update
      .mockResolvedValueOnce({ affectedRows: 0 });

    await ensureAdmin("boss@site.dev", "a-new-secret-password");

    const [sql, params] = execute.mock.calls[1];
    expect(sql).toMatch(/UPDATE users SET password = \?, level = 1 WHERE email = \?/);
    expect(params[1]).toBe("boss@site.dev");
    expect(await bcrypt.compare("a-new-secret-password", params[0])).toBe(true);
  });

  it("removes admin rights from every other user", async () => {
    execute
      .mockResolvedValueOnce([{ id: 9, email: "boss@site.dev", level: 1 }])
      .mockResolvedValueOnce({ affectedRows: 1 })
      .mockResolvedValueOnce({ affectedRows: 1 }); // the old demo admin

    const demoted = await ensureAdmin("boss@site.dev", "a-long-secret-password");

    const [sql, params] = execute.mock.calls[2];
    expect(sql).toMatch(/UPDATE users SET level = 0 WHERE level = 1 AND email <> \?/);
    expect(params).toEqual(["boss@site.dev"]);
    expect(demoted).toBe(1);
  });
});
