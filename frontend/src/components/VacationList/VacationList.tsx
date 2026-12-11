import { useSelector } from 'react-redux';
import { RootState, store } from '../../redux/Store';
import { getVacationsAction } from '../../redux/VacationReducer';
import { api } from '../../utils/dbURL_key';
import { useEffect, useState } from 'react';
import VacationCard from '../VacationCard/VacationCard';
import { FollowVacation } from '../../Hooks/followhook';
import './VacationList.css';

interface CheckState {
  favorites: boolean;
  notStarted: boolean;
  inProgress: boolean;
}

const VacationList = () => {
  const vacations = useSelector((state: RootState) => state.vacation.vacations);
  const followers = useSelector((state: RootState) => state.follows.follows);
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const isAdmin = currentUser?.level === 1;
  const { getAllFollowers } = FollowVacation();

  const [checked, setChecked] = useState<CheckState>({
    favorites: false,
    notStarted: false,
    inProgress: false,
  });

  const [filteredVacations, setFilteredVacations] = useState(vacations);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Calculate the index of the first and last item on the current page
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  // Slice the filteredVacations array to get the items for the current page
  const currentItems = filteredVacations.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const currentDate = new Date().toISOString();

  useEffect(() => {
    if (checked.favorites || checked.notStarted || checked.inProgress) {
      const sortedVacations = vacations
        .filter(vacation => {
          const isFavorited = followers.some(
            follow =>
              follow.vacationId === vacation.id &&
              follow.userId === currentUser?.id
          );
          const hasNotStarted =
            new Date(vacation.startDate) > new Date(currentDate);
          const isInProgress =
            new Date(vacation.startDate) <= new Date(currentDate) &&
            new Date(vacation.endDate) >= new Date(currentDate);

          return (
            (checked.favorites && isFavorited) ||
            (checked.notStarted && hasNotStarted) ||
            (checked.inProgress && isInProgress)
          );
        })
        .sort(
          (a, b) =>
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        );

      setFilteredVacations(sortedVacations);
    } else {
      const sortedVacations = [...vacations].sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );
      setFilteredVacations(sortedVacations);
    }
  }, [checked, currentDate, currentUser?.id, followers, vacations]);

  const getVacations = async () => {
    try {
      const response = await api.get('/vacations');
      if (response.status === 200) {
        store.dispatch(getVacationsAction(response.data));
      }
    } catch (error: any) {
      console.log(error);
    }
  };

  // Load vacations and follows once for the whole list (not once per card).
  useEffect(() => {
    getVacations();
    getAllFollowers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Calculate the total number of pages
  const totalPages = Math.ceil(filteredVacations.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [checked]);

  const filters: { key: keyof CheckState; label: string }[] = [
    { key: 'favorites', label: 'Following' },
    { key: 'inProgress', label: 'Happening now' },
    { key: 'notStarted', label: 'Upcoming' },
  ];

  const toggleFilter = (key: keyof CheckState) => {
    setChecked({ ...checked, [key]: !checked[key] });
  };

  return (
    <section className="vacations">
      <header className="vacations-header">
        <div>
          <h1>All vacations</h1>
          <p className="vacations-count">
            {filteredVacations.length}{' '}
            {filteredVacations.length === 1 ? 'vacation' : 'vacations'}
          </p>
        </div>
        {!isAdmin && (
          <div className="filters" role="group" aria-label="Filter vacations">
            {filters.map((filter) => (
              <button
                key={filter.key}
                className="filter-chip"
                aria-pressed={checked[filter.key]}
                onClick={() => toggleFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {currentItems.length > 0 ? (
        <div className="vacationList">
          {currentItems.map((vacation) => (
            <VacationCard key={vacation.id} vacation={vacation} />
          ))}
        </div>
      ) : (
        <p className="vacations-empty">
          No vacations match these filters. Turn a filter off to see more.
        </p>
      )}

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button
            className="btn btn-secondary"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index + 1}
              className="page-number"
              onClick={() => handlePageChange(index + 1)}
              aria-current={currentPage === index + 1 ? 'page' : undefined}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="btn btn-secondary"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
};

export default VacationList;
