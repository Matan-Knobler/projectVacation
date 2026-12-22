import React, { useEffect, useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api, errorMessage, imageUrl } from '../../utils/dbURL_key';
import { getVacationsAction } from '../../redux/VacationReducer';
import { RootState, store } from '../../redux/Store';
import { Vacation } from '../../models/Vacation';
import TicketCard from '../VacationCard/TicketCard';
import { toast } from '../../utils/toast';
import { useSettings } from '../../i18n/settings';
import { descriptionOf, nameOf, today } from '../../utils/format';
import './VacationForm.css';

interface VacationFormData {
  destination: string;
  description: string;
  destinationHe: string;
  descriptionHe: string;
  startDate: string;
  endDate: string;
  price: number;
  image: FileList;
}

const VacationForm: React.FC = () => {
  const { t } = useSettings();
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const vacations = useSelector((state: RootState) => state.vacation.vacations);
  const existing = vacations.find((v: Vacation) => v.id === Number(id));

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<VacationFormData>();

  const [preview, setPreview] = useState<string | undefined>();
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [serverError, setServerError] = useState('');

  // Opening the edit page directly (or after a refresh) means the list
  // isn't in the store yet, so load it.
  useEffect(() => {
    if (isEdit && vacations.length === 0) {
      api.get('/vacations').then((res) => store.dispatch(getVacationsAction(res.data)));
    }
  }, [isEdit, vacations.length]);

  // Fill the form with the vacation being edited
  useEffect(() => {
    if (!existing) return;
    reset({
      destination: existing.destination,
      description: existing.description,
      destinationHe: existing.destinationHe ?? '',
      descriptionHe: existing.descriptionHe ?? '',
      startDate: existing.startDate.slice(0, 10),
      endDate: existing.endDate.slice(0, 10),
      price: existing.price,
    });
    setPreview(imageUrl(existing.image));
  }, [existing, reset]);

  const showFile = (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const imageField = register('image', { required: !isEdit });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      setValue('image', files, { shouldValidate: true });
      showFile(files[0]);
    }
  };

  const submit: SubmitHandler<VacationFormData> = async (data) => {
    setServerError('');
    const formData = new FormData();
    formData.append('destination', data.destination);
    formData.append('description', data.description);
    formData.append('destinationHe', data.destinationHe);
    formData.append('descriptionHe', data.descriptionHe);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    formData.append('price', String(data.price));
    // Only send a file if a new image was chosen; otherwise the server keeps the old one.
    if (data.image?.[0]) formData.append('image', data.image[0]);

    try {
      if (isEdit) {
        await api.put(`/vacations/${id}`, formData);
        toast(t.saved);
      } else {
        await api.post('/vacations', formData);
        toast(t.added(nameOf(data)));
      }
      navigate('/home');
    } catch (error: any) {
      setServerError(errorMessage(error, t.saveFailed));
    }
  };

  // Live values for the preview card
  const live = watch();

  return (
    <section className="vacation-form-page">
      <div className="vacation-form">
        <h1>{isEdit ? t.titleEdit : t.titleAdd}</h1>
        <p className="vacation-form-intro">
          {isEdit ? t.editIntro : t.addIntro}
        </p>

        <form onSubmit={handleSubmit(submit)} noValidate>
          <div className="field">
            <label htmlFor="vf-destination">{t.destination}</label>
            <input
              id="vf-destination"
              {...register('destination', { required: true, maxLength: 45 })}
              type="text"
              placeholder="Lisbon"
            />
            {errors.destination?.type === 'required' && <p className="error">{t.enterDestination}</p>}
            {errors.destination?.type === 'maxLength' && <p className="error">{t.upTo(45)}</p>}
          </div>

          <div className="field">
            <label htmlFor="vf-description">{t.description}</label>
            <textarea
              id="vf-description"
              rows={4}
              {...register('description', { required: true, maxLength: 1000 })}
              placeholder={t.descriptionPlaceholder}
            />
            {errors.description?.type === 'required' && <p className="error">{t.enterDescription}</p>}
            {errors.description?.type === 'maxLength' && <p className="error">{t.upTo(1000)}</p>}
          </div>

          <div className="field">
            <label htmlFor="vf-destination-he">{t.destinationHe}</label>
            <input
              id="vf-destination-he"
              {...register('destinationHe', { maxLength: 45 })}
              type="text"
              dir="rtl"
              placeholder="ליסבון"
            />
            {errors.destinationHe && <p className="error">{t.upTo(45)}</p>}
          </div>

          <div className="field">
            <label htmlFor="vf-description-he">{t.descriptionHe}</label>
            <textarea
              id="vf-description-he"
              rows={3}
              dir="rtl"
              {...register('descriptionHe', { maxLength: 1000 })}
            />
            {errors.descriptionHe && <p className="error">{t.upTo(1000)}</p>}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="vf-start">{t.startDate}</label>
              <input
                id="vf-start"
                {...register('startDate', {
                  required: t.pickStart,
                  // An existing vacation can still be edited after it started
                  validate: (start) => isEdit || start >= today() || t.startInPast,
                })}
                type="date"
                min={isEdit ? undefined : today()}
              />
              {errors.startDate && <p className="error">{errors.startDate.message}</p>}
            </div>
            <div className="field">
              <label htmlFor="vf-end">{t.endDate}</label>
              <input
                id="vf-end"
                {...register('endDate', {
                  required: t.pickEnd,
                  validate: (end) =>
                    !getValues('startDate') || end >= getValues('startDate') || t.endBeforeStart,
                })}
                type="date"
                min={live.startDate}
              />
              {errors.endDate && <p className="error">{errors.endDate.message}</p>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="vf-price">{t.priceInDollars}</label>
            <div className="price-input">
              <span aria-hidden="true">$</span>
              <input
                id="vf-price"
                {...register('price', { required: true, min: 1, max: 10000 })}
                type="number"
                inputMode="numeric"
                placeholder="1200"
              />
            </div>
            {errors.price?.type === 'required' && <p className="error">{t.enterPrice}</p>}
            {(errors.price?.type === 'min' || errors.price?.type === 'max') && (
              <p className="error">{t.priceRange}</p>
            )}
          </div>

          <div className="field">
            <span className="field-label">{isEdit ? t.imageOptional : t.image}</span>
            <label
              className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <input
                {...imageField}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="visually-hidden"
                onChange={(e) => {
                  imageField.onChange(e); // let react-hook-form store the file
                  showFile(e.target.files?.[0]);
                }}
              />
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 16l4.5-4.5a2 2 0 012.8 0L16 16m-2-2l1.5-1.5a2 2 0 012.8 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="dropzone-title">
                {fileName || (isEdit ? t.dropNewPhoto : t.dropPhoto)}
              </span>
              <span className="dropzone-hint">{t.photoHint}</span>
            </label>
            {errors.image && <p className="error">{t.addPhoto}</p>}
          </div>

          {serverError && <p className="form-error">{serverError}</p>}

          <div className="vacation-form-actions">
            <button className="btn btn-secondary" type="button" onClick={() => navigate('/home')}>
              {t.cancel}
            </button>
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? t.saving : isEdit ? t.saveChanges : t.addVacation}
            </button>
          </div>
        </form>
      </div>

      <aside className="vacation-form-preview" aria-label={t.preview}>
        <p className="preview-label">{t.preview}</p>
        <TicketCard
          name={nameOf(live)}
          description={descriptionOf(live)}
          startDate={live.startDate}
          endDate={live.endDate}
          price={live.price}
          imageSrc={preview}
        />
      </aside>
    </section>
  );
};

export default VacationForm;
