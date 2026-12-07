import { describe, expect, it } from 'vitest';
import { pageFrontmatterSchema } from './pageFrontmatterSchema';
import { glossaryFileSchema } from './glossarySchema';
import { animationDefinitionSchema } from './animationSchema';
import { topicsFileSchema } from './topicsSchema';

describe('Page frontmatter Zod schema', () => {
  const validTier1Source = {
    id: 'itu-t-x200',
    tier: 1 as const,
    section: 'Section 7',
    url: 'https://www.itu.int/rec/T-REC-X.200',
  };

  const validDraftFrontmatter = {
    title: 'التغليف وفك التغليف (Encapsulation and De-encapsulation)',
    examTopics: ['1.1'],
    examVersions: ['v1.1', 'v2.0'],
    status: 'draft',
    lastVerified: '2026-12-07',
    sources: [
      {
        id: 'itu-t-x200',
        tier: 1,
        section: 'TODO(verify)',
        url: 'TODO(verify)',
      },
    ],
  };

  it('accepts a valid draft page even with TODO(verify) sources', () => {
    expect(() => pageFrontmatterSchema.parse(validDraftFrontmatter)).not.toThrow();
  });

  it('accepts a verified page with a complete Tier 1 source', () => {
    expect(() =>
      pageFrontmatterSchema.parse({
        ...validDraftFrontmatter,
        status: 'verified',
        sources: [validTier1Source],
      })
    ).not.toThrow();
  });

  it('rejects a verified page that only has Tier 2 sources', () => {
    const result = pageFrontmatterSchema.safeParse({
      ...validDraftFrontmatter,
      status: 'verified',
      sources: [
        {
          id: 'cisco-press-ocg',
          tier: 2,
          section: 'Chapter 1',
          url: 'https://www.ciscopress.com',
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('rejects a verified page containing TODO(verify) in any source', () => {
    const result = pageFrontmatterSchema.safeParse({
      ...validDraftFrontmatter,
      status: 'verified',
      sources: [
        validTier1Source,
        {
          id: 'cisco-docs',
          tier: 1,
          section: 'TODO(verify)',
          url: 'https://www.cisco.com',
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('rejects a page missing status, examVersions, or sources', () => {
    expect(
      pageFrontmatterSchema.safeParse({
        title: 'Test',
        examTopics: ['1.1'],
        lastVerified: '2026-12-07',
      }).success
    ).toBe(false);
  });
});

describe('Glossary Zod schema', () => {
  it('accepts valid glossary entries and rejects duplicate IDs', () => {
    const entry = {
      id: 'encapsulation',
      term: 'Encapsulation',
      explanation: 'إضافة ترويسات البروتوكول إلى البيانات عند انتقالها عبر الطبقات.',
      aliases: [],
      examTopics: ['1.1'],
      sources: [
        {
          id: 'itu-t-x200',
          tier: 1,
          section: 'TODO(verify)',
          url: 'TODO(verify)',
        },
      ],
    };

    expect(glossaryFileSchema.safeParse([entry]).success).toBe(true);
    expect(glossaryFileSchema.safeParse([entry, entry]).success).toBe(false);
  });
});

describe('Animation Zod schema', () => {
  it('rejects steps highlighting undeclared actors', () => {
    const result = animationDefinitionSchema.safeParse({
      id: 'demo-anim',
      actors: ['hostA', 'hostB'],
      steps: [
        {
          id: 1,
          caption: 'خطوة تجريبية',
          highlight: ['unknownRouter'],
          pdu: { name: 'Data', headers: [] },
          sources: [
            {
              id: 'itu-t-x200',
              tier: 1,
              section: 'TODO(verify)',
              url: 'TODO(verify)',
            },
          ],
        },
      ],
    });

    expect(result.success).toBe(false);
  });
});

describe('Topics YAML Zod schema', () => {
  it('rejects invalid examCode or empty domains', () => {
    const result = topicsFileSchema.safeParse({
      examCode: '999-999',
      supportedVersions: ['v1.1'],
      sources: [],
      domains: [],
    });

    expect(result.success).toBe(false);
  });
});
