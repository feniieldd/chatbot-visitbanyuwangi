/**
 * Chatbot Context Builder
 * Mengambil data dari database untuk context AI
 */

import { db } from "@/lib/db";

export interface ChatContext {
  destinations: string;
  packages: string;
  articles: string;
}

/**
 * Menganalisis query dan mengambil data dari DB
 * AI akan memilah data yang relevan dari context
 */
/**
 * Cek apakah query user relevan dengan topik wisata
 * Jika tidak ada satu pun keyword yang cocok, query dianggap di luar konteks
 */
export function isRelevantQuery(userQuery: string): boolean {
  const lowerQuery = userQuery.toLowerCase();

  const relevantKeywords = [
    // Destinasi
    "ijen", "kawah", "pantai", "gunung", "wisata", "destinasi",
    "tempat", "main", "festival", "event", "liburan", "jalan",
    "air terjun", "danau", "taman", "pulau", "banyuwangi",
    // Paket
    "paket", "trip", "tour", "harga", "berapa", "biaya",
    "open trip", "private", "booking", "pesan", "jadwal",
    // Artikel / info
    "artikel", "info", "tips", "panduan", "cara", "rekomendasi",
    // Umum wisata
    "hotel", "penginapan", "kuliner", "makanan", "oleh-oleh",
    "transportasi", "ke sana", "akses", "rute", "tiket",
  ];

  return relevantKeywords.some((keyword) => lowerQuery.includes(keyword));
}

export async function buildContext(userQuery: string): Promise<ChatContext> {
  const lowerQuery = userQuery.toLowerCase();

  // Simple keyword detection - hanya untuk memutuskan apa yang perlu di-fetch
  // Bukan untuk memilah data (biar AI yang memilah)
  const needsDestinations =
    lowerQuery.includes("ijen") ||
    lowerQuery.includes("kawah") ||
    lowerQuery.includes("pantai") ||
    lowerQuery.includes("gunung") ||
    lowerQuery.includes("wisata") ||
    lowerQuery.includes("destinasi") ||
    lowerQuery.includes("tempat") ||
    lowerQuery.includes("main") ||
    lowerQuery.includes("festival") || // Festival mungkin di destinasi
    lowerQuery.includes("event");

  const needsPackages =
    lowerQuery.includes("paket") ||
    lowerQuery.includes("trip") ||
    lowerQuery.includes("tour") ||
    lowerQuery.includes("harga") ||
    lowerQuery.includes("berapa") ||
    lowerQuery.includes("biaya") ||
    lowerQuery.includes("open trip") ||
    lowerQuery.includes("private") ||
    lowerQuery.includes("booking") ||
    lowerQuery.includes("jadwal");

  const needsArticles =
    lowerQuery.includes("artikel") ||
    lowerQuery.includes("info") ||
    lowerQuery.includes("tips") ||
    lowerQuery.includes("panduan") ||
    lowerQuery.includes("cara");

  // Fetch data paralel
  const [destinations, packages, articles] = await Promise.all([
    fetchDestinations(needsDestinations),
    fetchPackages(needsPackages),
    fetchArticles(needsArticles),
  ]);

  return {
    destinations,
    packages,
    articles,
  };
}

async function fetchDestinations(shouldFetch: boolean): Promise<string> {
  if (!shouldFetch) return "";

  const data = await db.destination.findMany({
    where: { published: true },
    select: {
      title: true,
      description: true,
      location: true,
      category: { select: { name: true } },
    },
    take: 10, // Ambil lebih banyak, biar AI yang pilah
    orderBy: { createdAt: "desc" },
  });

  if (data.length === 0) return "";

  return (
    "DESTINASI WISATA:\n" +
    data
      .map(
        (d) =>
          `- ${d.title} (${d.location})\n  ${d.description}${
            d.category ? `\n  Kategori: ${d.category.name}` : ""
          }`
      )
      .join("\n\n")
  );
}

async function fetchPackages(shouldFetch: boolean): Promise<string> {
  if (!shouldFetch) return "";

  // Ambil semua paket dengan kategorinya
  const [packages, categories] = await Promise.all([
    db.package.findMany({
      where: { published: true },
      select: {
        title: true,
        description: true,
        duration: true,
        price: true,
        priceDisplay: true,
        categoryId: true,
        category: { select: { name: true } },
      },
      take: 50, // Ambil semua paket
      orderBy: { sortOrder: "asc" },
    }),
    db.packageCategory.findMany({
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (packages.length === 0) return "";

  // Group by category for better context
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));

  // Group packages by category
  const groupedPackages = new Map<string, typeof packages>();
  packages.forEach((p) => {
    const categoryName = p.category?.name || categoryMap.get(p.categoryId) || "Uncategorized";
    if (!groupedPackages.has(categoryName)) {
      groupedPackages.set(categoryName, []);
    }
    groupedPackages.get(categoryName)!.push(p);
  });

  // Build formatted output with bullet lists
  let output = "PAKET WISATA (dikelompokkan berdasarkan kategori):\n\n";

  groupedPackages.forEach((pkts, categoryName) => {
    output += `${categoryName}:\n`;
    pkts.forEach((p) => {
      const priceStr = p.priceDisplay || `Rp ${p.price.toLocaleString("id-ID")}`;
      output += `  - ${p.title}\n    Durasi: ${p.duration}, Harga: ${priceStr}\n    ${p.description}\n`;
    });
    output += "\n";
  });

  return output.trim();
}

async function fetchArticles(shouldFetch: boolean): Promise<string> {
  if (!shouldFetch) return "";

  const data = await db.article.findMany({
    where: { published: true },
    select: {
      title: true,
      description: true,
      readTime: true,
    },
    take: 10,
    orderBy: { publishedAt: "desc" },
  });

  if (data.length === 0) return "";

  return (
    "ARTIKEL & INFO WISATA:\n" +
    data
      .map(
        (a) =>
          `- ${a.title}\n  ${a.description}${a.readTime ? `\n  Baca: ${a.readTime}` : ""}`
      )
      .join("\n\n")
  );
}

/**
 * Combine semua context menjadi satu string
 */
export function combineContext(context: ChatContext): string {
  const parts = Object.values(context).filter(Boolean);
  return parts.join("\n\n");
}
