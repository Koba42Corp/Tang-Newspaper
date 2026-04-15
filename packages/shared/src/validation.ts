import { z } from 'zod';

export const submitArticleSchema = z.object({
  section_id: z.string().min(1),
  title: z.string().min(1).max(200),
  body: z.string().min(10).max(50000),
  byline: z.string().min(1).max(100),
  image_url: z.string().url().optional(),
});

export const createArticleSchema = z.object({
  section_id: z.string().min(1),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).optional(),
  byline: z.string().min(1).max(100),
  body: z.string().min(10).max(50000),
  excerpt: z.string().max(500).optional(),
  image_url: z.string().url().optional(),
  image_caption: z.string().max(200).optional(),
  priority: z.number().int().min(0).max(100).default(0),
  status: z.enum(['draft', 'pending', 'published', 'archived']).default('draft'),
});

export const updateArticleSchema = createArticleSchema.partial();

export const moderateSubmissionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewer_note: z.string().max(500).optional(),
});

export const authChallengeSchema = z.object({
  publicKey: z.string().min(1),
});

export const authVerifySchema = z.object({
  publicKey: z.string().min(1),
  signature: z.string().min(1),
  nonce: z.string().min(1),
});

export type SubmitArticleInput = z.infer<typeof submitArticleSchema>;
export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type ModerateSubmissionInput = z.infer<typeof moderateSubmissionSchema>;
