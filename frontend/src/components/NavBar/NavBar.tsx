import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { RootState, store } from "../../redux/Store";
import { setLogoutAction } from "../../redux/AuthReducer";
import { useSettings } from "../../i18n/settings";
import { CurrencyToggle, LanguageToggle } from "../Toggles/Toggles";
import "./NavBar.css";

const NavBar = () => {
  const { t } = useSettings();
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.level === 1;

  const pages = [
    { name: t.planner, path: "/" },
    { name: t.vacations, path: "/home" },
    ...(isAdmin
      ? [
          { name: t.addVacation, path: "/addVacation" },
          { name: t.followers, path: "/followersChart" },
        ]
      : []),
  ];

  const handleLogout = () => {
    store.dispatch(setLogoutAction());
    navigate("/home"); // the vacations stay visible to a guest
  };

  return (
    <nav className="topbar">
      <div className="topbar-inner">
        <button className="brand" onClick={() => navigate("/")}>
          Vacations
        </button>
        <div className="nav-links">
          {pages.map((page) => (
            <button
              key={page.path}
              className={`nav-link ${location.pathname === page.path ? "active" : ""}`}
              aria-current={location.pathname === page.path ? "page" : undefined}
              onClick={() => navigate(page.path)}
            >
              {page.name}
            </button>
          ))}
          <div className="nav-toggles">
            <CurrencyToggle />
            <LanguageToggle />
          </div>
        </div>
        {user ? (
          <div className="nav-user">
            <span>
              {user.firstName} {user.lastName}
            </span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              {t.logOut}
            </button>
          </div>
        ) : (
          <div className="nav-user">
            <button className="btn btn-secondary" onClick={() => navigate("/login")}>
              {t.logIn}
            </button>
            <button className="btn btn-primary" onClick={() => navigate("/register")}>
              {t.signUp}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
