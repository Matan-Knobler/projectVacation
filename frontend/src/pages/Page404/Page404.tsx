import { useNavigate } from "react-router-dom";
import { useSettings } from "../../i18n/settings";
import "./Page404.css";

const Page404 = () => {
  const { t } = useSettings();
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <h1>{t.titleNotFound}</h1>
      <p>{t.notFoundText}</p>
      <button className="btn btn-primary" onClick={() => navigate("/home")}>
        {t.backToVacations}
      </button>
    </div>
  );
};

export default Page404;
