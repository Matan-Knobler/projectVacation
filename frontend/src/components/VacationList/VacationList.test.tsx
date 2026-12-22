import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { setLoginAction } from "../../redux/AuthReducer";
import { changeSettings } from "../../i18n/settings";
import { store } from "../../redux/Store";
import { api } from "../../utils/dbURL_key";
import VacationList from "./VacationList";

jest.mock("../../utils/dbURL_key", () => ({
  api: { get: jest.fn() },
  imageUrl: (image: string) => image,
}));

const vacation = (id: number, destination: string, startDate: string, endDate: string) => ({
  id, destination, startDate, endDate, description: "", image: "a.jpg", price: 900, followersCount: 0, isFollowing: false,
});

beforeEach(() => {
  changeSettings({ language: "en", currency: "USD" });
  (api.get as jest.Mock).mockResolvedValue({
    data: [
      vacation(1, "Greece", "2020-12-08", "2020-12-15"),
      { ...vacation(2, "Rome", "2099-09-15", "2099-09-21"), destinationHe: "רומא", descriptionHe: "גלידה" },
    ],
  });
});

const open = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <VacationList />
      </MemoryRouter>
    </Provider>
  );

it("hides a vacation that is over from travelers, and shows what the others cost in days off", async () => {
  open();
  expect(await screen.findByRole("button", { name: "Rome" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Greece" })).not.toBeInTheDocument();
  expect(screen.getByText(/^Costs \d days off work$/)).toBeInTheDocument();
});

it("switches the names and prices without a reload", async () => {
  open();
  expect(await screen.findByText("$900")).toBeInTheDocument();
  act(() => changeSettings({ language: "he", currency: "ILS" }));
  expect(screen.getByRole("button", { name: "רומא" })).toBeInTheDocument();
  expect(screen.getByText("גלידה")).toBeInTheDocument();
  expect(screen.getByText("₪2,990")).toBeInTheDocument(); // 900 * 3.32, rounded to tens
  expect(document.documentElement.dir).toBe("rtl");
});

it("finds a destination by its name in either language", async () => {
  open();
  await screen.findByRole("button", { name: "Rome" });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "רומ" } });
  expect(screen.getByRole("button", { name: "Rome" })).toBeInTheDocument();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tokyo" } });
  expect(screen.queryByRole("button", { name: "Rome" })).not.toBeInTheDocument();
});

it("still shows it to the admin, last and marked as ended", async () => {
  store.dispatch(setLoginAction({ id: 1, firstName: "A", lastName: "B", email: "a@b.co", level: 1 } as any, "token"));
  open();
  await screen.findByRole("button", { name: "Greece" });
  expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Rome", "Greece"]);
  expect(screen.getByText("Ended")).toBeInTheDocument();
});
