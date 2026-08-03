/**
 * Recommendations Seeder
 *
 * This script seeds recommendations between:
 * - Packages → Other packages
 * - Destinations → PackageCategories
 * - Articles → Packages
 * - Articles → Destinations
 *
 * Usage: bun run seeder/seed-recommendations.ts
 */

import { db } from '../lib/db';

// ============================================
// HELPER FUNCTIONS
// ============================================

function logSection(title: string) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  ${title}`);
  console.log(`${'='.repeat(60)}`);
}

function logSuccess(message: string) {
  console.log(`  ✅ ${message}`);
}

function logError(message: string) {
  console.log(`  ❌ ${message}`);
}

// ============================================
// RECOMMENDATIONS DATA
// ============================================

// Package → Package recommendations (by slug)
const packageToPackageRecommendations = [
  { sourceSlug: 'opentrip-kawah-ijen-only', targetSlug: 'opentrip-kawah-ijen-baluran' },
  { sourceSlug: 'opentrip-kawah-ijen-baluran', targetSlug: 'opentrip-kawah-ijen-only' },
  { sourceSlug: 'opentrip-kawah-ijen-baluran', targetSlug: 'opentrip-green-island-spott-wediireng' },
  { sourceSlug: 'opentrip-green-island-spott-wediireng', targetSlug: 'opentrip-kawah-ijen-baluran' },
  { sourceSlug: 'opentrip-green-island-spott-wediireng', targetSlug: 'opentrip-menjangan-tabuhan' },
  { sourceSlug: 'opentrip-menjangan-tabuhan', targetSlug: 'opentrip-kawah-ijen-baluran' },
];

// Destination → PackageCategory recommendations
const destinationToPackageCategoryRecommendations = [
  { sourceSlug: 'kawah-ijen', targetName: 'Open Trip' },
  { sourceSlug: 'kawah-ijen', targetName: 'One Day Trip' },
  { sourceSlug: 'taman-nasional-baluran', targetName: 'Open Trip' },
  { sourceSlug: 'taman-nasional-baluran', targetName: 'Private Trip' },
  { sourceSlug: 'pantai-pulau-merah', targetName: 'One Day Trip' },
  { sourceSlug: 'pantai-plengkung', targetName: 'One Day Trip' },
];

// Article → Package recommendations (by slug)
const articleToPackageRecommendations = [
  { sourceSlug: 'panduan-lengkap-menjelajahi-kawah-ijen', targetSlug: 'opentrip-kawah-ijen-only' },
  { sourceSlug: 'panduan-lengkap-menjelajahi-kawah-ijen', targetSlug: 'opentrip-kawah-ijen-baluran' },
];

// Article → Destination recommendations (by slug)
const articleToDestinationRecommendations = [
  { sourceSlug: 'panduan-lengkap-menjelajahi-kawah-ijen', targetSlug: 'kawah-ijen' },
];

// ============================================
// SEED FUNCTIONS
// ============================================

async function seedRecommendations() {
  logSection('Seeding Recommendations');

  // Fetch all entities by slug to get their IDs
  const packages = await db.package.findMany({ select: { id: true, slug: true, title: true } });
  const destinations = await db.destination.findMany({ select: { id: true, slug: true, title: true } });
  const articles = await db.article.findMany({ select: { id: true, slug: true, title: true } });
  const packageCategories = await db.packageCategory.findMany({ select: { id: true, name: true } });

  const packageMap = new Map(packages.map((p) => [p.slug, p.id]));
  const destinationMap = new Map(destinations.map((d) => [d.slug, d.id]));
  const articleMap = new Map(articles.map((a) => [a.slug, a.id]));
  const packageCategoryMap = new Map(packageCategories.map((c) => [c.name, c.id]));

  const existingCount = await db.recommendation.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing recommendations`);
    return { success: existingCount, failed: 0 };
  }

  const recommendations: Array<{
    sourceType: string;
    sourceId: string;
    targetType: string;
    targetId: string;
    position?: number;
  }> = [];

  let position = 0;

  // Package → Package
  for (const rec of packageToPackageRecommendations) {
    const sourceId = packageMap.get(rec.sourceSlug);
    const targetId = packageMap.get(rec.targetSlug);
    if (sourceId && targetId) {
      recommendations.push({
        sourceType: 'Package',
        sourceId,
        targetType: 'Package',
        targetId,
        position: position++,
      });
    }
  }

  // Destination → PackageCategory
  for (const rec of destinationToPackageCategoryRecommendations) {
    const sourceId = destinationMap.get(rec.sourceSlug);
    const targetId = packageCategoryMap.get(rec.targetName);
    if (sourceId && targetId) {
      recommendations.push({
        sourceType: 'Destination',
        sourceId,
        targetType: 'PackageCategory',
        targetId,
        position: position++,
      });
    }
  }

  // Article → Package
  for (const rec of articleToPackageRecommendations) {
    const sourceId = articleMap.get(rec.sourceSlug);
    const targetId = packageMap.get(rec.targetSlug);
    if (sourceId && targetId) {
      recommendations.push({
        sourceType: 'Article',
        sourceId,
        targetType: 'Package',
        targetId,
        position: position++,
      });
    }
  }

  // Article → Destination
  for (const rec of articleToDestinationRecommendations) {
    const sourceId = articleMap.get(rec.sourceSlug);
    const targetId = destinationMap.get(rec.targetSlug);
    if (sourceId && targetId) {
      recommendations.push({
        sourceType: 'Article',
        sourceId,
        targetType: 'Destination',
        targetId,
        position: position++,
      });
    }
  }

  // Create all recommendations
  const results = await Promise.allSettled(
    recommendations.map((rec) =>
      db.recommendation.create({
        data: rec,
      })
    )
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      const rec = recommendations[index];
      logSuccess(`${rec.sourceType} → ${rec.targetType}`);
    } else {
      failed++;
      logError(`Failed: ${(result as any).reason?.message || 'Unknown error'}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

// ============================================
// MAIN FUNCTION
// ============================================

async function main() {
  console.log('\n🔗 Starting Recommendations Seeding...\n');

  try {
    const result = await seedRecommendations();

    console.log('\n✨ Recommendations seeding completed!');
    console.log(`\n📊 Summary: ${result.success} recommendations created\n`);
  } catch (error) {
    console.error('\n❌ Fatal error during seeding:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
