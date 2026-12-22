import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Vacation } from '../../models/Vacation';
import { RootState, store } from '../../redux/Store';
import { deleteVacationAction } from '../../redux/VacationReducer';
import { api, imageUrl } from '../../utils/dbURL_key';
import { destinationName, today } from '../../utils/format';
import { flightsUrl } from '../../utils/flights';
import { toast } from '../../utils/toast';
import { FollowVacation } from '../../Hooks/followhook';
import Dialog from '../Dialog/Dialog';
import TicketCard, { dateFormat, daysOffText, hideBrokenImage, nightsBetween } from './TicketCard';

type VacationCardProps = {
  vacation: Vacation;
  isFirst?: boolean;
};

const VacationCard: React.FC<VacationCardProps> = ({ vacation, isFirst }) => {
  const isAdmin = useSelector((state: RootState) => state.auth.user?.level === 1);
  const isGuest = useSelector((state: RootState) => !state.auth.token);
  const navigate = useNavigate();
  const { toggleFollow } = FollowVacation();

  const [dialog, setDialog] = useState<'none' | 'details' | 'delete' | 'signIn'>('none');
  const [isSaving, setIsSaving] = useState(false);
  const name = destinationName(vacation.destination);
  const nights = nightsBetween(vacation.startDate, vacation.endDate);
  const close = () => setDialog('none');

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      // The server also deletes the vacation's follows and image.
      await api.delete(`/vacations/${vacation.id}`);
      toast(`${name} deleted`);
      store.dispatch(deleteVacationAction(vacation.id));
    } catch (error: any) {
      toast(`Could not delete ${name}. Try again.`, 'error');
      setIsSaving(false);
      close();
    }
  };

  const handleFollow = async () => {
    // A guest can see the follower counts but needs an account to follow
    if (isGuest) {
      setDialog('signIn');
      return;
    }
    setIsSaving(true); // ignore double clicks while the request runs
    await toggleFollow(vacation.id, !vacation.isFollowing);
    setIsSaving(false);
  };

  const followButton = (
    <button
      className="follow_button"
      aria-pressed={vacation.isFollowing}
      aria-label={`${vacation.isFollowing ? 'Unfollow' : 'Follow'} ${name}, ${vacation.followersCount} followers`}
      onClick={handleFollow}
      disabled={isSaving}
    >
      <svg className="follow_heart" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
      </svg>
      <span>{vacation.followersCount}</span>
    </button>
  );

  const adminButtons = (
    <div className="vacation_admin">
      <button className="btn btn-secondary" onClick={() => navigate(`/editVacation/${vacation.id}`)}>
        Edit
      </button>
      <button className="btn btn-danger" onClick={() => setDialog('delete')}>
        Delete
      </button>
    </div>
  );

  return (
    <>
      <TicketCard
        destination={vacation.destination}
        description={vacation.description}
        startDate={vacation.startDate}
        endDate={vacation.endDate}
        price={vacation.price}
        imageSrc={imageUrl(vacation.image, 800)}
        actions={isAdmin ? adminButtons : followButton}
        onOpen={() => setDialog('details')}
        isFirst={isFirst}
      />

      {dialog === 'details' && (
        <Dialog labelledBy={`details-${vacation.id}`} onClose={close} className="details">
          <img className="details-image" src={imageUrl(vacation.image, 1200)} alt={name} onError={hideBrokenImage} />
          <button className="details-close" onClick={close} aria-label="Close" data-autofocus>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className="details-body">
            <h2 id={`details-${vacation.id}`}>{name}</h2>
            <p className="vacation_date">
              {dateFormat(vacation.startDate)} – {dateFormat(vacation.endDate)}
              <span className="vacation_nights">
                {nights} {nights === 1 ? 'night' : 'nights'}
              </span>
            </p>
            {vacation.startDate.slice(0, 10) > today() && (
              <p className="vacation_daysoff">{daysOffText(vacation.startDate, vacation.endDate)}</p>
            )}
            <p className="details-description">{vacation.description}</p>
            {vacation.startDate.slice(0, 10) > today() && (
              <a
                className="btn btn-secondary details-flights"
                href={flightsUrl(vacation.destination, vacation.startDate, vacation.endDate)}
                target="_blank"
                rel="noreferrer"
              >
                Find flights for these dates
              </a>
            )}
          </div>
          <div className="vacation_perforation" aria-hidden="true" />
          <div className="vacation_stub">
            <div className="vacation_price">${vacation.price.toLocaleString('en-US')}</div>
            {isAdmin ? adminButtons : followButton}
          </div>
        </Dialog>
      )}

      {dialog === 'signIn' && (
        <Dialog labelledBy={`sign-in-${vacation.id}`} onClose={close}>
          <h2 id={`sign-in-${vacation.id}`}>Log in to follow {name}</h2>
          <p>The vacations you follow are saved to your account, so you need one first.</p>
          <div className="dialog-actions">
            <button className="btn btn-secondary" onClick={() => navigate('/register')}>
              Sign up
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/login')} data-autofocus>
              Log in
            </button>
          </div>
        </Dialog>
      )}

      {dialog === 'delete' && (
        <Dialog labelledBy={`delete-${vacation.id}`} onClose={close}>
          <h2 id={`delete-${vacation.id}`}>Delete the {name} vacation?</h2>
          <p>This also removes everyone who follows it. It can't be undone.</p>
          <div className="dialog-actions">
            <button className="btn btn-secondary" onClick={close} data-autofocus>
              Cancel
            </button>
            <button className="btn btn-primary btn-delete" onClick={handleConfirmDelete} disabled={isSaving}>
              {isSaving ? 'Deleting…' : 'Delete vacation'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
};

export default VacationCard;
