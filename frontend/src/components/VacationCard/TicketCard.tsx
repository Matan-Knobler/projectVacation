import React, { ReactNode } from 'react';
import { destinationName, today } from '../../utils/format';
import { daysOffNeeded } from '../../utils/daysOff';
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
  isFirst?: boolean; // near the top of the page, so its photo should load right away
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

// "Costs 5 days off work", or a happier line when it falls on free days only
export const daysOffText = (start: string, end: string) => {
  const count = daysOffNeeded(start.slice(0, 10), end.slice(0, 10));
  return count === 0 ? 'No days off work needed' : `Costs ${count} ${count === 1 ? 'day' : 'days'} off work`;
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
  isFirst = false,
}: TicketCardProps) => {
  const hasDates = isDate(startDate) && isDate(endDate);
  const nights = hasDates ? nightsBetween(startDate, endDate) : 0;
  const ended = hasDates && endDate.slice(0, 10) < today();
  const name = destinationName(destination || '');

  return (
    <article className="vacationCard">
      <div className="vacation_image" onClick={onOpen}>
        {imageSrc ? (
          <img alt={name} src={imageSrc} loading={isFirst ? 'eager' : 'lazy'} onError={hideBrokenImage} />
        ) : (
          <span className="vacation_no_image">The photo shows here</span>
        )}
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
              {ended && <span className="vacation_ended">Ended</span>}
            </>
          ) : (
            'Dates'
          )}
        </p>
        {hasDates && !ended && endDate >= startDate && (
          <p className="vacation_daysoff">{daysOffText(startDate, endDate)}</p>
        )}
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
          {price ? `$${Number(price).toLocaleString('en-US')}` : 'Price'}
        </div>
        {actions}
      </div>
    </article>
  );
};

export default TicketCard;
