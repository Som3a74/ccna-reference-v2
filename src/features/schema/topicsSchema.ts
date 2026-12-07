import { z } from 'zod';
import { examVersionSchema, sourceSchema } from './sourceSchema';

export const topicItemSchema = z.object({
  id: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  slug: z.string().min(1).optional(),
  examVersions: z.array(examVersionSchema).min(1),
  v2Mapping: z.string().min(1).optional(),
});

export const examDomainSchema = z.object({
  id: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  weightPercent: z.number().int().min(1).max(100),
  examVersions: z.array(examVersionSchema).min(1),
  topics: z.array(topicItemSchema).min(1),
});

export const topicsFileSchema = z.object({
  examCode: z.literal('200-301'),
  supportedVersions: z.array(examVersionSchema).min(1),
  sources: z.array(sourceSchema).min(1),
  domains: z.array(examDomainSchema).min(1),
  v2DomainsOverview: z
    .array(
      z.object({
        id: z.string().min(1),
        titleEn: z.string().min(1),
        titleAr: z.string().min(1),
        weightPercent: z.number().int().min(1).max(100),
        subtopicsStatus: z.string().min(1),
      })
    )
    .optional(),
});

export type TopicItem = z.infer<typeof topicItemSchema>;
export type ExamDomain = z.infer<typeof examDomainSchema>;
export type TopicsConfig = z.infer<typeof topicsFileSchema>;
