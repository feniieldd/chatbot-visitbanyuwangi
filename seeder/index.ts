/**
 * Database Seeder
 *
 * Usage: bun run db:seed
 */

import { db } from '../lib/db';
import { generateSlug } from '../lib/slug';
import {
  destinationCategories,
  packageCategories,
  articleCategories,
  galleryCategories,
  destinations,
  packages,
  articles,
  galleryItems,
  activityLogs,
} from './data';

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
// SEED FUNCTIONS
// ============================================

async function seedDestinationCategories() {
  logSection('Seeding Destination Categories');

  const results = await Promise.allSettled(
    destinationCategories.map(async (category) => {
      const slug = await generateSlug(category.name, { table: 'destinationCategory' });
      return db.destinationCategory.upsert({
        where: { name: category.name },
        update: {},
        create: { ...category, slug },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${destinationCategories[index].name}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${destinationCategories[index].name}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedPackageCategories() {
  logSection('Seeding Package Categories');

  const results = await Promise.allSettled(
    packageCategories.map(async (category) => {
      const slug = await generateSlug(category.name, { table: 'packageCategory' });
      return db.packageCategory.upsert({
        where: { name: category.name },
        update: {},
        create: { ...category, slug },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${packageCategories[index].name}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${packageCategories[index].name}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedArticleCategories() {
  logSection('Seeding Article Categories');

  const results = await Promise.allSettled(
    articleCategories.map(async (category) => {
      const slug = await generateSlug(category.name, { table: 'articleCategory' });
      return db.articleCategory.upsert({
        where: { name: category.name },
        update: {},
        create: { ...category, slug },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${articleCategories[index].name}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${articleCategories[index].name}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedGalleryCategories() {
  logSection('Seeding Gallery Categories');

  const results = await Promise.allSettled(
    galleryCategories.map(async (category) => {
      return db.galleryCategory.upsert({
        where: { name: category.name },
        update: {},
        create: category,
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${galleryCategories[index].name}`);
    } else {
      failed++;
      logError(`${galleryCategories[index].name}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedDestinations() {
  logSection('Seeding Destinations');

  const categories = await db.destinationCategory.findMany();
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const existingCount = await db.destination.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing destinations`);
    console.log(`  ℹ️  Delete existing destinations first if you want to reseed`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    destinations.map(async (destination) => {
      const categoryId = categoryMap.get(destination.categoryName);
      if (!categoryId) {
        throw new Error(`Category not found: ${destination.categoryName}`);
      }

      const slug = await generateSlug(destination.title, { table: 'destination' });

      return db.destination.create({
        data: {
          title: destination.title,
          description: destination.description,
          categoryId,
          location: destination.location,
          imageUrl: destination.imageUrl,
          content: destination.content,
          published: destination.published,
          slug,
        },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${destinations[index].title}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${destinations[index].title}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedPackages() {
  logSection('Seeding Packages');

  const categories = await db.packageCategory.findMany();
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const existingCount = await db.package.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing packages`);
    console.log(`  ℹ️  Delete existing packages first if you want to reseed`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    packages.map(async (pkg) => {
      const categoryId = categoryMap.get(pkg.categoryName);
      if (!categoryId) {
        throw new Error(`Category not found: ${pkg.categoryName}`);
      }

      const slug = await generateSlug(pkg.title, { table: 'package' });

      return db.package.create({
        data: {
          title: pkg.title,
          description: pkg.description,
          categoryId,
          duration: pkg.duration,
          price: pkg.price,
          priceDisplay: pkg.priceDisplay,
          imageUrl: pkg.imageUrl,
          content: pkg.content,
          published: pkg.published,
          slug,
        },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${packages[index].title}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${packages[index].title}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedArticles() {
  logSection('Seeding Articles');

  const categories = await db.articleCategory.findMany();
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const existingCount = await db.article.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing articles`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    articles.map(async (article) => {
      const categoryId = categoryMap.get(article.categoryName);
      if (!categoryId) {
        throw new Error(`Category not found: ${article.categoryName}`);
      }

      const slug = await generateSlug(article.title, { table: 'article' });

      return db.article.create({
        data: {
          title: article.title,
          description: article.description,
          categoryId,
          readTime: article.readTime,
          author: article.author,
          coverImage: article.coverImage,
          content: article.content,
          published: article.published,
          publishedAt: article.publishedAt,
          slug,
        },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${articles[index].title}: ${result.value.slug}`);
    } else {
      failed++;
      logError(`${articles[index].title}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedGalleryItems() {
  logSection('Seeding Gallery Items');

  const categories = await db.galleryCategory.findMany();
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const existingCount = await db.galleryItem.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing gallery items`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    galleryItems.map(async (item) => {
      const categoryId = categoryMap.get(item.categoryName);
      if (!categoryId) {
        throw new Error(`Category not found: ${item.categoryName}`);
      }

      return db.galleryItem.create({
        data: {
          url: item.url,
          title: item.title,
          description: item.description,
          categoryId,
          order: item.order,
        },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${galleryItems[index].title}`);
    } else {
      failed++;
      logError(`${galleryItems[index].title}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

async function seedActivityLogs() {
  logSection('Seeding Activity Logs');

  const destinations = await db.destination.findMany();
  const destinationMap = new Map(destinations.map((d) => [d.title, d.id]));

  const packages = await db.package.findMany();
  const packageMap = new Map(packages.map((p) => [p.title, p.id]));

  const articles = await db.article.findMany();
  const articleMap = new Map(articles.map((a) => [a.title, a.id]));

  const existingCount = await db.activityLog.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing activity logs`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    activityLogs.map((log) => {
      let entityId: string | undefined;
      const logAny = log as any; // Cast to avoid type narrowing

      // Use type assertions to avoid type narrowing issues
      if (logAny.entityType === 'destination' && logAny.destinationName) {
        entityId = destinationMap.get(logAny.destinationName);
      } else if (logAny.entityType === 'package' && logAny.packageName) {
        entityId = packageMap.get(logAny.packageName);
      } else if (logAny.entityType === 'article' && logAny.articleName) {
        entityId = articleMap.get(logAny.articleName);
      }

      if (!entityId) {
        throw new Error(`Entity not found: ${log.entityName}`);
      }

      return db.activityLog.create({
        data: {
          action: log.action,
          entityType: log.entityType,
          entityId,
          entityName: log.entityName,
        },
      });
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${activityLogs[index].action} ${activityLogs[index].entityType}: ${activityLogs[index].entityName}`);
    } else {
      failed++;
      logError(`${activityLogs[index].action} ${activityLogs[index].entityType}: ${result.reason.message}`);
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

// ============================================
// MAIN FUNCTION
// ============================================

interface SeedResult {
  destinationCategories: { success: number; failed: number };
  packageCategories: { success: number; failed: number };
  articleCategories: { success: number; failed: number };
  galleryCategories: { success: number; failed: number };
  destinations: { success: number; failed: number };
  packages: { success: number; failed: number };
  articles: { success: number; failed: number };
  galleryItems: { success: number; failed: number };
  activityLogs: { success: number; failed: number };
}

async function main() {
  console.log('\n🌱 Starting Database Seeding...\n');

  const results: SeedResult = {
    destinationCategories: { success: 0, failed: 0 },
    packageCategories: { success: 0, failed: 0 },
    articleCategories: { success: 0, failed: 0 },
    galleryCategories: { success: 0, failed: 0 },
    destinations: { success: 0, failed: 0 },
    packages: { success: 0, failed: 0 },
    articles: { success: 0, failed: 0 },
    galleryItems: { success: 0, failed: 0 },
    activityLogs: { success: 0, failed: 0 },
  };

  try {
    // Seed categories first
    results.destinationCategories = await seedDestinationCategories();
    results.packageCategories = await seedPackageCategories();
    results.articleCategories = await seedArticleCategories();
    results.galleryCategories = await seedGalleryCategories();

    // Seed data that depends on categories
    results.destinations = await seedDestinations();
    results.packages = await seedPackages();
    results.articles = await seedArticles();
    results.galleryItems = await seedGalleryItems();

    // Seed activity logs
    results.activityLogs = await seedActivityLogs();

    // Print summary
    logSection('Seeding Summary');

    const totalSuccess =
      results.destinationCategories.success +
      results.packageCategories.success +
      results.articleCategories.success +
      results.galleryCategories.success +
      results.destinations.success +
      results.packages.success +
      results.articles.success +
      results.galleryItems.success +
      results.activityLogs.success;

    const totalFailed =
      results.destinationCategories.failed +
      results.packageCategories.failed +
      results.articleCategories.failed +
      results.galleryCategories.failed +
      results.destinations.failed +
      results.packages.failed +
      results.articles.failed +
      results.galleryItems.failed +
      results.activityLogs.failed;

    console.log(`\n  ✅ Total records created: ${totalSuccess}`);
    if (totalFailed > 0) {
      console.log(`  ❌ Total records failed: ${totalFailed}`);
    }

    console.log('\n📊 Details:');
    console.log(`    - Destination Categories: ${results.destinationCategories.success}/${destinationCategories.length}`);
    console.log(`    - Package Categories: ${results.packageCategories.success}/${packageCategories.length}`);
    console.log(`    - Article Categories: ${results.articleCategories.success}/${articleCategories.length}`);
    console.log(`    - Gallery Categories: ${results.galleryCategories.success}/${galleryCategories.length}`);
    console.log(`    - Destinations: ${results.destinations.success}/${destinations.length}`);
    console.log(`    - Packages: ${results.packages.success}/${packages.length}`);
    console.log(`    - Articles: ${results.articles.success}/${articles.length}`);
    console.log(`    - Gallery Items: ${results.galleryItems.success}/${galleryItems.length}`);
    console.log(`    - Activity Logs: ${results.activityLogs.success}/${activityLogs.length}`);

    console.log('\n✨ Database seeding completed!\n');
  } catch (error) {
    console.error('\n❌ Fatal error during seeding:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
