import { useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';
import { RootState, store } from '../../redux/Store';
import { getVacationsAction } from '../../redux/VacationReducer';
import { api } from '../../utils/dbURL_key';
import VacationCard from '../VacationCard/VacationCard';
import { Vacation } from '../../models/Vacation';
import { today } from '../../utils/format';
import './VacationList.css';

interface Filters {
  favorites: boolean;
  inProgress: boolean;
  notStarted: boolean;
}

const FILTERS: { key: keyof Filters; label: string }[] = [
  { key: 'favorites', label: 'Following' },
  { key: 'inProgress', label: 'Happening now' },
  { key: 'notStarted', label: 'Upcoming' },
];

const SORTS = {
  date: { label: 'Soonest first', compare: (a: Vacation, b: Vacation) => a.startDate.localeCompare(b.startDate) },
  priceLow: { label: 'Price: low to high', compare: (a: Vacation, b: Vacation) => a.price - b.price },
  priceHigh: { label: 'Price: high to low', compare: (a: Vacation, b: Vacation) => b.price - a.price },
  popular: { label: 'Most followed', compare: (a: Vacation, b: Vacation) => b.followersCount - a.followersCount },
};
type SortKey = keyof typeof SORTS;

const ITEMS_PER_PAGE = 12;

const VacationList = () => {
  const vacations = useSelector((state: RootState) => state.vacation.vacations);
  const isAdmin = useSelector((state: RootState) => state.auth.user?.level === 1);
  const token = useSelector((state: RootState) => state.auth.token);

  const [filters, setFilters] = useState<Filters>({
    favorites: false,
    inProgress: false,
    notStarted: false,
  });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('date');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Load the vacations, and again whenever someone logs in or out. Each one
  // carries its follower count and whether this user follows it (a guest
  // follows nothing).
  useEffect(() => {
    api
      .get('/vacations')
      .then((response) => {
        store.dispatch(getVacationsAction(response.data));
        setLoadError(''); // an expired login fails once, then loads as a guest
      })
      .catch(() => setLoadError('Could not load vacations. Check that the server is running.'))
      .finally(() => setLoading(false));
  }, [token]);

  // Derived from the store and the filters on each change. (Keeping it in its
  // own state with a useEffect caused an endless re-render loop.)
  const filteredVacations = useMemo(() => {
    const now = today();
    const anyFilter = filters.favorites || filters.inProgress || filters.notStarted;
    const query = search.trim().toLowerCase();
    const hasEnded = (vacation: Vacation) => vacation.endDate.slice(0, 10) < now;
    const matches = vacations.filter((vacation) => {
      // Travelers have no use for a vacation that is over; the admin still manages it
      if (!isAdmin && hasEnded(vacation)) return false;
      if (query && !vacation.destination.toLowerCase().includes(query)) return false;
      if (!anyFilter) return true;
      const start = vacation.startDate.slice(0, 10);
      const end = vacation.endDate.slice(0, 10);
      return (
        (filters.favorites && vacation.isFollowing) ||
        (filters.inProgress && start <= now && end >= now) ||
        (filters.notStarted && start > now)
      );
    });
    const sorted = [...matches].sort(SORTS[sort].compare);
    // For the admin, vacations that are over go to the end
    return [...sorted.filter((v) => !hasEnded(v)), ...sorted.filter(hasEnded)];
  }, [vacations, filters, search, sort, isAdmin]);

  const totalPages = Math.max(1, Math.ceil(filteredVacations.length / ITEMS_PER_PAGE));
  const page = Math.min(currentPage, totalPages); // stays valid after a delete
  const currentItems = filteredVacations.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const toggleFilter = (key: keyof Filters) => {
    setFilters({ ...filters, [key]: !filters[key] });
    setCurrentPage(1);
  };

  const goToPage = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="vacationList" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="vacationCard vacationCard--skeleton" />
          ))}
        </div>
      );
    }
    if (loadError) {
      return <p className="vacations-empty">{loadError}</p>;
    }
    if (currentItems.length === 0) {
      return (
        <p className="vacations-empty">
          {vacations.length === 0
            ? 'No vacations yet.'
            : search
            ? `No vacations match “${search}”. Try another destination.`
            : 'No vacations match these filters. Turn a filter off to see more.'}
        </p>
      );
    }
    return (
      <div className="vacationList">
        {currentItems.map((vacation, index) => (
          <VacationCard key={vacation.id} vacation={vacation} isFirst={index < 3} />
        ))}
      </div>
    );
  };

  return (
    <section className="vacations">
      <header className="vacations-header">
        <div>
          <h1>Vacations</h1>
          {!loading && (
            <p className="vacations-count">
              {filteredVacations.length}{' '}
              {filteredVacations.length === 1 ? 'vacation' : 'vacations'}, each with the days off work it costs
            </p>
          )}
        </div>
      </header>

      <div className="toolbar">
        <div className="search">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            type="search"
            placeholder="Search destinations"
            aria-label="Search destinations"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        {!isAdmin && (
          <div className="filters" role="group" aria-label="Filter vacations">
            {/* A guest follows nothing, so the Following filter would always be empty */}
            {FILTERS.filter((filter) => token || filter.key !== 'favorites').map((filter) => (
              <button
                key={filter.key}
                className="filter-chip"
                aria-pressed={filters[filter.key]}
                onClick={() => toggleFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
        <label className="sort">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {Object.entries(SORTS).map(([key, option]) => (
              <option key={key} value={key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {renderContent()}

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button
            className="btn btn-secondary"
            onClick={() => goToPage(page - 1)}
            disabled={page === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index + 1}
              className="page-number"
              onClick={() => goToPage(index + 1)}
              aria-current={page === index + 1 ? 'page' : undefined}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="btn btn-secondary"
            onClick={() => goToPage(page + 1)}
            disabled={page === totalPages}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
};

export default VacationList;
