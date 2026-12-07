import { z } from 'zod';
import {
  examVersionSchema,
  hasTierOneSource,
  hasTodoVerifyMarker,
  pageStatusSchema,
  sourceSchema,
  type SourceCitation,
  type PageStatus,
} from './sourceSchema';

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const pageFrontmatterFields = {
  examTopics: z.array(z.string().min(1)),
  examVersions: z.array(examVersionSchema).min(1, 'At least one examVersion is required'),
  status: pageStatusSchema,
  lastVerified: z.union([
    z.string().regex(isoDatePattern, 'lastVerified must be YYYY-MM-DD'),
    z.date(),
  ]),
  sources: z.array(sourceSchema).min(1, 'At least one source citation is required'),
};

export interface VerifiedFrontmatterCandidate {
  status: PageStatus;
  sources: readonly SourceCitation[];
}

export function validateVerifiedPageRules(
  data: VerifiedFrontmatterCandidate,
  ctx: z.RefinementCtx
): void {
  if (data.status !== 'verified') {
    return;
  }

  if (!hasTierOneSource(data.sources)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['sources'],
      message: 'A verified page must include at least one Tier 1 source.',
    });
  }

  data.sources.forEach((source, index) => {
    if (hasTodoVerifyMarker(source)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sources', index],
        message: `Verified page cannot contain TODO(verify) in source "${source.id}".`,
      });
    }
  });
}

export const pageFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    ...pageFrontmatterFields,
  })
  .superRefine(validateVerifiedPageRules);

export type PageFrontmatter = z.infer<typeof pageFrontmatterSchema>;
