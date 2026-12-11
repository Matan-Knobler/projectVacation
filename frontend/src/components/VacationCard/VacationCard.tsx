import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Vacation } from '../../models/Vacation';
import { RootState, store } from '../../redux/Store';
import { deleteVacationAction } from '../../redux/VacationReducer';
import { api, imageUrl } from '../../utils/dbURL_key';
import { destinationName } from '../../utils/format';
import { FollowVacation } from '../../Hooks/followhook';
import TicketCard from './TicketCard';

type VacationCardProps = {
  vacation: Vacation;
};

const VacationCard: React.FC<VacationCardProps> = ({ vacation }) => {
  const isAdmin = useSelector((state: RootState) => state.auth.user?.level === 1);
  const navigate = useNavigate();
  const { toggleFollow } = FollowVacation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const name = destinationName(vacation.destination);

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      // The server also deletes the vacation's follows and image.
      await api.delete(`/vacations/${vacation.id}`);
      store.dispatch(deleteVacationAction(vacation.id));
    } catch (error: any) {
      console.log(error);
      setIsSaving(false);
      setIsModalOpen(false);
    }
  };

  const handleFollow = async () => {
    setIsSaving(true); // ignore double clicks while the request runs
    await toggleFollow(vacation.id, !vacation.isFollowing);
    setIsSaving(false);
  };

  const actions = isAdmin ? (
    <div className="vacation_admin">
      <button
        className="btn btn-secondary"
        onClick={() => navigate(`/editVacation/${vacation.id}`)}
      >
        Edit
      </button>
      <button className="btn btn-danger" onClick={() => setIsModalOpen(true)}>
        Delete
      </button>
    </div>
  ) : (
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

  return (
    <>
      <TicketCard
        destination={vacation.destination}
        description={vacation.description}
        startDate={vacation.startDate}
        endDate={vacation.endDate}
        price={vacation.price}
        imageSrc={imageUrl(vacation.image)}
        actions={actions}
      />

      {isModalOpen && (
        <div
          className="modal_overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-${vacation.id}`}
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setIsModalOpen(false)}
        >
          <div className="modal_content">
            <h2 id={`delete-${vacation.id}`}>Delete the {name} vacation?</h2>
            <p>This also removes everyone who follows it. It can't be undone.</p>
            <div className="modal_actions">
              <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)} autoFocus>
                Cancel
              </button>
              <button
                className="btn btn-primary btn-delete"
                onClick={handleConfirmDelete}
                disabled={isSaving}
              >
                {isSaving ? 'Deleting…' : 'Delete vacation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VacationCard;
