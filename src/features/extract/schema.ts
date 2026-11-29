import { z } from 'zod';
import { MAX_TRANSCRIPT_CHARS } from '../../lib/constants.js';

export const ExtractedRecordSchema = z.object({
  visit_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  household_name: z.string().trim().min(1).nullable(),
  person_type: z.enum(['newborn', 'child', 'pregnant_woman', 'other']).nullable(),
  person_name: z.string().trim().min(1).nullable(),
  dob_or_delivery_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  age_days: z.number().nonnegative().nullable(),
  age_months: z.number().nonnegative().nullable(),
  weight_kg: z.number().nonnegative().nullable(),
  delivery_type: z.enum(['institutional', 'home']).nullable(),
  visit_type: z.enum(['HBNC', 'HBYC', 'ANC', 'immunisation', 'other']).nullable(),
  notes: z.string().trim().min(1).nullable(),
  missing_fields: z.array(z.string()),
});

export type ExtractedRecord = z.infer<typeof ExtractedRecordSchema>;

export const ExtractRequestSchema = z.object({
  transcript: z.string().trim().min(1).max(MAX_TRANSCRIPT_CHARS),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lang: z.enum(['hi', 'en']),
  targetField: z
    .enum(['visit_date', 'household_name', 'person_type', 'person_name', 'age', 'weight'])
    .optional(),
});

export type ExtractRequest = z.infer<typeof ExtractRequestSchema>;
