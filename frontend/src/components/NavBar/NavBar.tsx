import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { RootState, store } from "../../redux/Store";
import { setLogoutAction } from "../../redux/AuthReducer";
import "./NavBar.css";

const NavBar = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.level === 1;

  const pages = [
    { name: "Plan days off", path: "/" },
    { name: "Vacations", path: "/home" },
    ...(isAdmin
      ? [
          { name: "Add vacation", path: "/addVacation" },
          { name: "Followers chart", path: "/followersChart" },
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
        </div>
        {user ? (
          <div className="nav-user">
            <span>
              {user.firstName} {user.lastName}
            </span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        ) : (
          <div className="nav-user">
            <button className="btn btn-secondary" onClick={() => navigate("/login")}>
              Log in
            </button>
            <button className="btn btn-primary" onClick={() => navigate("/register")}>
              Sign up
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
