import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Planner from "./Planner";

const open = (address = "/") =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Planner />
    </MemoryRouter>
  );

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date("2026-12-22T10:00:00Z"));
  window.scrollTo = jest.fn();
});
afterEach(() => jest.useRealTimers());

it("answers right away, for 4 days off", () => {
  open();
  expect(screen.getByRole("heading", { name: "4 days off give you 10 days in a row" })).toBeInTheDocument();
  expect(screen.getByText(/22 Apr 2027 – 1 May 2027, around Passover/)).toBeInTheDocument();
});

it("links to flights on the dates it shows", () => {
  open();
  const query = new URL(screen.getByRole("link", { name: "Rome" }).getAttribute("href")!).searchParams.get("q");
  expect(query).toBe("Flights to Rome from TLV on 2027-04-22 through 2027-05-01");
});

it("changes the answer with the number of days, and stops at 1", () => {
  open("/?days=2");
  fireEvent.click(screen.getByRole("button", { name: "One day less" }));
  expect(screen.getByRole("heading", { name: /^1 day off gives you/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "One day less" })).toBeDisabled();
});

it("opens a plan from a link, and ignores nonsense in it", () => {
  open("/?days=5&season=summer");
  expect(screen.getByRole("button", { name: "Summer" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("heading", { name: /^5 days off/ })).toBeInTheDocument();
});

it.each(["abc", "0", "999", "2.5"])("falls back to 4 days for days=%s", (days) => {
  open(`/?days=${days}`);
  expect(screen.getByRole("heading", { name: /^4 days off/ })).toBeInTheDocument();
});

it("shows another break when it is chosen", () => {
  open();
  fireEvent.click(screen.getByRole("button", { name: /Independence Day/ }));
  expect(screen.getByText(/, around Independence Day/)).toBeInTheDocument();
});
