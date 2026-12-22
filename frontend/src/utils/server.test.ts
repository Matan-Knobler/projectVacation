export {}; // makes this file a module

beforeEach(() => {
  jest.resetModules();
  jest.useFakeTimers().setSystemTime(new Date("2026-12-22T10:00:00Z"));
});
afterEach(() => jest.useRealTimers());

const answers = (...list: (object | "down" | "loading page")[]) => {
  const mock = jest.fn();
  list.forEach((answer) => {
    if (answer === "down") mock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    else if (answer === "loading page") mock.mockResolvedValueOnce({ json: () => Promise.reject(new SyntaxError()) });
    else mock.mockResolvedValueOnce({ json: () => Promise.resolve(answer) });
  });
  global.fetch = mock as any;
  return mock;
};

const pass = async (ms: number) => {
  for (let i = 0; i < ms; i += 1000) {
    jest.advanceTimersByTime(1000);
    for (let j = 0; j < 8; j++) await Promise.resolve();
  }
};

it("waits until the server really answers, with one check for everyone", async () => {
  const { whenServerIsUp } = require("./server");
  const fetch = answers("down", "loading page", { ok: true });
  const ready = jest.fn();
  whenServerIsUp("https://api").then(ready);
  whenServerIsUp("https://api").then(ready);

  await pass(2000);
  expect(ready).not.toHaveBeenCalled();
  await pass(6000);
  expect(ready).toHaveBeenCalledTimes(2);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it("doesn't check again while the server is in use, and does after a long break", async () => {
  const { whenServerIsUp, serverAnswered } = require("./server");
  const fetch = answers({ ok: true });
  serverAnswered();
  await whenServerIsUp("https://api");
  expect(fetch).not.toHaveBeenCalled();

  jest.setSystemTime(new Date("2026-12-22T10:20:00Z"));
  await whenServerIsUp("https://api");
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("stops waiting after a minute and a half", async () => {
  const { whenServerIsUp } = require("./server");
  global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch")) as any;
  const done = jest.fn();
  whenServerIsUp("https://api").then(done);
  await pass(80_000);
  expect(done).not.toHaveBeenCalled();
  await pass(20_000);
  expect(done).toHaveBeenCalled();
});
