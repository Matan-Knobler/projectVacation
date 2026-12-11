import React, { ReactNode } from 'react';
import { destinationName } from '../../utils/format';
import './VacationCard.css';

type TicketCardProps = {
  destination: string;
  description: string;
  startDate: string; // "YYYY-MM-DD" (or an ISO date)
  endDate: string;
  price: number | string;
  imageSrc?: string;
  actions?: ReactNode; // what goes next to the price: follow button or admin buttons
  onOpen?: () => void; // open the full details
};

// "2027-07-31" -> "31 Jul 2027"
export const dateFormat = (date: string) => {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const nightsBetween = (start: string, end: string) => {
  const ms = new Date(end.slice(0, 10)).getTime() - new Date(start.slice(0, 10)).getTime();
  return Math.round(ms / 86_400_000);
};

// If a photo can't load, show the plain gray area instead of a broken-image icon
export const hideBrokenImage = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.visibility = 'hidden';
};

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}/.test(value || '');

// The look of a vacation, like a ticket: photo, destination, dates, tear line, price.
// Used by the vacation list and by the live preview in the vacation form.
const TicketCard = ({
  destination,
  description,
  startDate,
  endDate,
  price,
  imageSrc,
  actions,
  onOpen,
}: TicketCardProps) => {
  const hasDates = isDate(startDate) && isDate(endDate);
  const nights = hasDates ? nightsBetween(startDate, endDate) : 0;
  const name = destinationName(destination || '');

  return (
    <article className="vacationCard">
      <div className="vacation_image" onClick={onOpen}>
        {imageSrc && <img alt={name} src={imageSrc} loading="lazy" onError={hideBrokenImage} />}
      </div>

      <div className="vacation_body">
        <h2 className="vacation_title">
          {onOpen ? (
            <button className="vacation_open" onClick={onOpen}>
              {name}
            </button>
          ) : (
            name || 'Destination'
          )}
        </h2>
        <p className="vacation_date">
          {hasDates ? (
            <>
              {dateFormat(startDate)} – {dateFormat(endDate)}
              {nights > 0 && (
                <span className="vacation_nights">
                  {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
              )}
            </>
          ) : (
            'Dates'
          )}
        </p>
        <p className="vacation_description">{description || 'Description'}</p>
        {onOpen && (
          <button className="vacation_more" onClick={onOpen} aria-label={`Read more about ${name}`}>
            Read more
          </button>
        )}
      </div>

      {/* Tear line, like the stub of a ticket */}
      <div className="vacation_perforation" aria-hidden="true" />

      <div className="vacation_stub">
        <div className="vacation_price">
          ${Number(price || 0).toLocaleString('en-US')}
        </div>
        {actions}
      </div>
    </article>
  );
};

export default TicketCard;
