import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, Sparkles, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { CATEGORY_IMAGES, FOOD_CATEGORIES, QUANTITY_UNITS } from '../../data/mockData';
import type { FoodCategory } from '../../types';
import { Button } from '../../components/ui/Button';

interface DonationFormErrors {
  foodName?: string;
  description?: string;
  quantity?: string;
  prepDate?: string;
  prepTime?: string;
  pickupLocation?: string;
  collectionDeadline?: string;
}

const getTodayDate = () => new Date().toISOString().slice(0, 10);

export const AddDonationPage: React.FC = () => {
  const { currentUser, addDonation, addToast, isLoading } = useApp();
  const navigate = useNavigate();

  const [today] = useState(getTodayDate);

  const [foodName, setFoodName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Prepared Meals');
  const [quantity, setQuantity] = useState('30');
  const [unit, setUnit] = useState('Meals');
  const [prepDate, setPrepDate] = useState(today);
  const [prepTime, setPrepTime] = useState('13:00');
  const [pickupLocation, setPickupLocation] = useState(currentUser?.location ?? '');
  const [collectionDeadline, setCollectionDeadline] = useState(`${today}T20:00`);
  const [uploadedPreview, setUploadedPreview] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [errors, setErrors] = useState<DonationFormErrors>({});
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast({
        type: 'error',
        title: 'Invalid file type',
        message: 'Please select an image file (JPG, PNG, or WebP).',
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast({
        type: 'error',
        title: 'Image too large',
        message: 'Please upload an image smaller than 5 MB.',
      });
      return;
    }
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): DonationFormErrors => {
    const next: DonationFormErrors = {};
    if (!foodName.trim() || foodName.trim().length < 3) {
      next.foodName = 'Enter a descriptive food name (at least 3 characters).';
    }
    if (!description.trim() || description.trim().length < 10) {
      next.description = 'Add brief details about ingredients, packaging, or spice level (min 10 chars).';
    }
    const qtyNum = Number(quantity);
    if (!quantity || Number.isNaN(qtyNum) || qtyNum <= 0) {
      next.quantity = 'Enter a valid quantity greater than 0.';
    }
    if (!prepDate) next.prepDate = 'Select preparation date.';
    if (!prepTime) next.prepTime = 'Select preparation time.';
    if (!pickupLocation.trim()) next.pickupLocation = 'Enter the complete pickup address.';
    if (!collectionDeadline) {
      next.collectionDeadline = 'Select a collection deadline date and time.';
    } else if (Number.isNaN(new Date(collectionDeadline).getTime()) || new Date(collectionDeadline).getTime() <= Date.now()) {
      next.collectionDeadline = 'Collection deadline must be in the future.';
    }
    return next;
  };

  const clearError = (field: keyof DonationFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const created = await addDonation({
      foodName,
      description,
      category,
      quantity: Number(quantity),
      unit,
      prepDate,
      prepTime,
      pickupLocation,
      collectionDeadline,
      imageUrl: uploadedPreview || CATEGORY_IMAGES[category],
    });

    setPublishedId(created.id);
  };

  const fillSampleDonation = () => {
    setFoodName('Freshly Cooked Rice, Sambar & Vegetable Curry');
    setDescription(
      'Hygienically prepared afternoon canteen surplus kept warm in covered steel vessels. Pure vegetarian, packed for immediate evening pickup.'
    );
    setCategory('Prepared Meals');
    setQuantity('45');
    setUnit('Meals');
    setPrepDate(today);
    setPrepTime('13:30');
    setPickupLocation(currentUser?.location || '42, Linking Road, Bandra West, Mumbai');
    setCollectionDeadline(`${today}T20:30`);
    setErrors({});
  };

  if (publishedId) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-[#202820]/8 sm:p-12">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#176B45]">
          <CheckCircle2 size={32} aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-[Manrope] text-2xl font-extrabold text-[#202820]">
          Donation Published Successfully!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#202820]/70">
          <strong>{foodName}</strong> ({quantity} {unit}) is now live and discoverable by
          nearby NGOs.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            variant="primary"
            onClick={() => navigate('/donor/donations')}
          >
            View My Donations
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setPublishedId(null);
              setFoodName('');
              setDescription('');
              setUploadedPreview('');
              setUploadedFileName('');
            }}
          >
            Publish Another Donation
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Add Surplus Food Donation
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Provide clear food details and pickup deadlines so NGOs can collect fast.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={fillSampleDonation}
          leftIcon={<Sparkles size={15} />}
        >
          Fill Sample Entry
        </Button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-6 rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:p-8 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label htmlFor="food-name" className="block text-sm font-semibold text-[#202820]">
              Food Name <span className="text-red-600">*</span>
            </label>
            <input
              id="food-name"
              name="foodName"
              type="text"
              required
              value={foodName}
              aria-invalid={Boolean(errors.foodName)}
              onChange={(e) => {
                setFoodName(e.target.value);
                clearError('foodName');
              }}
              placeholder="e.g. Vegetable Biryani, Raita & Gulab Jamun"
              className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
            />
            {errors.foodName && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.foodName}</p>
            )}
          </div>

          <div>
            <label htmlFor="food-desc" className="block text-sm font-semibold text-[#202820]">
              Food Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="food-desc"
              name="description"
              rows={3}
              required
              value={description}
              aria-invalid={Boolean(errors.description)}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError('description');
              }}
              placeholder="Include packaging type, dietary notes (veg/vegan/allergens), and storage conditions..."
              className="field-control mt-1.5 w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2.5 text-sm"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.description}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="food-category" className="block text-sm font-semibold text-[#202820]">
                Food Category <span className="text-red-600">*</span>
              </label>
              <select
                id="food-category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3 py-2 text-sm"
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="food-qty" className="block text-sm font-semibold text-[#202820]">
                Quantity <span className="text-red-600">*</span>
              </label>
              <input
                id="food-qty"
                name="quantity"
                type="number"
                min={1}
                required
                value={quantity}
                aria-invalid={Boolean(errors.quantity)}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  clearError('quantity');
                }}
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="food-unit" className="block text-sm font-semibold text-[#202820]">
                Quantity Unit <span className="text-red-600">*</span>
              </label>
              <select
                id="food-unit"
                name="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3 py-2 text-sm"
              >
                {QUANTITY_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prep-date" className="block text-sm font-semibold text-[#202820]">
                Preparation Date <span className="text-red-600">*</span>
              </label>
              <input
                id="prep-date"
                name="prepDate"
                type="date"
                required
                value={prepDate}
                aria-invalid={Boolean(errors.prepDate)}
                onChange={(e) => {
                  setPrepDate(e.target.value);
                  clearError('prepDate');
                }}
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
              {errors.prepDate && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.prepDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="prep-time" className="block text-sm font-semibold text-[#202820]">
                Preparation Time <span className="text-red-600">*</span>
              </label>
              <input
                id="prep-time"
                name="prepTime"
                type="time"
                required
                value={prepTime}
                aria-invalid={Boolean(errors.prepTime)}
                onChange={(e) => {
                  setPrepTime(e.target.value);
                  clearError('prepTime');
                }}
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
              {errors.prepTime && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.prepTime}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="pickup-location" className="block text-sm font-semibold text-[#202820]">
              Pickup Location <span className="text-red-600">*</span>
            </label>
            <input
              id="pickup-location"
              name="pickupLocation"
              type="text"
              required
              value={pickupLocation}
              aria-invalid={Boolean(errors.pickupLocation)}
              onChange={(e) => {
                setPickupLocation(e.target.value);
                clearError('pickupLocation');
              }}
              placeholder="Building, Street, Area, City"
              className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
            />
            {errors.pickupLocation && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.pickupLocation}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="collection-deadline"
              className="block text-sm font-semibold text-[#202820]"
            >
              Collection Deadline <span className="text-red-600">*</span>
            </label>
            <input
              id="collection-deadline"
              name="collectionDeadline"
              type="datetime-local"
              required
              value={collectionDeadline}
              aria-invalid={Boolean(errors.collectionDeadline)}
              onChange={(e) => {
                setCollectionDeadline(e.target.value);
                clearError('collectionDeadline');
              }}
              className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
            />
            {errors.collectionDeadline && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.collectionDeadline}
              </p>
            )}
          </div>
        </div>

        {/* Food Image Upload Column */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
          <div>
            <label htmlFor="food-image-upload" className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Food Image Upload
            </label>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Upload a photo of the surplus food (optional).
            </p>

            <div className="mt-3">
              {uploadedPreview ? (
                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={uploadedPreview}
                      alt={foodName || 'Uploaded food preview'}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <ImagePlus size={14} aria-hidden="true" />
                      {uploadedFileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedPreview('');
                        setUploadedFileName('');
                      }}
                      className="font-semibold text-red-600 hover:underline cursor-pointer dark:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="food-image-upload"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (!file || !file.type.startsWith('image/')) return;
                    setUploadedFileName(file.name);
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setUploadedPreview(reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="flex aspect-[16/10] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#8EAAB0] bg-[#D4E2E5] p-6 text-center transition-colors hover:bg-[#C8D9DD] dark:border-zinc-700 dark:bg-zinc-900/80 dark:hover:bg-zinc-800/80"
                >
                  <Upload size={36} strokeWidth={1.75} className="text-[#78969C] dark:text-zinc-400" aria-hidden="true" />
                  <p className="text-sm text-[#16383E] dark:text-zinc-200">
                    <span className="font-bold">Choose a file</span> or drag it here.
                  </p>
                  <input
                    id="food-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAF7] p-4 text-xs leading-relaxed text-[#202820]/70 ring-1 ring-[#202820]/6">
            <p className="font-semibold text-[#202820]">Food Safety Checklist</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>Ensure food is freshly prepared, unspoiled, and sealed in clean containers.</li>
              <li>Set a realistic collection deadline considering travel time.</li>
            </ul>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
          >
            Publish Donation
          </Button>
        </div>
      </form>
    </div>
  );
};
