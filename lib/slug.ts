/**
 * Slug Generator Service
 * Generates unique slugs by checking existing records in the database
 */

import { db } from './db';

export interface SlugGeneratorOptions {
  table: 'destination' | 'package' | 'article' | 'destinationCategory' | 'packageCategory' | 'articleCategory';
  excludeId?: string; // Exclude current record ID when updating
}

/**
 * Convert a string to a slug-friendly format
 */
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start of text
    .replace(/-+$/, '');            // Trim - from end of text
}

/**
 * Generate a unique slug based on title
 * If slug exists, append a number until unique
 */
export async function generateSlug(title: string, options: SlugGeneratorOptions): Promise<string> {
  const baseSlug = slugify(title);
  let slug = baseSlug;
  let counter = 1;

  while (await slugExists(slug, options)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * Check if a slug already exists in the database
 */
async function slugExists(slug: string, options: SlugGeneratorOptions): Promise<boolean> {
  const { table, excludeId } = options;

  switch (table) {
    case 'destination': {
      const existing = await db.destination.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    case 'package': {
      const existing = await db.package.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    case 'article': {
      const existing = await db.article.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    case 'destinationCategory': {
      const existing = await db.destinationCategory.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    case 'packageCategory': {
      const existing = await db.packageCategory.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    case 'articleCategory': {
      const existing = await db.articleCategory.findFirst({
        where: {
          slug,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      return !!existing;
    }

    default:
      return false;
  }
}

/**
 * Batch generate slugs for multiple titles
 */
export async function generateSlugs(
  titles: string[],
  options: SlugGeneratorOptions
): Promise<Map<string, string>> {
  const slugMap = new Map<string, string>();

  for (const title of titles) {
    const slug = await generateSlug(title, options);
    slugMap.set(title, slug);
  }

  return slugMap;
}
