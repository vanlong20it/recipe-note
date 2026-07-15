import { z } from 'zod';

export const createCollectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a collection name.')
    .max(80, 'Use 80 characters or fewer.'),
});

export type CreateCollectionValues = z.infer<typeof createCollectionSchema>;
