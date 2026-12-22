import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { dateFormat } from "../../components/VacationCard/TicketCard";
import { addDays, daysBetween, holidayOn, isWorkday, longestBreaks, weekday } from "../../utils/daysOff";
import { flightsUrl } from "../../utils/flights";
import { today } from "../../utils/format";
import "./Planner.css";

const SEASONS: { key: string; label: string; months?: number[] }[] = [
  { key: "any", label: "Any time" },
  { key: "winter", label: "Winter", months: [12, 1, 2] },
  { key: "spring", label: "Spring", months: [3, 4, 5] },
  { key: "summer", label: "Summer", months: [6, 7, 8] },
  { key: "autumn", label: "Autumn", months: [9, 10, 11] },
];

const CITIES = [
  "Athens", "Rome", "Budapest", "Paris", "London", "Barcelona",
  "Copenhagen", "Dubai", "New York", "Tokyo",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_DAYS_OFF = 10;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

// "You have 4 days off. When do you get the most out of them?"
// Everything is worked out in the browser, so this page needs no server or account.
// The choices are kept in the address, so a plan can be sent to someone as a link.
const Planner = () => {
  const [params, setParams] = useSearchParams();

  const asked = Number(params.get("days"));
  const daysOff = Number.isInteger(asked) && asked >= 1 && asked <= MAX_DAYS_OFF ? asked : 4;
  const season = SEASONS.find((s) => s.key === params.get("season")) ?? SEASONS[0];
  const worksFridays = params.get("fridays") === "1";

  const choose = (change: Record<string, string>) => {
    const next = new URLSearchParams(params);
    next.delete("start"); // a new question starts again from its best answer
    Object.entries(change).forEach(([key, value]) => next.set(key, value));
    setParams(next, { replace: true });
  };

  const now = today();
  const breaks = useMemo(
    () => longestBreaks({ daysOff, from: addDays(now, 1), months: season.months, worksFridays }),
    [daysOff, now, season, worksFridays]
  );
  const shown = breaks.find((b) => b.start === params.get("start")) ?? breaks[0];

  return (
    <div className="planner">
      <section className="planner-ask">
        <div className="planner-inner">
          <h1 id="planner-title">How many days off do you have?</h1>
          <p className="planner-intro">See when they turn into the longest break, around the holidays in Israel.</p>

          <div className="planner-controls">
            <div className="stepper" role="group" aria-labelledby="planner-title">
              <button onClick={() => choose({ days: String(daysOff - 1) })} disabled={daysOff === 1} aria-label="One day less">
                −
              </button>
              <output aria-live="off">{daysOff}</output>
              <button
                onClick={() => choose({ days: String(daysOff + 1) })}
                disabled={daysOff === MAX_DAYS_OFF}
                aria-label="One day more"
              >
                +
              </button>
            </div>
            <div className="planner-chips" role="group" aria-label="Season">
              {SEASONS.map((s) => (
                <button key={s.key} aria-pressed={s === season} onClick={() => choose({ season: s.key })}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="planner-chips">
              <button aria-pressed={worksFridays} onClick={() => choose({ fridays: worksFridays ? "0" : "1" })}>
                I work Fridays
              </button>
            </div>
          </div>

          <div className="planner-answer" aria-live="polite">
            {shown ? (
              <>
                <h2>
                  {plural(daysOff, "day")} off {daysOff === 1 ? "gives" : "give"} you {shown.length} days in a row
                </h2>
                <p>
                  {dateFormat(shown.start)} – {dateFormat(shown.end)}
                  {shown.holidays.length > 0 && `, around ${shown.holidays.join(" and ")}`}
                </p>
                <ol className="planner-days" style={{ ["--count" as any]: shown.length }}>
                  {daysBetween(shown.start, shown.end).map((day) => {
                    const holiday = holidayOn(day);
                    const kind = holiday ? "holiday" : isWorkday(day, worksFridays) ? "off" : "weekend";
                    return (
                      <li key={day} className={`is-${kind}`} title={holiday}>
                        {WEEKDAYS[weekday(day)]}
                        <b>{Number(day.slice(8))}</b>
                      </li>
                    );
                  })}
                </ol>
                <ul className="planner-key">
                  <li className="is-off">Your day off</li>
                  <li className="is-holiday">Holiday</li>
                  <li className="is-weekend">Weekend</li>
                </ul>
              </>
            ) : (
              <>
                <h2>No break like that this season</h2>
                <p>Add a day off or choose another season.</p>
              </>
            )}
          </div>
        </div>
      </section>

      {shown && (
        <section className="planner-inner planner-next">
          <div>
            <h2>Flights on these dates</h2>
            <p>Each city opens a real Google Flights search from Tel Aviv, with the dates filled in.</p>
            <div className="planner-cities">
              {CITIES.map((city) => (
                <a
                  key={city}
                  className="btn btn-secondary"
                  href={flightsUrl(city, shown.start, shown.end)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {city}
                </a>
              ))}
            </div>
          </div>

          {breaks.length > 1 && (
            <div>
              <h2>Other breaks for {plural(daysOff, "day")} off</h2>
              <ul className="planner-others">
                {breaks
                  .filter((b) => b !== shown)
                  .map((b) => (
                    <li key={b.start}>
                      <button
                        onClick={() => {
                          choose({ start: b.start });
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <b>{b.length} days</b>
                        <span>
                          {dateFormat(b.start)} – {dateFormat(b.end)}
                          {b.holidays.length > 0 && <small>{b.holidays.join(", ")}</small>}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          <p className="planner-note">
            Fridays, Saturdays, holidays and Independence Day count as free. Holiday eves and the days in the middle of
            Passover and Sukkot count as full workdays, though some workplaces give them off. A break never starts or
            ends on Yom Kippur, when there are no flights.{" "}
            <Link to="/home">See the sample vacations</Link>
          </p>
        </section>
      )}
    </div>
  );
};

export default Planner;
