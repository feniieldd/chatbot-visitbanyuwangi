/**
 * Trip Schedule Seeder
 *
 * Usage: bun run seed-schedules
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
// SEED FUNCTION
// ============================================

interface ScheduleData {
  packageTitle: string;
  dates: string[];
  status: 'AVAILABLE' | 'FULL';
  hasSeat: boolean;
  notes?: string;
}

const scheduleData: ScheduleData[] = [
  // Opentrip Kawah Ijen - Every Saturday in April-May 2026
  {
    packageTitle: 'Opentrip Kawah Ijen',
    dates: [
      '2026-04-19',
      '2026-04-26',
      '2026-05-03',
      '2026-05-10',
      '2026-05-17',
      '2026-05-24',
      '2026-05-31',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Meeting point jam 22:00 di Kota Banyuwangi',
  },
  // Opentrip Kawah Ijen & Baluran - Every Sunday
  {
    packageTitle: 'Opentrip Kawah Ijen & Baluran',
    dates: [
      '2026-04-20',
      '2026-04-27',
      '2026-05-04',
      '2026-05-11',
      '2026-05-18',
      '2026-05-25',
      '2026-06-01',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Meeting point jam 21:00, include breakfast',
  },
  // DJAWATAN BALURAN - Every Friday
  {
    packageTitle: 'Open Trip Hutan De\'Djawatan & Baluran With Jeep',
    dates: [
      '2026-04-18',
      '2026-04-25',
      '2026-05-02',
      '2026-05-09',
      '2026-05-16',
      '2026-05-23',
      '2026-05-30',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Jeep experience included, max 6 orang per jeep',
  },
  // Menjangan & Tabuhan - Every Wednesday
  {
    packageTitle: 'Opentrip Menjangan & Tabuhan',
    dates: [
      '2026-04-16',
      '2026-04-23',
      '2026-04-30',
      '2026-05-07',
      '2026-05-14',
      '2026-05-21',
      '2026-05-28',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Snorkeling gear included, bring extra clothes',
  },
  // Green Island - Every Tuesday
  {
    packageTitle: 'Opentrip Green Island',
    dates: [
      '2026-04-15',
      '2026-04-22',
      '2026-04-29',
      '2026-05-06',
      '2026-05-13',
      '2026-05-20',
      '2026-05-27',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Best for sunrise photography',
  },
  // Opentrip 3D2N - Twice a month
  {
    packageTitle: 'Opentrip 3 Hari 2 Malam',
    dates: [
      '2026-04-18',
      '2026-05-02',
      '2026-05-16',
      '2026-05-30',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Termasuk homestay 2 malam, semua makan',
  },
  // Private Trip One Day A - Some dates FULL
  {
    packageTitle: 'Private Trip One Day A',
    dates: [
      '2026-04-19',
      '2026-04-26',
      '2026-05-03',
      '2026-05-10',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Private trip, max 6 orang',
  },
  {
    packageTitle: 'Private Trip One Day A',
    dates: [
      '2026-04-12',
    ],
    status: 'FULL',
    hasSeat: false,
    notes: 'Full booked, contact for waiting list',
  },
  // Private Trip One Day B
  {
    packageTitle: 'Private Trip One Day B',
    dates: [
      '2026-04-20',
      '2026-05-04',
      '2026-05-18',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Include lunch dan dinner',
  },
  // Private Trip 2D1N A
  {
    packageTitle: 'Private Trip 2D1N A',
    dates: [
      '2026-04-19',
      '2026-05-03',
      '2026-05-17',
      '2026-05-31',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Homestay AC, breakfast included',
  },
  // Private Trip 3Hari2Malam - add more
  {
    packageTitle: 'Private Trip 3Hari2Malam',
    dates: [
      '2026-04-25',
      '2026-05-09',
      '2026-05-23',
    ],
    status: 'AVAILABLE',
    hasSeat: true,
    notes: 'Full 3 days 2 nights experience',
  },
];

async function seedSchedules() {
  logSection('Seeding Trip Schedules');

  // Get all packages
  const packages = await db.package.findMany();
  const packageMap = new Map(packages.map((p) => [p.title, p.id]));

  // Clear existing schedules (optional - remove if you want to keep existing)
  const existingCount = await db.tripSchedule.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Found ${existingCount} existing schedules`);
    console.log(`  ℹ️  Deleting existing schedules...`);
    await db.tripSchedule.deleteMany({});
    logSuccess('Existing schedules deleted');
  }

  const results = await Promise.allSettled(
    scheduleData.map(async (schedule) => {
      const packageId = packageMap.get(schedule.packageTitle);
      if (!packageId) {
        throw new Error(`Package not found: ${schedule.packageTitle}`);
      }

      // Create schedules for each date
      const created = await Promise.all(
        schedule.dates.map(async (dateStr) => {
          const date = new Date(dateStr);
          date.setHours(0, 0, 0, 0);

          return db.tripSchedule.create({
            data: {
              packageId,
              date,
              status: schedule.status,
              hasSeat: schedule.hasSeat,
              notes: schedule.notes,
            },
          });
        })
      );

      return created;
    })
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success += result.value.length;
      logSuccess(
        `${scheduleData[index].packageTitle}: ${result.value.length} schedules created`
      );
    } else {
      failed++;
      logError(
        `${scheduleData[index].packageTitle}: ${result.reason.message}`
      );
    }
  });

  console.log(`\n  Summary: ${success} schedules created, ${failed} failed`);
  return { success, failed };
}

// ============================================
// MAIN FUNCTION
// ============================================

async function main() {
  console.log('\n🌱 Starting Trip Schedule Seeding...\n');

  try {
    const results = await seedSchedules();

    logSection('Seeding Summary');
    console.log(`  ✅ Total schedules created: ${results.success}`);
    if (results.failed > 0) {
      console.log(`  ❌ Total failed: ${results.failed}`);
    }

    console.log('\n✨ Trip schedule seeding completed!\n');
  } catch (error) {
    console.error('\n❌ Fatal error during seeding:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
