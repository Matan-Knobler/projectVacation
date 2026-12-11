
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Home from './pages/Home/Home';
import NavBar from './components/NavBar/NavBar';
import VacationForm from './components/VacationForm/VacationForm';
import { useSelector } from 'react-redux';
import { RootState } from './redux/Store';
import FollowersGraph from './components/FollowersChart/FollowersChart';
import Page404 from './pages/Page404/Page404';
import Toaster from './components/Toaster/Toaster';
import { usePageTitle } from './utils/usePageTitle';

const Layout = () => {
  const location = useLocation();
  const hideNavBar = ["/", "/register"].includes(location.pathname);
  const token = useSelector((state: RootState) => state.auth.token);
  const isAdmin = useSelector((state: RootState) => state.auth.user?.level);
  usePageTitle();

  return (
    <div className='app'>
      {!hideNavBar && <NavBar />}
      <div className='main'>
        <main>
          <Routes>
            <Route
              path="/"
              element={token ? <Navigate to="/home" /> : <Login />}
            />
            <Route
              path="/register"
              element={token ? <Navigate to="/home" /> : <Register />}
            />
            <Route
              path="/home"
              element={token ? <Home /> : <Navigate to="/" />}
            />

            <Route
              path="/addVacation"
              element={isAdmin === 1 ? <VacationForm key="add" /> : <Navigate to="/home" />}
            />

            <Route
              path="/editVacation/:id"
              element={isAdmin === 1 ? <VacationForm key="edit" /> : <Navigate to="/home" />}
            />
            <Route
              path="/followersChart"
              element={isAdmin === 1 ? <FollowersGraph /> : <Navigate to="/home" />}
            />
            <Route
              path="*"
              element={token ? <Page404 /> : <Navigate to="/" />}
            />
          </Routes>
        </main>
      </div>
      <Toaster />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </div>
  );
}

export default App;
