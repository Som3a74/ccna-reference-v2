import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadTopicsConfig } from './loadTopics';
import { loadGlossaryEntries } from './loadGlossary';
import { loadAnimationByFilename } from './loadAnimation';

describe('Project data files integrity', () => {
  it('validates src/data/topics.yaml against topicsFileSchema', () => {
    const config = loadTopicsConfig();
    expect(config.examCode).toBe('200-301');
    expect(config.domains.length).toBe(6);
    const totalWeight = config.domains.reduce((sum, d) => sum + d.weightPercent, 0);
    expect(totalWeight).toBe(100);
    const allTopics = config.domains.flatMap((d) => d.topics);
    expect(allTopics.length).toBe(53);
    expect(allTopics.every((t) => Boolean(t.slug))).toBe(true);
    const uniqueSlugs = new Set(allTopics.map((t) => t.slug));
    expect(uniqueSlugs.size).toBe(53);
    for (const topic of allTopics) {
      const mdxPath = path.resolve(process.cwd(), 'src/content/docs', `${topic.slug}.mdx`);
      expect(fs.existsSync(mdxPath), `Missing page for topic ${topic.id}: ${mdxPath}`).toBe(true);
    }
  });

  it('validates src/data/glossary.yaml against glossaryFileSchema', () => {
    const entries = loadGlossaryEntries();
    expect(entries.length).toBeGreaterThanOrEqual(5);
  });

  it('validates all animation JSON files in src/data/animations/', () => {
    const dir = path.resolve(process.cwd(), 'src/data/animations');
    const jsonFiles = fs.readdirSync(dir).filter((file) => file.endsWith('.json'));
    expect(jsonFiles.length).toBeGreaterThanOrEqual(1);

    for (const file of jsonFiles) {
      const animation = loadAnimationByFilename(file);
      expect(animation.steps.length).toBeGreaterThanOrEqual(1);
    }
  });
});
