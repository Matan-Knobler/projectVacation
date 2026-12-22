import en from "./en";
import he from "./he";
import { changeSettings } from "./settings";
import { errorMessage } from "../utils/dbURL_key";

jest.mock("axios", () => ({
  create: () => ({ interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } } }),
}));

it("has every plain text in Hebrew letters", () => {
  // These are meant to stay in English
  const skip = ["otherLanguage", "switchLanguage"];
  Object.entries(he).forEach(([key, value]) => {
    if (typeof value === "string" && value.length > 1 && !skip.includes(key)) {
      expect([key, value]).toEqual([key, expect.stringMatching(/[א-ת]/)]);
    }
  });
});

it("says one, two and many correctly in Hebrew", () => {
  expect([1, 2, 5].map(he.costsDaysOff)).toEqual(["עולה יום חופש אחד", "עולה יומיים חופש", "עולה 5 ימי חופש"]);
  expect(he.costsDaysOff(0)).toBe("לא צריך ימי חופש");
  expect(en.costsDaysOff(1)).toBe("Costs 1 day off work");
});

it("translates what the server says, and never shows its English in Hebrew", () => {
  const error = (message: string) => ({ response: { data: { message } } });
  changeSettings({ language: "he" });
  expect(errorMessage(error("Email or password incorrect"), "x")).toBe("האימייל או הסיסמה לא נכונים");
  expect(errorMessage(error("Something new"), he.loginFailed)).toBe(he.loginFailed);
  changeSettings({ language: "en" });
  expect(errorMessage(error("Something new"), "x")).toBe("Something new");
});
