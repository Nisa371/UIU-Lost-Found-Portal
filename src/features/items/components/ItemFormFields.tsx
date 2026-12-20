import { ShieldCheck } from 'lucide-react';
import type {
  FieldErrors,
  Path,
  PathValue,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { Input, Select, Textarea } from '@/components/ui';
import {
  getTodayIsoDate,
  UIU_CAMPUS_LOCATIONS,
  type LostItemFormValues,
} from '@/features/items/schemas/itemFormSchemas';
import type { Category } from '@/types';

type BaseItemValues = LostItemFormValues & { verificationPrompt?: string };

export interface ItemFormFieldsProps<T extends BaseItemValues> {
  mode: 'LOST' | 'FOUND';
  categories: Category[];
  register: UseFormRegister<T>;
  setValue: UseFormSetValue<T>;
  watch: UseFormWatch<T>;
  errors: FieldErrors<T>;
}

export function ItemFormFields<T extends BaseItemValues>({
  mode,
  categories,
  register,
  setValue,
  watch,
  errors,
}: ItemFormFieldsProps<T>) {
  const isFound = mode === 'FOUND';
  const titlePath = 'title' as Path<T>;
  const categoryPath = 'categoryId' as Path<T>;
  const datePath = 'dateOccurred' as Path<T>;
  const locationPath = 'location' as Path<T>;
  const descriptionPath = 'description' as Path<T>;
  const promptPath = 'verificationPrompt' as Path<T>;

  const descriptionRaw = watch(descriptionPath);
  const promptRaw = watch(promptPath);
  const descriptionValue = typeof descriptionRaw === 'string' ? descriptionRaw : '';
  const promptValue = typeof promptRaw === 'string' ? promptRaw : '';

  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
  }));

  const fieldError = (key: keyof BaseItemValues): string | undefined => {
    const err = errors[key as keyof typeof errors];
    return typeof err?.message === 'string' ? err.message : undefined;
  };

  return (
    <div className="space-y-5">
      <Input
        label="Item Title"
        placeholder={
          isFound
            ? 'e.g., Black Wireless Earbuds Case'
            : 'e.g., Silver USB-C Laptop Charger (65W)'
        }
        required
        error={fieldError('title')}
        {...register(titlePath)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Category"
          placeholder="Select a category"
          required
          options={categoryOptions}
          error={fieldError('categoryId')}
          {...register(categoryPath)}
        />
        <Input
          label={isFound ? 'Date Found' : 'Date Lost'}
          type="date"
          max={getTodayIsoDate()}
          required
          error={fieldError('dateOccurred')}
          {...register(datePath)}
        />
      </div>

      <div className="space-y-2">
        <Input
          label={isFound ? 'Location Found' : 'Last Seen Location'}
          placeholder="e.g., UIU Main Campus - Library Floor 2"
          required
          error={fieldError('location')}
          {...register(locationPath)}
        />
        <div className="flex flex-wrap gap-1.5">
          {UIU_CAMPUS_LOCATIONS.slice(0, 6).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() =>
                setValue(locationPath, preset as PathValue<T, Path<T>>, {
                  shouldValidate: true,
                })
              }
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-uiu-orange hover:bg-uiu-orange-light hover:text-uiu-orange-hover transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <Textarea
        label="Description"
        placeholder={
          isFound
            ? 'Describe general appearance only (avoid revealing private serial numbers or hidden marks).'
            : 'Provide helpful details like brand, color, condition, or distinguishing marks.'
        }
        required
        showCount
        maxLength={1000}
        value={descriptionValue}
        error={fieldError('description')}
        hint={
          isFound
            ? 'This summary is visible on listings. Keep secret ownership details out of this field.'
            : 'Include color, brand, and context to help finders identify your item.'
        }
        {...register(descriptionPath)}
      />

      {isFound && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-3">
          <div className="flex items-start gap-2 text-xs text-blue-900">
            <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Anti-False-Claim Verification Question:</strong> Ask something
              only the true owner would know (e.g., wallpaper, sticker, or contents).
              Claimants must answer this before you approve handover.
            </p>
          </div>
          <Textarea
            label="Ownership Verification Question"
            placeholder="e.g., What brand logo or sticker is inside the lid?"
            required
            showCount
            maxLength={250}
            value={promptValue}
            error={fieldError('verificationPrompt')}
            {...register(promptPath)}
          />
        </div>
      )}
    </div>
  );
}
