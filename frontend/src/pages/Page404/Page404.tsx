import { useNavigate } from "react-router-dom";
import "./Page404.css";

const Page404 = () => {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <h1>Page not found</h1>
      <p>This address doesn't lead anywhere. Head back to the vacations.</p>
      <button className="btn btn-primary" onClick={() => navigate("/home")}>
        Back to vacations
      </button>
    </div>
  );
};

export default Page404;
