import { z } from 'zod';
import { ALLOWED_BUSINESS_TYPES } from '../ai/schemas/business.schema';

export const confirmBusinessReviewSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Application ID is required'),
  }),
  body: z.object({
    kind_of_business: z.enum(ALLOWED_BUSINESS_TYPES, {
      required_error: 'kind_of_business is required',
    }),
    food_categories: z
      .array(z.string().trim().min(1, 'Food category cannot be empty'))
      .min(1, 'At least one food category is required'),
    business_description: z.string().trim().optional(),
    annual_turnover_estimated: z.number().optional(),
  }),
});

export const applicationIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Application ID is required'),
  }),
});

export type ConfirmBusinessReviewInput = z.infer<typeof confirmBusinessReviewSchema>['body'];