import { z } from 'zod';

export const TODO_VERIFY_MARKER = 'TODO(verify)';

export const examVersionSchema = z.enum(['v1.1', 'v2.0']);
export type ExamVersion = z.infer<typeof examVersionSchema>;

export const pageStatusSchema = z.enum(['draft', 'reviewed', 'verified']);
export type PageStatus = z.infer<typeof pageStatusSchema>;

export const sourceSchema = z.object({
  id: z.string().min(1, 'Source id is required'),
  tier: z.union([z.literal(1), z.literal(2)]),
  section: z.string().min(1, 'Source section is required'),
  url: z
    .string()
    .min(1, 'Source url is required')
    .refine(
      (value) => value === TODO_VERIFY_MARKER || /^https?:\/\/.+/.test(value),
      'Source url must be a valid http(s) URL or TODO(verify)'
    ),
});

export type SourceCitation = z.infer<typeof sourceSchema>;

export function hasTodoVerifyMarker(source: SourceCitation): boolean {
  return (
    source.section.includes(TODO_VERIFY_MARKER) ||
    source.url.includes(TODO_VERIFY_MARKER)
  );
}

export function hasTierOneSource(sources: readonly SourceCitation[]): boolean {
  return sources.some((source) => source.tier === 1);
}
