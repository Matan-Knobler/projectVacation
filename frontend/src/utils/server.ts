// The API runs on a free server that falls asleep after 15 quiet minutes and needs
// up to a minute to wake up. Until then requests fail, so instead of showing an
// error the site waits for the server and only then sends them.

const ASLEEP_AFTER = 10 * 60_000; // a safe margin before the server's 15 minutes
const RETRY_EVERY = 3_000;
const GIVE_UP_AFTER = 90_000;

let lastSeen = 0; // when the server last answered
let waking: Promise<void> | null = null;

export const serverAnswered = () => {
  lastSeen = Date.now();
};

const isUp = async (apiUrl: string) => {
  try {
    const response = await fetch(`${apiUrl}/health`);
    // While it wakes up, the hosting service answers with a page of its own
    return (await response.json()).ok === true;
  } catch {
    return false;
  }
};

const wake = async (apiUrl: string) => {
  const giveUp = Date.now() + GIVE_UP_AFTER;
  while (!(await isUp(apiUrl))) {
    if (Date.now() > giveUp) return; // let the request go out and fail as usual
    await new Promise((resolve) => setTimeout(resolve, RETRY_EVERY));
  }
  serverAnswered();
};

// Resolves when the server is ready. Everyone who asks meanwhile waits for the same check.
export const whenServerIsUp = (apiUrl: string): Promise<void> => {
  if (Date.now() - lastSeen < ASLEEP_AFTER) return Promise.resolve();
  waking ??= wake(apiUrl).finally(() => {
    waking = null;
  });
  return waking;
};
