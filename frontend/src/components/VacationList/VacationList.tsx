import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { RootState, store } from '../../redux/Store';
import { getVacationsAction } from '../../redux/VacationReducer';
import { api } from '../../utils/dbURL_key';
import VacationCard from '../VacationCard/VacationCard';
import { Vacation } from '../../models/Vacation';
import { useSettings } from '../../i18n/settings';
import { today } from '../../utils/format';
import './VacationList.css';

interface Filters {
  favorites: boolean;
  inProgress: boolean;
  notStarted: boolean;
}

const FILTERS: { key: keyof Filters; label: 'following' | 'happeningNow' | 'upcoming' }[] = [
  { key: 'favorites', label: 'following' },
  { key: 'inProgress', label: 'happeningNow' },
  { key: 'notStarted', label: 'upcoming' },
];

const SORTS = {
  date: (a: Vacation, b: Vacation) => a.startDate.localeCompare(b.startDate),
  priceLow: (a: Vacation, b: Vacation) => a.price - b.price,
  priceHigh: (a: Vacation, b: Vacation) => b.price - a.price,
  popular: (a: Vacation, b: Vacation) => b.followersCount - a.followersCount,
};
type SortKey = keyof typeof SORTS;

const ITEMS_PER_PAGE = 12;

const VacationList = () => {
  const { t } = useSettings();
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
  const [isSlow, setIsSlow] = useState(false); // the server is probably waking up
  const [loadFailed, setLoadFailed] = useState(false);

  // Load the vacations, and again whenever someone logs in or out. Each one
  // carries its follower count and whether this user follows it (a guest
  // follows nothing).
  useEffect(() => {
    api
      .get('/vacations')
      .then((response) => {
        store.dispatch(getVacationsAction(response.data));
        setLoadFailed(false); // an expired login fails once, then loads as a guest
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setIsSlow(true), 3000);
    return () => clearTimeout(timer);
  }, [loading]);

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
      const names = `${vacation.destination} ${vacation.destinationHe ?? ''}`.toLowerCase();
      if (query && !names.includes(query)) return false;
      if (!anyFilter) return true;
      const start = vacation.startDate.slice(0, 10);
      const end = vacation.endDate.slice(0, 10);
      return (
        (filters.favorites && vacation.isFollowing) ||
        (filters.inProgress && start <= now && end >= now) ||
        (filters.notStarted && start > now)
      );
    });
    const sorted = [...matches].sort(SORTS[sort]);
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
        <>
          <p className="vacations-waking" role="status">
            {isSlow && (
              <>
                {t.waking} <Link to="/">{t.wakingHint}</Link>
              </>
            )}
          </p>
          <div className="vacationList" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="vacationCard vacationCard--skeleton" />
            ))}
          </div>
        </>
      );
    }
    if (loadFailed) {
      return <p className="vacations-empty">{t.loadFailed}</p>;
    }
    if (currentItems.length === 0) {
      return (
        <p className="vacations-empty">
          {vacations.length === 0
            ? t.noVacations
            : search
            ? t.noMatch(search)
            : t.noMatchFilters}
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
          <h1>{t.vacations}</h1>
          {!loading && (
            <p className="vacations-count">
              {t.listCount(filteredVacations.length)}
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
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        {!isAdmin && (
          <div className="filters" role="group" aria-label={t.filterLabel}>
            {/* A guest follows nothing, so the Following filter would always be empty */}
            {FILTERS.filter((filter) => token || filter.key !== 'favorites').map((filter) => (
              <button
                key={filter.key}
                className="filter-chip"
                aria-pressed={filters[filter.key]}
                onClick={() => toggleFilter(filter.key)}
              >
                {t[filter.label]}
              </button>
            ))}
          </div>
        )}
        <label className="sort">
          <span>{t.sort}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {t.sorts[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {renderContent()}

      {totalPages > 1 && (
        <nav className="pagination" aria-label={t.pages}>
          <button
            className="btn btn-secondary"
            onClick={() => goToPage(page - 1)}
            disabled={page === 1}
          >
            {t.previous}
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
            {t.next}
          </button>
        </nav>
      )}
    </section>
  );
};

export default VacationList;
