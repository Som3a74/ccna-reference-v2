import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { glossaryFileSchema, type GlossaryEntry } from '../schema/glossarySchema';

const GLOSSARY_FILE_PATH = path.resolve(process.cwd(), 'src/data/glossary.yaml');

let cachedEntries: GlossaryEntry[] | null = null;

export function loadGlossaryEntries(): GlossaryEntry[] {
  if (cachedEntries) {
    return cachedEntries;
  }

  const rawYaml = fs.readFileSync(GLOSSARY_FILE_PATH, 'utf-8');
  const parsedYaml: unknown = parseYaml(rawYaml);
  cachedEntries = glossaryFileSchema.parse(parsedYaml);
  return cachedEntries;
}

export function getGlossaryEntryById(termId: string): GlossaryEntry {
  const entries = loadGlossaryEntries();
  const matchedEntry = entries.find((entry) => entry.id === termId);

  if (!matchedEntry) {
    throw new Error(
      `[Glossary] Unknown term id "${termId}". Add it to src/data/glossary.yaml before using <Term id="${termId}" />.`
    );
  }

  return matchedEntry;
}
