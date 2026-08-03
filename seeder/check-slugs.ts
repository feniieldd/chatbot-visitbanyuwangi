import { db } from '../lib/db';

async function main() {
  console.log('\n=== PACKAGES ===');
  const packages = await db.package.findMany({ select: { slug: true, title: true } });
  packages.forEach(p => console.log(`${p.slug} - ${p.title}`));

  console.log('\n=== DESTINATIONS ===');
  const destinations = await db.destination.findMany({ select: { slug: true, title: true } });
  destinations.forEach(d => console.log(`${d.slug} - ${d.title}`));

  console.log('\n=== ARTICLES ===');
  const articles = await db.article.findMany({ select: { slug: true, title: true } });
  articles.forEach(a => console.log(`${a.slug} - ${a.title}`));

  await db.$disconnect();
}

main();
