import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { topicsFileSchema, type TopicsConfig } from '../schema/topicsSchema';

const TOPICS_FILE_PATH = path.resolve(process.cwd(), 'src/data/topics.yaml');

let cachedTopics: TopicsConfig | null = null;

export function loadTopicsConfig(): TopicsConfig {
  if (cachedTopics) {
    return cachedTopics;
  }

  const rawYaml = fs.readFileSync(TOPICS_FILE_PATH, 'utf-8');
  const parsedYaml: unknown = parseYaml(rawYaml);
  cachedTopics = topicsFileSchema.parse(parsedYaml);
  return cachedTopics;
}

export interface StarlightSidebarItem {
  label: string;
  link?: string;
  slug?: string;
  badge?: {
    text: string;
    variant?: 'note' | 'tip' | 'caution' | 'danger' | 'success' | 'default';
  };
  items?: StarlightSidebarItem[];
  collapsed?: boolean;
}

export function buildSidebarFromTopics(): StarlightSidebarItem[] {
  const topicsConfig = loadTopicsConfig();

  const domainGroups: StarlightSidebarItem[] = topicsConfig.domains.map((domain) => ({
    label: `${domain.id} ${domain.titleAr} (${domain.weightPercent}%)`,
    collapsed: true,
    items: domain.topics.map((topic) =>
      topic.slug
        ? {
            label: `${topic.id} ${topic.titleAr}`,
            slug: topic.slug,
          }
        : {
            label: `${topic.id} ${topic.titleAr}`,
            link: `/roadmap/#topic-${topic.id.replace(/\./g, '-')}`,
            badge: {
              text: 'قريباً',
              variant: 'note' as const,
            },
          }
    ),
  }));

  return [
    {
      label: 'البداية والمراجع',
      items: [
        { label: 'الصفحة الرئيسية', slug: '' },
        { label: 'نموذج OSI و TCP/IP والتغليف', slug: 'fundamentals/osi-and-tcp-ip' },
        { label: 'خارطة مواضيع الاختبار (200-301)', slug: 'roadmap' },
        { label: 'مسرد المصطلحات (Glossary)', slug: 'glossary' },
        { label: 'عرض تجريبي: مشغّل الحزم', slug: 'demo/packet-player' },
      ],
    },
    ...domainGroups,
    {
      label: 'المختبرات وأوامر CLI (Phase 4)',
      items: [
        { label: 'ملخص أوامر Cisco IOS XE', slug: 'labs/cli-cheat-sheet' },
        { label: 'مختبر تطبيقي: VLAN + OSPF + PAT + ACL', slug: 'labs/campus-switching-routing-lab' },
      ],
    },
  ];
}
