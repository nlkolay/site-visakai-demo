import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sectionSchema = z.object({
  id: z.string(),
  heading: z.string(),
  lead: z.string().optional(),
  surface: z.enum(['canvas', 'surface', 'ink']).default('canvas'),
  layout: z.enum(['prose', 'split', 'grid2', 'table', 'cases', 'faq', 'legal', 'contact', 'quote']).default('prose'),
  paragraphs: z.array(z.string()).optional(),
  bullets: z.array(z.string()).optional(),
  items: z.array(z.object({
    tag: z.string().optional(),
    title: z.string(),
    body: z.string(),
    href: z.string().optional(),
    linkLabel: z.string().optional(),
    meta: z.string().optional()
  })).optional(),
  table: z.object({
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string()))
  }).optional(),
  diagram: z.enum(['soc-pipeline', 'pqc-hybrid', 'uav-loop', 'dc-tiers', 'national-soc']).optional(),
  diagramCaption: z.string().optional(),
  gallery: z.array(z.object({
    src: z.string(),
    alt: z.string(),
    caption: z.string(),
    width: z.number().optional(),
    height: z.number().optional()
  })).optional(),
  assetNote: z.string().optional()
});

const pages = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/pages',
    generateId: ({ entry }) => entry.replace(/\.json$/, '')
  }),
  schema: z.object({
    locale: z.enum(['en', 'vi']),
    slug: z.string(),
    title: z.string().min(10).max(65),
    description: z.string().min(50).max(160),
    h1: z.string(),
    lead: z.string(),
    breadcrumbLabel: z.string(),
    parentSlug: z.string().optional(),
    parentLabel: z.string().optional(),
    schemaType: z.enum(['WebPage', 'Service', 'TechArticle', 'AboutPage', 'ContactPage']).default('WebPage'),
    author: z.string().default('VISAKAI Engineering Team'),
    lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    ctaPrimary: z.object({ label: z.string(), href: z.string() }).optional(),
    ctaSecondary: z.object({ label: z.string(), href: z.string() }).optional(),
    kpis: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    kpiSource: z.string().optional(),
    sections: z.array(sectionSchema)
  })
});

export const collections = { pages };
