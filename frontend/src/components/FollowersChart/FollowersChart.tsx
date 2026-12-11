import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState, store } from "../../redux/Store";
import { getVacationsAction } from "../../redux/VacationReducer";
import { api, imageUrl } from "../../utils/dbURL_key";
import { destinationName } from "../../utils/format";
import { dateFormat, hideBrokenImage } from "../VacationCard/TicketCard";
import "./FollowersChart.css";

// Round the axis up to a clean number so the ticks are whole
const niceMax = (value: number) => {
  if (value <= 5) return Math.max(value, 1);
  const step = Math.pow(10, Math.floor(Math.log10(value)));
  return Math.ceil(value / step) * step;
};

const downloadCsv = (rows: { name: string; count: number }[]) => {
  const csv =
    "Destination,Followers\n" +
    rows.map((r) => `"${r.name.replace(/"/g, '""')}",${r.count}`).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "vacation-followers.csv";
  link.click();
  URL.revokeObjectURL(link.href);
};

export default function FollowersGraph() {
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
          name: destinationName(v.destination),
          image: imageUrl(v.image, 96),
          dates: `${dateFormat(v.startDate)} – ${dateFormat(v.endDate)}`,
          count: v.followersCount,
        }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [vacations]
  );

  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const followed = rows.filter((r) => r.count > 0).length;
  const top = rows[0]?.count ?? 0;
  const leaders = rows.filter((r) => r.count === top && top > 0);
  const average = rows.length ? total / rows.length : 0;
  const axisMax = niceMax(top);
  const ticks = Array.from({ length: axisMax + 1 }, (_, i) => i).filter(
    (t) => axisMax <= 10 || t % Math.ceil(axisMax / 5) === 0
  );
  const pct = (n: number) => `${(n / axisMax) * 100}%`;
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <section className="insights">
      <header className="insights-header">
        <div>
          <h1>Followers</h1>
          <p>How many travelers follow each vacation.</p>
        </div>
        <div className="insights-actions">
          <div className="segmented" role="group" aria-label="View">
            <button aria-pressed={view === "chart"} onClick={() => setView("chart")}>
              Chart
            </button>
            <button aria-pressed={view === "table"} onClick={() => setView("table")}>
              Table
            </button>
          </div>
          <button className="btn btn-secondary" onClick={() => downloadCsv(rows)} disabled={!rows.length}>
            Download CSV
          </button>
        </div>
      </header>

      <dl className="insights-summary">
        <div>
          <dt>Total follows</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>Vacations with followers</dt>
          <dd>
            {followed} <span>of {rows.length}</span>
          </dd>
        </div>
        <div>
          <dt>Most followed</dt>
          {top > 0 ? (
            <dd>
              {top} <span>{top === 1 ? "follower" : "followers"}</span>
              <span className="insights-leader">
                {leaders.length <= 3
                  ? leaders.map((l) => l.name).join(", ")
                  : `${leaders.slice(0, 2).map((l) => l.name).join(", ")} and ${leaders.length - 2} more`}
              </span>
            </dd>
          ) : (
            <dd>—</dd>
          )}
        </div>
      </dl>

      <div className="insights-panel">
        {rows.length === 0 ? (
          <p className="insights-empty">No vacations yet. Add one to see its followers here.</p>
        ) : view === "table" ? (
          <table className="insights-table">
            <thead>
              <tr>
                <th scope="col">Destination</th>
                <th scope="col">Dates</th>
                <th scope="col" className="num">Followers</th>
                <th scope="col" className="num">Share</th>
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
          <div className="bars" style={{ ["--avg-ratio" as any]: average / axisMax }}>
            <div className="bars-avg" aria-hidden="true">
              <span>Average {average.toFixed(1)}</span>
            </div>

            <ul className="bars-list">
              {rows.map((r, i) => (
                <li
                  key={r.id}
                  className={`bars-row ${active === r.id ? "is-active" : ""}`}
                  tabIndex={0}
                  aria-label={`${r.name}: ${r.count} followers, ${share(r.count)}% of all follows`}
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
                      <span className="bars-zero">No followers yet</span>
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
                          {r.count} {r.count === 1 ? "follower" : "followers"} · {share(r.count)}% of all
                        </span>
                        <span className="bars-tooltip-dates">{r.dates}</span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="bars-axis" aria-hidden="true">
              {ticks.map((t) => (
                <span key={t} style={{ left: pct(t) }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
