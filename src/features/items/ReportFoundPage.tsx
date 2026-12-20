import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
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
  foundItemSchema,
  getTodayIsoDate,
  type FoundItemFormValues,
} from '@/features/items/schemas/itemFormSchemas';
import { useToast } from '@/hooks/useToast';
import { categoryService } from '@/services';
import { ApiError } from '@/types';

export function ReportFoundPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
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
  } = useForm<FoundItemFormValues>({
    resolver: zodResolver(foundItemSchema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      location: '',
      dateOccurred: getTodayIsoDate(),
      verificationPrompt: '',
    },
  });

  const handleFilesChange = (nextFiles: File[]) => {
    setFiles(nextFiles);
    if (nextFiles.length > 0) {
      setPhotoError(null);
    }
  };

  const onSubmit = async (values: FoundItemFormValues) => {
    setFormError(null);
    if (files.length === 0) {
      setPhotoError('Please upload at least 1 photo of the found item.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        payload: {
          type: 'FOUND',
          ...values,
        },
        files,
      });

      showToast({
        title: 'Found item reported',
        message: 'Thank you! Your post is now awaiting Admin verification.',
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
              key === 'dateOccurred' ||
              key === 'verificationPrompt'
            ) {
              setError(key, { message });
            }
          }
        }
        setFormError(error.message);
      } else {
        setFormError('Could not submit your found item report. Please try again.');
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
          Report a Found Item
        </h2>
        <p className="text-sm text-slate-600">
          Upload a clear photo and include a verification prompt to protect against false claims.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm text-emerald-900">
        <ShieldCheck
          className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600"
          aria-hidden="true"
        />
        <p>
          <strong>Verification Required:</strong> At least 1 photo and an ownership
          verification question are required. Admins review every post before it goes live.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Found Item Details</CardTitle>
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
              mode="FOUND"
              categories={categoriesQuery.data ?? []}
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
            />

            <FileDropzone
              label="Item Photo(s)"
              required
              hint="Upload 1 to 3 clear photos. JPG, PNG, or WebP (max 5 MB each)."
              files={files}
              onChange={handleFilesChange}
              maxFiles={3}
              error={photoError ?? undefined}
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
                Submit Found Item Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
