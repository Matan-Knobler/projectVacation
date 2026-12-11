import { useSelector } from "react-redux";
import { Bar } from "react-chartjs-2";
import { Chart, CategoryScale, LinearScale, BarElement } from "chart.js";
import { saveAs } from "file-saver";
import { RootState } from "../../redux/Store";
import { destinationName } from "../../utils/format";
import "./FollowersChart.css";

Chart.register(CategoryScale, LinearScale, BarElement);

export default function FollowersGraph() {
  const vacations = useSelector(
    (state: RootState) => state.vacation.vacations
  );
  const followers = useSelector((state: RootState) => state.follows.follows);

  const vacationsWithFollowersCount = vacations.map((vacation) => {
    const followersCount = followers.filter(
      (follow) => follow.vacationId === vacation.id
    ).length;
    return { ...vacation, followersCount };
  });

  // Most-followed first
  const filteredVacations = vacationsWithFollowersCount
    .filter((vacation) => vacation.followersCount > 0)
    .sort((a, b) => b.followersCount - a.followersCount);

  const data = {
    labels: filteredVacations.map((vacation) => destinationName(vacation.destination)),
    datasets: [
      {
        label: "Followers",
        data: filteredVacations.map((vacation) => vacation.followersCount),
        backgroundColor: "#1f5fd6",
        borderRadius: 6,
        maxBarThickness: 48,
      },
    ],
  };

  const font = { family: "Figtree, system-ui, sans-serif", size: 14 };

  const options: any = {
    scales: {
      x: {
        type: "category",
        grid: { display: false },
        ticks: { color: "#1d2b53", font },
      },
      y: {
        type: "linear",
        beginAtZero: true,
        ticks: { color: "#5a6585", font, precision: 0 },
        grid: { color: "#e6ecf0" },
        border: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  const handleDownloadCSV = () => {
    let csvContent = "";
    csvContent += "Destination,FollowersCount\n";

    filteredVacations.forEach((vacation) => {
      csvContent += `${vacation.destination.split(",")[0]}, ${
        vacation.followersCount
      }\n`;
    });

    const csvBlob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });

    saveAs(csvBlob, "vacation_followers.csv");
  };

  return (
    <section className="followers-graph-container">
      <header className="followers-header">
        <div>
          <h1>Followers per vacation</h1>
          <p>Only vacations with at least one follower are shown.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleDownloadCSV}>
          Download CSV
        </button>
      </header>
      <div className="chart-container">
        {filteredVacations.length > 0 ? (
          <div className="chart-wrapper">
            <Bar data={data} options={options} />
          </div>
        ) : (
          <p className="no-data-message">
            No one follows a vacation yet. Followers will show up here.
          </p>
        )}
      </div>
    </section>
  );
}
