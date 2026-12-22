import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../i18n/settings";
import { addDays, daysBetween, holidayOn, isWorkday, longestBreaks, weekday } from "../../utils/daysOff";
import { flightsUrl } from "../../utils/flights";
import { dateFormat, today } from "../../utils/format";
import "./Planner.css";

const SEASONS: { key: "any" | "winter" | "spring" | "summer" | "autumn"; months?: number[] }[] = [
  { key: "any" },
  { key: "winter", months: [12, 1, 2] },
  { key: "spring", months: [3, 4, 5] },
  { key: "summer", months: [6, 7, 8] },
  { key: "autumn", months: [9, 10, 11] },
];

const CITIES = [
  "Athens", "Rome", "Budapest", "Paris", "London", "Barcelona",
  "Copenhagen", "Dubai", "New York", "Tokyo",
];

const MAX_DAYS_OFF = 10;

// "You have 4 days off. When do you get the most out of them?"
// Everything is worked out in the browser, so this page needs no server or account.
// The choices are kept in the address, so a plan can be sent to someone as a link.
const Planner = () => {
  const { t } = useSettings();
  const holidayName = (name: string) => t.holidays[name] ?? name;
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
          <h1 id="planner-title">{t.howManyDays}</h1>
          <p className="planner-intro">{t.plannerIntro}</p>

          <div className="planner-controls">
            <div className="stepper" role="group" aria-labelledby="planner-title">
              <button onClick={() => choose({ days: String(daysOff - 1) })} disabled={daysOff === 1} aria-label={t.oneLess}>
                −
              </button>
              <output aria-live="off">{daysOff}</output>
              <button
                onClick={() => choose({ days: String(daysOff + 1) })}
                disabled={daysOff === MAX_DAYS_OFF}
                aria-label={t.oneMore}
              >
                +
              </button>
            </div>
            <div className="planner-chips" role="group" aria-label={t.season}>
              {SEASONS.map((s) => (
                <button key={s.key} aria-pressed={s === season} onClick={() => choose({ season: s.key })}>
                  {t.seasons[s.key]}
                </button>
              ))}
            </div>
            <div className="planner-chips">
              <button aria-pressed={worksFridays} onClick={() => choose({ fridays: worksFridays ? "0" : "1" })}>
                {t.worksFridays}
              </button>
            </div>
          </div>

          <div className="planner-answer" aria-live="polite">
            {shown ? (
              <>
                <h2>
                  {t.breakTitle(daysOff, shown.length)}
                </h2>
                <p>
                  {dateFormat(shown.start)} – {dateFormat(shown.end)}
                  {shown.holidays.length > 0 && t.around(shown.holidays.map(holidayName))}
                </p>
                <ol className="planner-days" style={{ ["--count" as any]: shown.length }}>
                  {daysBetween(shown.start, shown.end).map((day) => {
                    const holiday = holidayOn(day);
                    const kind = holiday ? "holiday" : isWorkday(day, worksFridays) ? "off" : "weekend";
                    return (
                      <li key={day} className={`is-${kind}`} title={holiday && holidayName(holiday)}>
                        {t.weekdays[weekday(day)]}
                        <b>{Number(day.slice(8))}</b>
                      </li>
                    );
                  })}
                </ol>
                <ul className="planner-key">
                  <li className="is-off">{t.yourDayOff}</li>
                  <li className="is-holiday">{t.holiday}</li>
                  <li className="is-weekend">{t.weekend}</li>
                </ul>
              </>
            ) : (
              <>
                <h2>{t.noBreak}</h2>
                <p>{t.noBreakHint}</p>
              </>
            )}
          </div>
        </div>
      </section>

      {shown && (
        <section className="planner-inner planner-next">
          <div>
            <h2>{t.flightsTitle}</h2>
            <p>{t.flightsHint}</p>
            <div className="planner-cities">
              {CITIES.map((city) => (
                <a
                  key={city}
                  className="btn btn-secondary"
                  href={flightsUrl(city, shown.start, shown.end)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.cities[city] ?? city}
                </a>
              ))}
            </div>
          </div>

          {breaks.length > 1 && (
            <div>
              <h2>{t.otherBreaks(daysOff)}</h2>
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
                        <b>{t.daysLong(b.length)}</b>
                        <span>
                          {dateFormat(b.start)} – {dateFormat(b.end)}
                          {b.holidays.length > 0 && <small>{b.holidays.map(holidayName).join(", ")}</small>}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          <p className="planner-note">
            {t.plannerNote}{" "}
            <Link to="/home">{t.seeVacations}</Link>
          </p>
        </section>
      )}
    </div>
  );
};

export default Planner;
