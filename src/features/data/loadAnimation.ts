import fs from 'node:fs';
import path from 'node:path';
import {
  animationDefinitionSchema,
  type AnimationDefinition,
} from '../schema/animationSchema';

const ANIMATIONS_DIR = path.resolve(process.cwd(), 'src/data/animations');

export function loadAnimationByFilename(filename: string): AnimationDefinition {
  const filePath = path.join(ANIMATIONS_DIR, filename);
  const rawJson = fs.readFileSync(filePath, 'utf-8');
  const parsedJson: unknown = JSON.parse(rawJson);
  return animationDefinitionSchema.parse(parsedJson);
}
