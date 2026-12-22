import React, { ReactNode } from 'react';
import { useSettings } from '../../i18n/settings';
import { dateFormat, formatPrice, today } from '../../utils/format';
import { daysOffNeeded } from '../../utils/daysOff';
import './VacationCard.css';

type TicketCardProps = {
  name: string; // in the visitor's language, like the description
  description: string;
  startDate: string; // "YYYY-MM-DD" (or an ISO date)
  endDate: string;
  price: number | string;
  imageSrc?: string;
  actions?: ReactNode; // what goes next to the price: follow button or admin buttons
  onOpen?: () => void; // open the full details
  isFirst?: boolean; // near the top of the page, so its photo should load right away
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
  name,
  description,
  startDate,
  endDate,
  price,
  imageSrc,
  actions,
  onOpen,
  isFirst = false,
}: TicketCardProps) => {
  const { t } = useSettings();
  const hasDates = isDate(startDate) && isDate(endDate);
  const nights = hasDates ? nightsBetween(startDate, endDate) : 0;
  const isOver = hasDates && endDate.slice(0, 10) < today();

  return (
    <article className="vacationCard">
      <div className="vacation_image" onClick={onOpen}>
        {imageSrc ? (
          <img alt={name} src={imageSrc} loading={isFirst ? 'eager' : 'lazy'} onError={hideBrokenImage} />
        ) : (
          <span className="vacation_no_image">{t.photoHere}</span>
        )}
      </div>

      <div className="vacation_body">
        <h2 className="vacation_title">
          {onOpen ? (
            <button className="vacation_open" onClick={onOpen}>
              {name}
            </button>
          ) : (
            name || t.destination
          )}
        </h2>
        <p className="vacation_date">
          {hasDates ? (
            <>
              {dateFormat(startDate)} – {dateFormat(endDate)}
              {nights > 0 && (
                <span className="vacation_nights">
                  {t.nights(nights)}
                </span>
              )}
              {isOver && <span className="vacation_ended">{t.ended}</span>}
            </>
          ) : (
            t.dates
          )}
        </p>
        {hasDates && !isOver && endDate >= startDate && (
          <p className="vacation_daysoff">{t.costsDaysOff(daysOffNeeded(startDate.slice(0, 10), endDate.slice(0, 10)))}</p>
        )}
        <p className="vacation_description">{description || t.description}</p>
        {onOpen && (
          <button className="vacation_more" onClick={onOpen} aria-label={t.readMoreAbout(name)}>
            {t.readMore}
          </button>
        )}
      </div>

      {/* Tear line, like the stub of a ticket */}
      <div className="vacation_perforation" aria-hidden="true" />

      <div className="vacation_stub">
        <div className="vacation_price">
          {price ? formatPrice(Number(price)) : t.price}
        </div>
        {actions}
      </div>
    </article>
  );
};

export default TicketCard;
