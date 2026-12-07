import { z } from 'zod';
import { sourceSchema } from './sourceSchema';

export const pduSchema = z.object({
  name: z.string().min(1, 'PDU name is required'),
  headers: z.array(z.string().min(1)),
});

export const stepOperationSchema = z.enum([
  'encapsulate',
  'transmit',
  'switch',
  'route',
  'decapsulate',
  'deliver',
]);

export type StepOperation = z.infer<typeof stepOperationSchema>;

export const animationStepSchema = z.object({
  id: z.number().int().positive(),
  caption: z.string().min(1, 'Arabic step caption is required'),
  highlight: z.array(z.string().min(1)),
  activeActor: z.string().min(1).optional(),
  activeLayer: z.number().int().min(1).max(7).optional(),
  actionTag: z.string().min(1).optional(),
  operation: stepOperationSchema.optional(),
  pdu: pduSchema,
  sources: z.array(sourceSchema).min(1, 'Each animation step must cite at least one source'),
});

export const animationDefinitionSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/, 'Animation id must be lowercase kebab-case'),
    title: z.string().min(1).optional(),
    actors: z.array(z.string().min(1)).min(2, 'At least two actors are required'),
    actorLayers: z.record(z.string(), z.array(z.number().int().min(1).max(7))).optional(),
    steps: z.array(animationStepSchema).min(1, 'At least one animation step is required'),
  })
  .superRefine((animation, ctx) => {
    const actorSet = new Set(animation.actors);
    animation.steps.forEach((step, stepIndex) => {
      step.highlight.forEach((actorId, highlightIndex) => {
        if (!actorSet.has(actorId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['steps', stepIndex, 'highlight', highlightIndex],
            message: `Highlighted actor "${actorId}" is not declared in actors[].`,
          });
        }
      });

      if (step.activeActor && !actorSet.has(step.activeActor)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['steps', stepIndex, 'activeActor'],
          message: `activeActor "${step.activeActor}" is not declared in actors[].`,
        });
      }
    });
  });

export type AnimationPdu = z.infer<typeof pduSchema>;
export type AnimationStep = z.infer<typeof animationStepSchema>;
export type AnimationDefinition = z.infer<typeof animationDefinitionSchema>;
