import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/feedback';
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui';
import { CategoryFormModal } from '@/features/admin/components/CategoryFormModal';
import {
  useAdminCategories,
  useDeleteCategory,
  useUpdateCategory,
} from '@/features/admin/hooks/useAdmin';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Category } from '@/types';

export function CategoryManagementPage() {
  const { showToast } = useToast();
  const categoriesQuery = useAdminCategories();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const openCreate = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setFormOpen(true);
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await updateMutation.mutateAsync({
        id: category.id,
        input: { isActive: !category.isActive },
      });
      showToast({
        title: category.isActive ? 'Category deactivated' : 'Category activated',
        message: `"${category.name}" is now ${category.isActive ? 'inactive' : 'active'}.`,
        variant: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Update failed',
        message:
          error instanceof ApiError
            ? error.message
            : 'Could not update category status.',
        variant: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showToast({
        title: 'Category deleted',
        message: `"${deleteTarget.name}" has been removed.`,
        variant: 'success',
      });
      setDeleteTarget(null);
    } catch (error) {
      showToast({
        title: 'Cannot delete category',
        message:
          error instanceof ApiError
            ? error.message
            : 'Could not delete this category.',
        variant: 'error',
      });
      setDeleteTarget(null);
    }
  };

  const categories = categoriesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
            Category Management
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Organize item categories used in Lost &amp; Found reporting and filters.
          </p>
        </div>
        <Button
          size="sm"
          onClick={openCreate}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          New Category
        </Button>
      </div>

      {categoriesQuery.isLoading && <LoadingSkeleton variant="table" count={5} />}

      {categoriesQuery.isError && (
        <ErrorState
          message="Could not load categories."
          onRetry={() => void categoriesQuery.refetch()}
        />
      )}

      {!categoriesQuery.isLoading &&
        !categoriesQuery.isError &&
        categories.length === 0 && (
          <EmptyState
            title="No categories configured"
            description="Create your first category to enable item reporting."
            actionLabel="New Category"
            onAction={openCreate}
          />
        )}

      {!categoriesQuery.isLoading &&
        !categoriesQuery.isError &&
        categories.length > 0 && (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Slug</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
                <TableHeaderCell className="text-right">Items</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-semibold text-uiu-navy whitespace-nowrap">
                    {category.name}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-500">
                    {category.slug}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-xs text-slate-600">
                    {category.description ?? '—'}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {category.itemCount ?? 0}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={category.isActive ? 'emerald' : 'neutral'}
                      size="sm"
                    >
                      {category.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Toggle ${category.name} active status`}
                        onClick={() => void handleToggleActive(category)}
                      >
                        {category.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => openEdit(category)}
                        leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="sm"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => setDeleteTarget(category)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

      <CategoryFormModal
        open={formOpen}
        category={editingCategory}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete category?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Categories currently assigned to items cannot be deleted and should be deactivated instead.`
            : ''
        }
        confirmLabel="Delete Category"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
