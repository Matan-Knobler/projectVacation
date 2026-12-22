import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState, store } from "../../redux/Store";
import { getVacationsAction } from "../../redux/VacationReducer";
import { api, imageUrl } from "../../utils/dbURL_key";
import { useSettings } from "../../i18n/settings";
import { dateFormat, nameOf } from "../../utils/format";
import { hideBrokenImage } from "../VacationCard/TicketCard";
import "./FollowersChart.css";

// Round the axis up to a clean number so the ticks are whole
const niceMax = (value: number) => {
  if (value <= 5) return Math.max(value, 1);
  const step = Math.pow(10, Math.floor(Math.log10(value)));
  return Math.ceil(value / step) * step;
};

const downloadCsv = (rows: { name: string; count: number }[]) => {
  // The first character tells Excel the file is UTF-8, or Hebrew names turn into gibberish
  const csv =
    "Destination,Followers\n" +
    rows.map((r) => `"${r.name.replace(/"/g, '""')}",${r.count}`).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "vacation-followers.csv";
  link.click();
  URL.revokeObjectURL(link.href);
};

export default function FollowersGraph() {
  const { t, language } = useSettings();
  const vacations = useSelector((state: RootState) => state.vacation.vacations);
  const [view, setView] = useState<"chart" | "table">("chart");
  const [active, setActive] = useState<number | null>(null);

  // Always load fresh numbers when the page opens
  useEffect(() => {
    api.get("/vacations").then((res) => store.dispatch(getVacationsAction(res.data)));
  }, []);

  const rows = useMemo(
    () =>
      vacations
        .map((v) => ({
          id: v.id,
          name: nameOf(v),
          image: imageUrl(v.image, 96),
          dates: `${dateFormat(v.startDate)} – ${dateFormat(v.endDate)}`,
          count: v.followersCount,
        }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the names and dates depend on the language
    [vacations, language]
  );

  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const followed = rows.filter((r) => r.count > 0).length;
  const top = rows[0]?.count ?? 0;
  const leaders = rows.filter((r) => r.count === top && top > 0);
  const average = rows.length ? total / rows.length : 0;
  const axisMax = niceMax(top);
  const ticks = Array.from({ length: axisMax + 1 }, (_, i) => i).filter(
    (tick) => axisMax <= 10 || tick % Math.ceil(axisMax / 5) === 0
  );
  const pct = (n: number) => `${(n / axisMax) * 100}%`;
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <section className="insights">
      <header className="insights-header">
        <div>
          <h1>{t.followers}</h1>
          <p>{t.followersIntro}</p>
        </div>
        <div className="insights-actions">
          <div className="segmented" role="group" aria-label={t.view}>
            <button aria-pressed={view === "chart"} onClick={() => setView("chart")}>
              {t.chart}
            </button>
            <button aria-pressed={view === "table"} onClick={() => setView("table")}>
              {t.table}
            </button>
          </div>
          <button className="btn btn-secondary" onClick={() => downloadCsv(rows)} disabled={!rows.length}>
            {t.downloadCsv}
          </button>
        </div>
      </header>

      <dl className="insights-summary">
        <div>
          <dt>{t.totalFollows}</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>{t.withFollowers}</dt>
          <dd>
            {followed} <span>{t.outOf(rows.length)}</span>
          </dd>
        </div>
        <div>
          <dt>{t.mostFollowed}</dt>
          {top > 0 ? (
            <dd>
              {top} <span>{t.followersWord(top)}</span>
              <span className="insights-leader">
                {leaders.length <= 3
                  ? leaders.map((l) => l.name).join(", ")
                  : t.andMore(leaders.slice(0, 2).map((l) => l.name), leaders.length - 2)}
              </span>
            </dd>
          ) : (
            <dd>—</dd>
          )}
        </div>
      </dl>

      <div className="insights-panel">
        {rows.length === 0 ? (
          <p className="insights-empty">{t.chartEmpty}</p>
        ) : view === "table" ? (
          <table className="insights-table">
            <thead>
              <tr>
                <th scope="col">{t.destination}</th>
                <th scope="col">{t.dates}</th>
                <th scope="col" className="num">{t.followers}</th>
                <th scope="col" className="num">{t.share}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.dates}</td>
                  <td className="num">{r.count}</td>
                  <td className="num">{share(r.count)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="bars" dir="ltr" style={{ ["--avg-ratio" as any]: average / axisMax }}>
            <div className="bars-avg" aria-hidden="true">
              <span>{t.average(average.toFixed(1))}</span>
            </div>

            <ul className="bars-list">
              {rows.map((r, i) => (
                <li
                  key={r.id}
                  className={`bars-row ${active === r.id ? "is-active" : ""}`}
                  tabIndex={0}
                  aria-label={t.barLabel(r.name, r.count, share(r.count))}
                  onPointerEnter={() => setActive(r.id)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(r.id)}
                  onBlur={() => setActive(null)}
                >
                  <div className="bars-label">
                    <img src={r.image} alt="" onError={hideBrokenImage} />
                    <span>{r.name}</span>
                  </div>
                  <div className="bars-track">
                    {r.count > 0 ? (
                      <div
                        className="bars-bar"
                        style={{ width: pct(r.count), animationDelay: `${i * 40}ms` }}
                      />
                    ) : (
                      <span className="bars-zero">{t.noFollowers}</span>
                    )}
                    {/* Only the leaders get a number; the axis carries the rest */}
                    {r.count === top && top > 0 && (
                      <span className="bars-value" style={{ left: pct(r.count) }}>
                        {r.count}
                      </span>
                    )}
                    {active === r.id && (
                      <div className="bars-tooltip" role="tooltip" style={{ left: `min(${pct(r.count)}, 70%)` }}>
                        <strong>{r.name}</strong>
                        <span>
                          {t.barDetails(r.count, share(r.count))}
                        </span>
                        <span className="bars-tooltip-dates">{r.dates}</span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="bars-axis" aria-hidden="true">
              {ticks.map((tick) => (
                <span key={tick} style={{ left: pct(tick) }}>
                  {tick}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
