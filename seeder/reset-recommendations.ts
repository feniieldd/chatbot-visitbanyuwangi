import { db } from '../lib/db';

async function main() {
  await db.recommendation.deleteMany({});
  console.log('All recommendations deleted');
  await db.$disconnect();
}

main();
