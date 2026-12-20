import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, Info } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FileDropzone,
} from '@/components/ui';
import { ItemFormFields } from '@/features/items/components/ItemFormFields';
import { useCreateItemWithUploads } from '@/features/items/hooks/useItemMutations';
import {
  getTodayIsoDate,
  lostItemSchema,
  type LostItemFormValues,
} from '@/features/items/schemas/itemFormSchemas';
import { useToast } from '@/hooks/useToast';
import { categoryService } from '@/services';
import { ApiError } from '@/types';

export function ReportLostPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoryService.getCategories(),
  });

  const createMutation = useCreateItemWithUploads();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<LostItemFormValues>({
    resolver: zodResolver(lostItemSchema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      location: '',
      dateOccurred: getTodayIsoDate(),
    },
  });

  const onSubmit = async (values: LostItemFormValues) => {
    setFormError(null);
    try {
      await createMutation.mutateAsync({
        payload: {
          type: 'LOST',
          ...values,
        },
        files,
      });

      showToast({
        title: 'Lost item reported',
        message: 'Your posting has been submitted and is pending Admin approval.',
        variant: 'success',
      });
      navigate('/portal/my-posts');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) {
          for (const [key, message] of Object.entries(error.fieldErrors)) {
            if (
              key === 'title' ||
              key === 'categoryId' ||
              key === 'description' ||
              key === 'location' ||
              key === 'dateOccurred'
            ) {
              setError(key, { message });
            }
          }
        }
        setFormError(error.message);
      } else {
        setFormError('Could not submit your lost item report. Please try again.');
      }
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/portal"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-uiu-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Dashboard
      </Link>

      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Report a Lost Item
        </h2>
        <p className="text-sm text-slate-600">
          Share details of what you lost so finders on campus can reach out.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-amber-900">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
        <p>
          All new postings start in <strong>Pending Approval</strong> status until
          reviewed by a UIU administrator.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lost Item Details</CardTitle>
          <CardDescription>
            Fields marked with * are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <ItemFormFields
              mode="LOST"
              categories={categoriesQuery.data ?? []}
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
            />

            <FileDropzone
              label="Reference Photo (Optional)"
              hint="Upload up to 3 photos if you have one. JPG, PNG, or WebP (max 5 MB each)."
              files={files}
              onChange={setFiles}
              maxFiles={3}
              disabled={createMutation.isPending}
            />

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-slate-100 pt-5">
              <Link to="/portal">
                <Button variant="outline" disabled={createMutation.isPending}>
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                isLoading={createMutation.isPending}
              >
                Submit Lost Item Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
