import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button, Input, Modal, Textarea } from '@/components/ui';
import {
  useCreateCategory,
  useUpdateCategory,
} from '@/features/admin/hooks/useAdmin';
import {
  categorySchema,
  type CategoryFormValues,
} from '@/features/admin/schemas/adminSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Category } from '@/types';

export interface CategoryFormModalProps {
  open: boolean;
  category?: Category | null;
  onClose: () => void;
}

export function CategoryFormModal({
  open,
  category,
  onClose,
}: CategoryFormModalProps) {
  const { showToast } = useToast();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEditing = Boolean(category);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      isActive: category?.isActive ?? true,
    },
  });

  const descriptionValue = useWatch({ control, name: 'description' }) ?? '';

  useEffect(() => {
    if (open) {
      reset({
        name: category?.name ?? '',
        description: category?.description ?? '',
        isActive: category?.isActive ?? true,
      });
    }
  }, [open, category, reset]);

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const onSubmit = async (values: CategoryFormValues) => {
    setSubmitError(null);
    try {
      if (category) {
        await updateMutation.mutateAsync({ id: category.id, input: values });
        showToast({
          title: 'Category updated',
          message: `"${values.name}" has been updated.`,
          variant: 'success',
        });
      } else {
        await createMutation.mutateAsync(values);
        showToast({
          title: 'Category created',
          message: `"${values.name}" is now available.`,
          variant: 'success',
        });
      }
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Could not save category. Please try again.',
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEditing ? 'Edit Category' : 'New Category'}
      description={
        isEditing
          ? 'Update category details or visibility.'
          : 'Create a new item category for Lost & Found listings.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Category Name"
          placeholder="e.g., Lab Equipment"
          required
          error={errors.name?.message}
          {...register('name')}
        />

        <Textarea
          label="Description (Optional)"
          placeholder="Short description of items that belong in this category..."
          showCount
          maxLength={200}
          value={descriptionValue}
          error={errors.description?.message}
          {...register('description')}
        />

        <label className="flex items-center gap-2.5 text-sm text-uiu-navy cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-uiu-orange focus:ring-uiu-orange"
            {...register('isActive')}
          />
          <span>Active (visible in reporting and filter dropdowns)</span>
        </label>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button variant="outline" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isPending}>
            {isEditing ? 'Save Changes' : 'Create Category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
