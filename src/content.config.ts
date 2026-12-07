import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const TODO_VERIFY = 'TODO(verify)';
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const astroSourceSchema = z.object({
  id: z.string().min(1),
  tier: z.union([z.literal(1), z.literal(2)]),
  section: z.string().min(1),
  url: z
    .string()
    .min(1)
    .refine(
      (value) => value === TODO_VERIFY || /^https?:\/\/.+/.test(value),
      'Source url must be a valid http(s) URL or TODO(verify)'
    ),
});

const extendedDocsSchema = docsSchema({
  extend: z.object({
    examTopics: z.array(z.string().min(1)),
    examVersions: z.array(z.enum(['v1.1', 'v2.0'])).min(1),
    status: z.enum(['draft', 'reviewed', 'verified']),
    lastVerified: z.union([
      z.string().regex(ISO_DATE_PATTERN, 'lastVerified must be YYYY-MM-DD'),
      z.date(),
    ]),
    sources: z.array(astroSourceSchema).min(1),
  }),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: (context) =>
      extendedDocsSchema(context).superRefine((data, ctx) => {
        if (data.status !== 'verified') {
          return;
        }

        const hasTier1 = data.sources.some((source) => source.tier === 1);
        if (!hasTier1) {
          ctx.addIssue({
            code: 'custom',
            path: ['sources'],
            message: 'A verified page must include at least one Tier 1 source.',
          });
        }

        data.sources.forEach((source, index) => {
          if (
            source.section.includes(TODO_VERIFY) ||
            source.url.includes(TODO_VERIFY)
          ) {
            ctx.addIssue({
              code: 'custom',
              path: ['sources', index],
              message: `Verified page cannot contain TODO(verify) in source "${source.id}".`,
            });
          }
        });
      }),
  }),
};
