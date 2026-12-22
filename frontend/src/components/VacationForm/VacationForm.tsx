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
import { destinationName, today } from '../../utils/format';
import './VacationForm.css';

interface VacationFormData {
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  price: number;
  image: FileList;
}

const VacationForm: React.FC = () => {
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
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    formData.append('price', String(data.price));
    // Only send a file if a new image was chosen; otherwise the server keeps the old one.
    if (data.image?.[0]) formData.append('image', data.image[0]);

    try {
      if (isEdit) {
        await api.put(`/vacations/${id}`, formData);
        toast('Changes saved');
      } else {
        await api.post('/vacations', formData);
        toast(`${destinationName(data.destination)} added`);
      }
      navigate('/home');
    } catch (error: any) {
      setServerError(errorMessage(error, isEdit ? 'Could not save vacation' : 'Could not add vacation'));
    }
  };

  // Live values for the preview card
  const live = watch();

  return (
    <section className="vacation-form-page">
      <div className="vacation-form">
        <h1>{isEdit ? 'Edit vacation' : 'Add a vacation'}</h1>
        <p className="vacation-form-intro">
          {isEdit
            ? 'Change any detail. Travelers see the update right away.'
            : 'Fill in the details. The preview shows the card travelers will see.'}
        </p>

        <form onSubmit={handleSubmit(submit)} noValidate>
          <div className="field">
            <label htmlFor="vf-destination">Destination</label>
            <input
              id="vf-destination"
              {...register('destination', { required: true, maxLength: 45 })}
              type="text"
              placeholder="Lisbon"
            />
            {errors.destination?.type === 'required' && <p className="error">Enter a destination</p>}
            {errors.destination?.type === 'maxLength' && <p className="error">Keep it under 45 characters</p>}
          </div>

          <div className="field">
            <label htmlFor="vf-description">Description</label>
            <textarea
              id="vf-description"
              rows={4}
              {...register('description', { required: true, maxLength: 1000 })}
              placeholder="What makes this place worth the trip?"
            />
            {errors.description?.type === 'required' && <p className="error">Enter a description</p>}
            {errors.description?.type === 'maxLength' && <p className="error">Keep it under 1,000 characters</p>}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="vf-start">Start date</label>
              <input
                id="vf-start"
                {...register('startDate', {
                  required: 'Pick a start date',
                  // An existing vacation can still be edited after it started
                  validate: (start) => isEdit || start >= today() || "Start date can't be in the past",
                })}
                type="date"
                min={isEdit ? undefined : today()}
              />
              {errors.startDate && <p className="error">{errors.startDate.message}</p>}
            </div>
            <div className="field">
              <label htmlFor="vf-end">End date</label>
              <input
                id="vf-end"
                {...register('endDate', {
                  required: 'Pick an end date',
                  validate: (end) =>
                    !getValues('startDate') || end >= getValues('startDate') || 'End date must be after the start date',
                })}
                type="date"
                min={live.startDate}
              />
              {errors.endDate && <p className="error">{errors.endDate.message}</p>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="vf-price">Price</label>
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
            {errors.price?.type === 'required' && <p className="error">Enter a price</p>}
            {(errors.price?.type === 'min' || errors.price?.type === 'max') && (
              <p className="error">Price must be between $1 and $10,000</p>
            )}
          </div>

          <div className="field">
            <span className="field-label">{isEdit ? 'Image (optional)' : 'Image'}</span>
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
                {fileName || (isEdit ? 'Drop a new photo to replace it' : 'Drop a photo here')}
              </span>
              <span className="dropzone-hint">or click to choose · JPEG, PNG or WebP, up to 5MB</span>
            </label>
            {errors.image && <p className="error">Add a photo of the destination</p>}
          </div>

          {serverError && <p className="form-error">{serverError}</p>}

          <div className="vacation-form-actions">
            <button className="btn btn-secondary" type="button" onClick={() => navigate('/home')}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add vacation'}
            </button>
          </div>
        </form>
      </div>

      <aside className="vacation-form-preview" aria-label="Preview">
        <p className="preview-label">Preview</p>
        <TicketCard
          destination={live.destination}
          description={live.description}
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
