import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vacation } from '../../models/Vacation';
import { RootState, store } from '../../redux/Store';
import { deleteVacationAction } from '../../redux/VacationReducer';
import { removeAllFollowersAction } from '../../redux/FollowReducer';
import { api, imageUrl } from '../../utils/dbURL_key';
import { useSelector } from 'react-redux';
import './VacationCard.css';
import { destinationName } from '../../utils/format';
import { FollowVacation } from '../../Hooks/followhook';

type VacationCardProps = {
  vacation: Vacation;
};

// "2023-07-31" -> "31 Jul 2023"
const dateFormat = (date: string) => {
  const [year, month, day] = date.split('T')[0].split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const nightsBetween = (start: string, end: string) => {
  const ms = new Date(end.split('T')[0]).getTime() - new Date(start.split('T')[0]).getTime();
  return Math.round(ms / 86_400_000);
};

// Some descriptions in the data start with "Description:", which the card doesn't need.
const cleanDescription = (text: string) => text.replace(/^(\s*Description:\s*)+/i, '');

const VacationCard: React.FC<VacationCardProps> = (props) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const isAdmin = user?.level === 1;

  const navigate = useNavigate();

  const followers = useSelector((state: RootState) => state.follows.follows);
  const { addFollow, removeFollow } = FollowVacation();
  const currentUserId = user?.id || 0;

  // Read straight from the store, so it always matches the latest follows.
  const isFollowing = followers.some(
    (follow) =>
      follow.vacationId === props.vacation.id && follow.userId === currentUserId
  );

  const [isModalOpen, setIsModalOpen] = useState(false);

  const followCount = followers.filter(
    (f) => f.vacationId === props.vacation.id
  ).length;

  const handleDelete = async () => {
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      // The server also deletes the vacation's follows.
      const response = await api.delete(`/vacations/${props.vacation.id}`);
      if (response.status === 200) {
        store.dispatch(deleteVacationAction(props.vacation.id));
        store.dispatch(removeAllFollowersAction(props.vacation.id));
      }
    } catch (error: any) {
      console.log(error);
    }
    setIsModalOpen(false);
  };

  const handleCancelDelete = () => {
    setIsModalOpen(false);
  };

  const handleEdit = () => {
    navigate(`/editVacation/${props.vacation.id}`);
  };

  const handleCheckboxChange = async () => {
    if (isFollowing) {
      await removeFollow(currentUserId, props.vacation.id);
    } else {
      await addFollow(currentUserId, props.vacation.id);
    }
  };

  const nights = nightsBetween(props.vacation.startDate, props.vacation.endDate);

  return (
    <article className="vacationCard">
      <div className="vacation_image">
        <img
          alt={destinationName(props.vacation.destination)}
          src={imageUrl(props.vacation.image)}
          loading="lazy"
        />
      </div>

      <div className="vacation_body">
        <h2 className="vacation_title">{destinationName(props.vacation.destination)}</h2>
        <p className="vacation_date">
          {dateFormat(props.vacation.startDate)} – {dateFormat(props.vacation.endDate)}
          <span className="vacation_nights">
            {nights} {nights === 1 ? 'night' : 'nights'}
          </span>
        </p>
        <p className="vacation_description">
          {cleanDescription(props.vacation.description)}
        </p>
      </div>

      {/* Tear line, like the stub of a ticket */}
      <div className="vacation_perforation" aria-hidden="true" />

      <div className="vacation_stub">
        <div className="vacation_price">
          ${props.vacation.price.toLocaleString('en-US')}
        </div>

        {isAdmin ? (
          <div className="vacation_admin">
            <button className="btn btn-secondary" onClick={handleEdit}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete
            </button>
          </div>
        ) : (
          <button
            className="follow_button"
            aria-pressed={isFollowing}
            aria-label={isFollowing ? 'Unfollow vacation' : 'Follow vacation'}
            onClick={handleCheckboxChange}
          >
            <svg
              className="follow_heart"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
            </svg>
            <span>{followCount}</span>
          </button>
        )}
      </div>

      {isModalOpen && (
        <div className="modal_overlay" role="dialog" aria-modal="true" aria-labelledby={`delete-${props.vacation.id}`}>
          <div className="modal_content">
            <h2 id={`delete-${props.vacation.id}`}>
              Delete the {destinationName(props.vacation.destination)} vacation?
            </h2>
            <p>This also removes everyone who follows it. It can't be undone.</p>
            <div className="modal_actions">
              <button className="btn btn-secondary" onClick={handleCancelDelete}>
                Cancel
              </button>
              <button className="btn btn-primary btn-delete" onClick={handleConfirmDelete}>
                Delete vacation
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default VacationCard;
