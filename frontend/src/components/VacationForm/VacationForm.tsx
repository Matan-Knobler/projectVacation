import React, { useEffect, useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, imageUrl } from '../../utils/dbURL_key';
import { updateVacationAction } from '../../redux/VacationReducer';
import { RootState, store } from '../../redux/Store';
import { Vacation } from '../../models/Vacation';
import { useSelector } from 'react-redux';
import './VacationForm.css';

interface VacationFormData {
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  image: FileList | string;
  price: number;
}

const VacationForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }, 
  } = useForm<VacationFormData>();

  const navigate = useNavigate();
  const vacations = useSelector((state: RootState) => state.vacation.vacations);
  const [vacationValue, setVacationValue] = useState<Vacation | null>();
  const [serverError, setServerError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | undefined>(
    vacationValue?.image as string
  );

  const displayImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && e.target.result) {
          setSelectedImage(e.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  useEffect(() => {
    if (vacationValue && vacationValue.image) {
      setSelectedImage(imageUrl(vacationValue.image));
    }
  }, [vacationValue]);

  const { id } = useParams();
  const isEdit = !!id;

  useEffect(() => {
    if (!isEdit) return;
    const vacationToUpdate = vacations.find(
      (vacation: Vacation) => vacation.id === Number(id)
    );

    if (vacationToUpdate) {
      const formattedVacation = {
        ...vacationToUpdate,
        startDate: dateFormat(vacationToUpdate.startDate),
        endDate: dateFormat(vacationToUpdate.endDate),
      };

      Object.entries(formattedVacation).forEach(([key, value]) => {
        setValue(key as keyof VacationFormData, value);
      });

      setVacationValue(formattedVacation);
    }
  }, [id, isEdit, vacations, setValue]);

  const dateFormat = (date: string) => {
    return date.split('T')[0];
  };

  const prepareFormData = (data: VacationFormData) => {
    const formData = new FormData();
    formData.append('destination', data.destination);
    formData.append('description', data.description);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    formData.append('price', String(data.price));
    // Only send a file if a new image was chosen; otherwise the server keeps the old one.
    if (typeof data.image !== 'string' && data.image?.[0]) {
      formData.append('image', data.image[0]);
    }
    return formData;
  };

  const onAdd: SubmitHandler<VacationFormData> = async (data) => {
    const formData = prepareFormData(data);
    try {
      const response = await api.post('/vacations', formData);
      if (response.status === 201) {
        navigate('/home');
      }
    } catch (error: any) {
      setServerError(errorMessage(error, 'Could not add vacation'));
    }
  };

  const onEdit: SubmitHandler<VacationFormData> = async (data) => {
    const formData = prepareFormData(data);
    try {
      const response = await api.put(`/vacations/${id}`, formData);
      if (response.status === 200) {
        store.dispatch(updateVacationAction(response.data));
        navigate('/home');
      }
    } catch (error: any) {
      setServerError(errorMessage(error, 'Could not save vacation'));
    }
  };

  const submit: SubmitHandler<VacationFormData> = (data) => {
    setServerError('');
    if (isEdit) {
      onEdit(data);
    } else {
      onAdd(data);
    }
  };

  const imageField = register('image', { required: !isEdit });

  return (
    <section className="vacation-form">
      <h1>{isEdit ? 'Edit vacation' : 'Add a vacation'}</h1>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="field">
          <label htmlFor="vf-destination">Destination</label>
          <input
            id="vf-destination"
            {...register('destination', { required: true })}
            type="text"
            defaultValue={vacationValue?.destination}
          />
          {errors.destination && <p className="error">Enter a destination</p>}
        </div>

        <div className="field">
          <label htmlFor="vf-description">Description</label>
          <textarea
            id="vf-description"
            rows={4}
            {...register('description', { required: true })}
            defaultValue={vacationValue?.description}
          />
          {errors.description && <p className="error">Enter a description</p>}
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="vf-start">Start date</label>
            <input
              id="vf-start"
              {...register('startDate', { required: true })}
              type="date"
              defaultValue={vacationValue?.startDate}
            />
            {errors.startDate && <p className="error">Pick a start date</p>}
          </div>
          <div className="field">
            <label htmlFor="vf-end">End date</label>
            <input
              id="vf-end"
              {...register('endDate', { required: true })}
              type="date"
              defaultValue={vacationValue?.endDate}
            />
            {errors.endDate && <p className="error">Pick an end date</p>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="vf-price">Price in dollars</label>
          <input
            id="vf-price"
            {...register('price', { required: true, min: 1, max: 10000 })}
            defaultValue={vacationValue?.price}
            type="number"
            inputMode="numeric"
          />
          {errors.price?.type === 'required' && <p className="error">Enter a price</p>}
          {(errors.price?.type === 'min' || errors.price?.type === 'max') && (
            <p className="error">Price must be between $1 and $10,000</p>
          )}
        </div>

        <div className="field">
          <label htmlFor="vf-image">
            {isEdit ? 'Replace image (optional)' : 'Image'}
          </label>
          <input
            id="vf-image"
            {...imageField}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              imageField.onChange(e); // let react-hook-form store the file
              displayImg(e); // and show a preview
            }}
          />
          {errors.image && <p className="error">Choose an image</p>}
          {selectedImage && (
            <img src={selectedImage} className="vacation-form-preview" alt="Selected" />
          )}
        </div>

        {serverError && <p className="form-error">{serverError}</p>}

        <div className="vacation-form-actions">
          <button className="btn btn-secondary" type="button" onClick={() => navigate('/home')}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            {isEdit ? 'Save changes' : 'Add vacation'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default VacationForm;
