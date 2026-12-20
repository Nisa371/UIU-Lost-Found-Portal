import { z } from 'zod';

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const UIU_CAMPUS_LOCATIONS: readonly string[] = [
  'UIU Main Campus - Library Floor 2',
  'UIU Main Campus - Library Floor 3',
  'Main Building - Room 523',
  'Main Building - Lab 412',
  'Annex Building - Ground Floor',
  'UIU Cafeteria Courtyard',
  'UIU Auditorium Lobby',
  'UIU Shuttle Bus Bay',
  'Main Gate Walkway',
] as const;

export const lostItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Item title is required.')
    .max(100, 'Item title must be 100 characters or fewer.'),
  categoryId: z.string().trim().min(1, 'Please select a category.'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(1000, 'Description must be 1000 characters or fewer.'),
  location: z
    .string()
    .trim()
    .min(1, 'Campus location is required.')
    .max(120, 'Location must be 120 characters or fewer.'),
  dateOccurred: z
    .string()
    .min(1, 'Please select a date.')
    .refine((value) => value <= getTodayIsoDate(), {
      message: 'Date cannot be in the future.',
    }),
});

export const foundItemSchema = lostItemSchema.extend({
  verificationPrompt: z
    .string()
    .trim()
    .min(1, 'Verification question is required.')
    .max(250, 'Verification question must be 250 characters or fewer.'),
});

export type LostItemFormValues = z.infer<typeof lostItemSchema>;
export type FoundItemFormValues = z.infer<typeof foundItemSchema>;
