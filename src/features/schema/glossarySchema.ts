import { z } from 'zod';
import { sourceSchema } from './sourceSchema';

export const glossaryEntrySchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'Glossary id must be lowercase kebab-case'),
  term: z.string().min(1, 'English technical term is required'),
  explanation: z.string().min(1, 'Arabic explanation is required'),
  fullName: z.string().min(1).optional(),
  aliases: z.array(z.string().min(1)).default([]),
  examTopics: z.array(z.string().min(1)).default([]),
  sources: z.array(sourceSchema).min(1, 'Each glossary entry must cite at least one source'),
});

export const glossaryFileSchema = z
  .array(glossaryEntrySchema)
  .min(1)
  .superRefine((entries, ctx) => {
    const seenIds = new Set<string>();
    entries.forEach((entry, index) => {
      if (seenIds.has(entry.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate glossary id "${entry.id}".`,
        });
      }
      seenIds.add(entry.id);
    });
  });

export type GlossaryEntry = z.infer<typeof glossaryEntrySchema>;
