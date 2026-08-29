import { z } from 'zod';

export const completeHygieneSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Application ID is required'),
  }),
  body: z.object({
    completedItemIds: z
      .array(z.string().trim().min(1, 'Item ID cannot be empty'))
      .min(1, 'At least one checklist item must be provided'),
  }),
});

export const uploadDocumentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Application ID is required'),
  }),
  body: z.object({
    documentTitle: z.string().trim().min(1).default('Synthetic Stall Photo / Premise Mock'),
    fileData: z.string().min(10, 'File data cannot be empty'),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], {
      errorMap: () => ({
        message: 'Invalid file type. Supported formats: image/jpeg, image/png, image/webp, application/pdf',
      }),
    }),
    fileSizeBytes: z
      .number()
      .max(5 * 1024 * 1024, 'File size exceeds maximum allowed limit of 5MB')
      .optional(),
    isSynthetic: z.boolean().default(true),
  }),
});

export type CompleteHygieneInput = z.infer<typeof completeHygieneSchema>['body'];
export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>['body'];