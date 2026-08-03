/**
 * Testimonials Seeder
 *
 * Usage: bun run seeder/seed-testimonials.ts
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

// ============================================
// TESTIMONIALS DATA
// ============================================

const testimonials = [
  {
    name: 'Budi Santoso',
    avatar: 'https://i.pravatar.cc/150?img=1',
    rating: 5,
    comment: 'Pengalaman luar biasa menjelajahi Kawah Ijen! Pemandu sangat profesional dan paket wisatanya sangat worth it. Pasti akan kembali lagi!',
    position: 'Traveler',
  },
  {
    name: 'Sarah Wijaya',
    avatar: 'https://i.pravatar.cc/150?img=5',
    rating: 5,
    comment: 'Liburan keluarga ke Baluran sangat memorable. Anak-anak senang sekali melihat hewan-hewan liar. Terima kasih Visit Banyuwangi!',
    position: 'Family Traveler',
  },
  {
    name: 'Michael Tan',
    avatar: 'https://i.pravatar.cc/150?img=3',
    rating: 4,
    comment: 'Beach hopping di Banyuwangi adalah pengalaman terbaik. Pantai Pulau Merah dan Plengkung sangat indah. Recommended!',
    position: 'Surfer',
  },
  {
    name: 'Dewi Lestari',
    avatar: 'https://i.pravatar.cc/150?img=9',
    rating: 5,
    comment: 'Heritage tour ke kampung Osing sangat edukatif. Saya belajar banyak tentang budaya lokal. Makanannya juga enak-enak!',
    position: 'Culture Enthusiast',
  },
  {
    name: 'Rizky Pratama',
    avatar: 'https://i.pravatar.cc/150?img=12',
    rating: 5,
    comment: 'Ijen midnight tour adalah highlight liburan saya. Blue fire keren banget! Pemandu sangat membantu dan safety first.',
    position: 'Adventure Seeker',
  },
  {
    name: 'Amanda Putri',
    avatar: 'https://i.pravatar.cc/150?img=20',
    rating: 4,
    comment: 'Paket one day trip sangat efisien. Bisa explore beberapa destinasi dalam satu hari dengan harga terjangkau.',
    position: 'Budget Traveler',
  },
  {
    name: 'David Wijaya',
    avatar: 'https://i.pravatar.cc/150?img=15',
    rating: 5,
    comment: 'Sudah 3 kali ke Banyuwangi dan selalu pakai jasa Visit Banyuwangi. Pelayanan konsisten dan selalu memuaskan.',
    position: 'Regular Visitor',
  },
  {
    name: 'Jessica Tan',
    avatar: 'https://i.pravatar.cc/150?img=25',
    rating: 5,
    comment: 'Sunrise di Pulau Tabuhan sangat indah! Belum lagi snorkelingnya, ikan-ikannya berwarna-warni. Instagramable banget!',
    position: 'Content Creator',
  },
];

// ============================================
// SEED FUNCTIONS
// ============================================

async function seedTestimonials() {
  logSection('Seeding Testimonials');

  const existingCount = await db.testimonial.count();
  if (existingCount > 0) {
    console.log(`  ℹ️  Skipping: Found ${existingCount} existing testimonials`);
    return { success: existingCount, failed: 0 };
  }

  const results = await Promise.allSettled(
    testimonials.map((testimonial) =>
      db.testimonial.create({
        data: testimonial,
      })
    )
  );

  let success = 0;
  let failed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      success++;
      logSuccess(`${testimonials[index].name} - ${testimonials[index].rating}/5`);
    } else {
      failed++;
    }
  });

  console.log(`\n  Summary: ${success} created, ${failed} failed`);
  return { success, failed };
}

// ============================================
// MAIN FUNCTION
// ============================================

async function main() {
  console.log('\n⭐ Starting Testimonials Seeding...\n');

  try {
    const result = await seedTestimonials();

    console.log('\n✨ Testimonials seeding completed!');
    console.log(`\n📊 Summary: ${result.success} testimonials created\n`);
  } catch (error) {
    console.error('\n❌ Fatal error during seeding:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
