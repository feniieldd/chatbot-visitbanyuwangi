import type { Article, ArticleCategory, GalleryItem, GalleryCategory, Destination, DestinationCategory, Package, PackageCategory, ActivityLog } from "@/types/admin";

// Mock destinations
export const mockDestinations: Destination[] = [
  {
    id: "dest-1",
    title: "Kawah Ijen",
    description: "Gunung berapi terkenal dengan fenomena blue fire yang memukau",
    categoryId: "destcat-2",
    category: { id: "destcat-2", name: "Gunung", description: "Destinasi pendakian dan pegunungan", imageUrl: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?w=400" },
    location: "Kecamatan Licin, Banyuwangi",
    imageUrl: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?w=800",
    content: `# Kawah Ijen

Kawah Ijen adalah salah satu keajaiban alam paling menakjubkan di Indonesia. Gunung berapi ini terkenal dengan **blue fire**-nya yang memikat hati wisatawan dari seluruh dunia.

## Keindahan Blue Fire

Fenomena api biru di Kawah Ijen adalah salah satu dari hanya dua di dunia (yang lainnya di Islandia). Api biru ini muncul dari sulfur yang terbakar dan terlihat jelas pada malam hari.

## Persiapan Pendakian

Sebelum memulai pendakian, pastikan Anda telah menyiapkan:

- Perlengkapan pendakian yang memadai
- Masker gas (sangat penting!)
- Air minum yang cukup
- Senter atau headlamp
- Jaket tebal

## Waktu Terbaik

Waktu terbaik adalah antara pukul 02.00-04.00 pagi untuk melihat blue fire, atau saat matahari terbit untuk pemandangan kawah yang spektakuler.`,
    published: true,
    publishedAt: new Date("2024-01-15T08:00:00Z"),
    slug: "kawah-ijen",
    createdAt: new Date("2024-01-10T10:00:00Z"),
    updatedAt: new Date("2024-01-15T08:00:00Z"),
  },
  {
    id: "dest-2",
    title: "Pantai Pulau Merah",
    description: "Pantai dengan pasir merah yang unik dan ombak yang menantang untuk berselancar",
    categoryId: "destcat-1",
    category: { id: "destcat-1", name: "Pantai", description: "Keindahan pantai di Banyuwangi", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400" },
    location: "Kecamatan Sumberagung, Banyuwangi",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    content: `# Pantai Pulau Merah

Pantai Pulau Merah adalah surga tersembunyi di Banyuwangi yang menawarkan pengalaman pantai yang unik.

## Pasir Merah

Keunikan utama pantai ini adalah pasirnya yang berwarna merah muda, sebuah fenomena alam yang jarang ditemukan di tempat lain.

## Surfing

Pantai ini juga terkenal sebagai tempat berselancar dengan ombak yang konsisten, cocok untuk peselancar pemula hingga profesional.`,
    published: true,
    publishedAt: new Date("2024-02-01T10:00:00Z"),
    slug: "pantai-pulau-merah",
    createdAt: new Date("2024-01-20T10:00:00Z"),
    updatedAt: new Date("2024-02-01T10:00:00Z"),
  },
  {
    id: "dest-3",
    title: "Taman Nasional Baluran",
    description: "Africa van Java - savana luas dengan satwa liar yang menakjubkan",
    categoryId: "destcat-4",
    category: { id: "destcat-4", name: "Budaya", description: "Situs budaya dan sejarah", imageUrl: "https://images.unsplash.com/photo-1582610116397-edb318620f90?w=400" },
    location: "Kecamatan Banyuputih, Banyuwangi",
    imageUrl: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800",
    content: `# Taman Nasional Baluran

Dijuluki sebagai "Africa van Java", Baluran menawarkan pengalaman safari yang unik di Pulau Jawa.

## Savana Bekol

Savana seluas 300 hektar ini adalah ikon Baluran. Padang rumput luas dengan pohon-pohon tumbang yang tersebar menciptakan pemandangan yang dramatis.

## Satwa Liar

Baluran adalah rumah bagi berbagai satwa liar seperti rusa, banteng, dan berbagai spesies burung.`,
    published: true,
    publishedAt: new Date("2024-01-20T12:00:00Z"),
    slug: "baluran-national-park",
    createdAt: new Date("2024-01-15T10:00:00Z"),
    updatedAt: new Date("2024-01-20T12:00:00Z"),
  },
  {
    id: "dest-4",
    title: "Pantai Plengkung",
    description: "Salah satu surfing spot terbaik di dunia dengan ombak legendaris",
    categoryId: "destcat-1",
    category: { id: "destcat-1", name: "Pantai", description: "Keindahan pantai di Banyuwangi", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400" },
    location: "Taman Nasional Alas Purwo, Banyuwangi",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    content: `# Pantai Plengkung (G-Land)

Pantai Plengkung atau lebih dikenal sebagai G-Land adalah salah satu surfing spot terbaik di dunia.`,
    published: true,
    publishedAt: new Date("2024-01-10T10:00:00Z"),
    slug: "pantai-plengkung",
    createdAt: new Date("2024-01-05T10:00:00Z"),
    updatedAt: new Date("2024-01-10T10:00:00Z"),
  },
];

// Mock tour packages
export const mockTourPackages: Package[] = [
  {
    id: "pkg-1",
    title: "Ijen Midnight Tour",
    description: "Petualangan malam melihat blue fire di Kawah Ijen",
    categoryId: "pkgcat-1",
    category: { id: "pkgcat-1", name: "Open Trip", description: "Perjalanan gabungan dengan wisatawan lain", imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400" },
    duration: "1 Hari",
    price: 350000,
    priceDisplay: "Rp 350.000",
    imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800",
    content: `# Ijen Midnight Tour

Nikmati pengalaman unik melihat fenomena api biru (blue fire) di Kawah Ijen.

## Itinerary

- 00:00 - Penjemputan di Banyuwangi
- 01:30 - Tiba di Paltuding
- 02:00 - Mulai pendakian
- 04:00 - Tiba di kawah, melihat blue fire
- 06:00 - Sunrise dan pemandangan kawah
- 08:00 - Turun kembali
- 10:00 - Kembali ke Banyuwangi

## Termasuk

- Transportasi AC
- Guide lokal berpengalaman
- Masker gas
- Air mineral
- Makan pagi

## Tidak Termasuk

- Tip guide
- Pengeluaran pribadi`,
    published: true,
    publishedAt: new Date("2024-01-10T10:00:00Z"),
    slug: "ijen-midnight-tour",
    createdAt: new Date("2024-01-05T10:00:00Z"),
    updatedAt: new Date("2024-01-10T10:00:00Z"),
  },
  {
    id: "pkg-2",
    title: "Baluran Safari Experience",
    description: "Safari ala Afrika di Taman Nasional Baluran",
    categoryId: "pkgcat-1",
    category: { id: "pkgcat-1", name: "Open Trip", description: "Perjalanan gabungan dengan wisatawan lain", imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400" },
    duration: "1 Hari",
    price: 275000,
    priceDisplay: "Rp 275.000",
    imageUrl: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800",
    content: `# Baluran Safari Experience

Jelajahi savana Bekol dan temui satwa liar di Taman Nasional Baluran.`,
    published: true,
    publishedAt: new Date("2024-01-15T10:00:00Z"),
    slug: "baluran-safari",
    createdAt: new Date("2024-01-10T10:00:00Z"),
    updatedAt: new Date("2024-01-15T10:00:00Z"),
  },
  {
    id: "pkg-3",
    title: "Beach Hopping Banyuwangi",
    description: "Jelajahi 3 pantai terbaik dalam satu hari",
    categoryId: "pkgcat-1",
    category: { id: "pkgcat-1", name: "Open Trip", description: "Perjalanan gabungan dengan wisatawan lain", imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400" },
    duration: "1 Hari",
    price: 400000,
    priceDisplay: "Rp 400.000",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    content: `# Beach Hopping Banyuwangi

Kunjungi Pantai Pulau Merah, Pantai Plengkung, dan Teluk Hijau dalam satu hari.`,
    published: true,
    publishedAt: new Date("2024-01-20T10:00:00Z"),
    slug: "beach-hopping",
    createdAt: new Date("2024-01-15T10:00:00Z"),
    updatedAt: new Date("2024-01-20T10:00:00Z"),
  },
  {
    id: "pkg-4",
    title: "Private Banyuwangi Heritage",
    description: "Jelajahi budaya dan sejarah Banyuwangi secara privat",
    categoryId: "pkgcat-2",
    category: { id: "pkgcat-2", name: "Private Trip", description: "Perjalanan pribadi eksklusif", imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400" },
    duration: "2 Hari 1 Malam",
    price: 2500000,
    priceDisplay: "Rp 2.500.000",
    imageUrl: "https://images.unsplash.com/photo-1582610116397-edb318620f90?w=800",
    content: `# Private Banyuwangi Heritage

Jelajahi kekayaan budaya Banyuwangi dengan tur privat eksklusif.`,
    published: true,
    publishedAt: new Date("2024-01-25T10:00:00Z"),
    slug: "banyuwangi-heritage",
    createdAt: new Date("2024-01-20T10:00:00Z"),
    updatedAt: new Date("2024-01-25T10:00:00Z"),
  },
];

// Mock article categories
export const mockCategories: ArticleCategory[] = [
  { id: "cat-1", name: "Travel Tips" },
  { id: "cat-2", name: "Culture" },
  { id: "cat-3", name: "Nature" },
  { id: "cat-4", name: "Food" },
  { id: "cat-5", name: "Events" },
];

// Mock destination categories
export const mockDestinationCategories = [
  { id: "destcat-1", name: "Pantai", description: "Keindahan pantai di Banyuwangi", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400" },
  { id: "destcat-2", name: "Gunung", description: "Destinasi pendakian dan pegunungan", imageUrl: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?w=400" },
  { id: "destcat-3", name: "Air Terjun", description: "Air terjun yang memukau", imageUrl: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=400" },
  { id: "destcat-4", name: "Budaya", description: "Situs budaya dan sejarah", imageUrl: "https://images.unsplash.com/photo-1582610116397-edb318620f90?w=400" },
];

// Mock package categories
export const mockPackageCategories: PackageCategory[] = [
  { id: "pkgcat-1", name: "Open Trip", description: "Perjalanan gabungan dengan wisatawan lain", imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400" },
  { id: "pkgcat-2", name: "Private Trip", description: "Perjalanan pribadi eksklusif", imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400" },
  { id: "pkgcat-3", name: "Family Package", description: "Paket cocok untuk keluarga", imageUrl: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400" },
  { id: "pkgcat-4", name: "Adventure", description: "Paket petualangan menantang", imageUrl: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=400" },
];

// Mock gallery categories
export const mockGalleryCategories = [
  { id: "galcat-1", name: "Alam", description: "Foto-foto keindahan alam" },
  { id: "galcat-2", name: "Budaya", description: "Dokumentasi budaya Osing" },
  { id: "galcat-3", name: "Kuliner", description: "Foto hidangan lokal" },
  { id: "galcat-4", name: "Wisatawan", description: "Moment para pengunjung" },
];

// Mock gallery items
export const mockGalleryItems: GalleryItem[] = [
  {
    id: "gal-1",
    url: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?w=800",
    title: "Blue Fire Kawah Ijen",
    description: "Fenomena api biru yang unik di kawah Ijen",
    categoryId: "galcat-1",
    category: mockGalleryCategories[0],
    order: 1,
    createdAt: new Date("2024-01-10T10:00:00Z"),
  },
  {
    id: "gal-2",
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    title: "Pantai Pulau Merah",
    description: "Pantai dengan pasir merah yang memukau",
    categoryId: "galcat-1",
    category: mockGalleryCategories[0],
    order: 2,
    createdAt: new Date("2024-01-15T10:00:00Z"),
  },
  {
    id: "gal-3",
    url: "https://images.unsplash.com/photo-1582610116397-edb318620f90?w=800",
    title: "Tari Gandrung",
    description: "Tarian tradisional khas Banyuwangi",
    categoryId: "galcat-2",
    category: mockGalleryCategories[1],
    order: 1,
    createdAt: new Date("2024-01-20T10:00:00Z"),
  },
  {
    id: "gal-4",
    url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    title: "Nasi Tempong",
    description: "Kuliner pedas khas Banyuwangi",
    categoryId: "galcat-3",
    category: mockGalleryCategories[2],
    order: 1,
    createdAt: new Date("2024-02-01T10:00:00Z"),
  },
  {
    id: "gal-5",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    title: "Sunrise di Pantai Boom",
    description: "Matahari terbit yang indah di pelabuhan",
    categoryId: "galcat-1",
    category: mockGalleryCategories[0],
    order: 3,
    createdAt: new Date("2024-02-05T10:00:00Z"),
  },
  {
    id: "gal-6",
    url: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800",
    title: "Wisatawan di Baluran",
    description: "Pengunjung menikmati savana Africa van Java",
    categoryId: "galcat-4",
    category: mockGalleryCategories[3],
    order: 1,
    createdAt: new Date("2024-02-10T10:00:00Z"),
  },
];

// Mock articles - aligned with API response structure
export const mockArticles: Article[] = [
  {
    id: "art-1",
    title: "Panduan Lengkap Menjelajahi Kawah Ijen",
    description: "Semua yang perlu Anda ketahui sebelum mendaki gunung berapi terkenal di Banyuwangi",
    categoryId: "cat-1",
    category: mockCategories[0],
    readTime: "8 min",
    author: "Sarah Wijaya",
    coverImage: "https://images.unsplash.com/photo-1634152962476-4b8a00e1915c?w=800",
    content: `# Menjelajahi Keindahan Kawah Ijen

Kawah Ijen adalah salah satu keajaiban alam paling menakjubkan di Indonesia. Gunung berapi ini terkenal dengan **blue fire**-nya yang memikat hati wisatawan dari seluruh dunia.

## Persiapan Sebelum Pendakian

Sebelum memulai perjalanan, pastikan Anda telah menyiapkan:

- Perlengkapan pendakian yang memadai
- Masker gas (sangat penting!)
- Air minum yang cukup
- Senter atau headlamp

### Waktu Terbaik untuk Berkunjung

Waktu terbaik adalah antara pukul 02.00-04.00 pagi untuk melihat blue fire, atau saat matahari terbit untuk pemandangan kawah yang spektakuler.

> "Perjalanan ke Kawah Ijen adalah pengalaman yang akan selalu saya kenang." - Wisatawan asal Jepang

## Tips Penting

1. Gunakan pemandu lokal
2. Jangan lupa membawa jaket tebal
3. Persiapkan fisik sebelum mendaki

Selamat menjelajah!`,
    published: true,
    publishedAt: new Date("2024-01-15T08:00:00Z"),
    slug: "panduan-kawah-ijen",
    createdAt: new Date("2024-01-10T10:00:00Z"),
    updatedAt: new Date("2024-01-15T08:00:00Z"),
  },
  {
    id: "art-2",
    title: "10 Hidangan Lokal Terbaik di Banyuwangi",
    description: "Jangan lewatkan kuliner khas Banyuwangi yang wajib dicoba",
    categoryId: "cat-4",
    category: mockCategories[3],
    readTime: "6 min",
    author: "Budi Santoso",
    coverImage: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    content: `# Kuliner Khas Banyuwangi

Banyuwangi memiliki warisan kuliner yang kaya dan beragam. Berikut adalah 10 hidangan yang wajib Anda coba:

## 1. Nasi Tempong

Nasi tempong adalah hidangan tradisional dengan sambal pedas yang menggugah selera.

## 2. Rujak Soto

Perpaduan unik antara rujak dan soto yang segar dan lezat.`,
    published: true,
    publishedAt: new Date("2024-02-01T10:00:00Z"),
    slug: "hidangan-lokal-terbaik",
    createdAt: new Date("2024-01-28T14:00:00Z"),
    updatedAt: new Date("2024-02-01T10:00:00Z"),
  },
  {
    id: "art-3",
    title: "Waktu Terbaik Mengunjungi Banyuwangi",
    description: "Panduan musim dan cuaca untuk perjalanan yang sempurna",
    categoryId: "cat-1",
    category: mockCategories[0],
    readTime: "5 min",
    author: "Dewi Lestari",
    content: `# Kapan Waktu Terbaik ke Banyuwangi?

Banyuwangi bisa dikunjungi sepanjang tahun, namun setiap musim menawarkan pengalaman berbeda.

## Musim Kemarau (April - Oktober)

- Cuaca cerah dan ideal untuk aktivitas outdoor
- Pemandangan gunung dan pantai lebih jelas
- Waktu terbaik untuk pendakian Kawah Ijen

## Musim Hujan (November - Maret)

- Alam lebih hijau dan segar
- Air terjun lebih indah dengan debit air penuh`,
    published: false,
    slug: "waktu-terbaik-banyuwangi",
    createdAt: new Date("2024-02-10T09:00:00Z"),
    updatedAt: new Date("2024-02-10T09:00:00Z"),
  },
  {
    id: "art-4",
    title: "Panduan Budaya Osing untuk Wisatawan",
    description: "Kenali lebih dekat kearifan lokal suku Osing Banyuwangi",
    categoryId: "cat-2",
    category: mockCategories[1],
    readTime: "10 min",
    author: "Ratna Sari",
    content: `# Budaya Osing: Warisan Leluhur Banyuwangi

Suku Osing adalah penduduk asli Banyuwangi dengan kebudayaan yang unik dan khas.

## Sejarah Singkat

Suku Osing merupakan keturunan dari Kerajaan Blambangan yang bertahan di ujung timur Pulau Jawa.

## Seni dan Tradisi

### Tari Gandrung

Tari Gandrung adalah tarian tradisional yang menjadi ikon Banyuwangi. Tarian ini biasanya dibawakan sebagai bentuk rasa syukur setelah panen.

### Bahasa Osing

Bahasa Osing memiliki dialek khas yang berbeda dengan bahasa Jawa standar.`,
    published: true,
    publishedAt: new Date("2024-01-20T12:00:00Z"),
    slug: "budaya-osing",
    createdAt: new Date("2024-01-15T10:00:00Z"),
    updatedAt: new Date("2024-01-20T12:00:00Z"),
  },
];

// Helper functions for mock API simulation
export const getMockArticleById = (id: string): Article | undefined => {
  return mockArticles.find((a) => a.id === id);
};

export const getMockArticlesByStatus = (published?: boolean): Article[] => {
  if (published === undefined) return mockArticles;
  return mockArticles.filter((a) => a.published === published);
};

export const searchMockArticles = (query: string): Article[] => {
  const q = query.toLowerCase();
  return mockArticles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q)
  );
};

// Destination helper functions
export const getMockDestinationById = (id: string): Destination | undefined => {
  return mockDestinations.find((d) => d.id === id);
};

export const getMockDestinationsByStatus = (published?: boolean): Destination[] => {
  if (published === undefined) return mockDestinations;
  return mockDestinations.filter((d) => d.published === published);
};

export const searchMockDestinations = (query: string): Destination[] => {
  const q = query.toLowerCase();
  return mockDestinations.filter(
    (d) =>
      d.title.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q)
  );
};

// Package helper functions
export const getMockPackageById = (id: string): Package | undefined => {
  return mockTourPackages.find((p) => p.id === id);
};

export const getMockPackagesByStatus = (published?: boolean): Package[] => {
  if (published === undefined) return mockTourPackages;
  return mockTourPackages.filter((p) => p.published === published);
};

export const searchMockPackages = (query: string): Package[] => {
  const q = query.toLowerCase();
  return mockTourPackages.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category?.name.toLowerCase().includes(q)
  );
};

// Simulated API delay
export const simulateApiDelay = (ms: number = 800): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

// ============================================
// ACTIVITY LOG
// ============================================

export const mockActivityLogs: ActivityLog[] = [
  {
    id: "act-1",
    action: "published",
    entityType: "destination",
    entityId: "dest-1",
    entityName: "Kawah Ijen",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: "act-2",
    action: "updated",
    entityType: "article",
    entityId: "art-2",
    entityName: "10 Hidangan Lokal Terbaik di Banyuwangi",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
  },
  {
    id: "act-3",
    action: "created",
    entityType: "article",
    entityId: "art-4",
    entityName: "Panduan Budaya Osing untuk Wisatawan",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: "act-4",
    action: "published",
    entityType: "destination",
    entityId: "dest-2",
    entityName: "Pantai Pulau Merah",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
  },
  {
    id: "act-5",
    action: "created",
    entityType: "package",
    entityId: "pkg-1",
    entityName: "Ijen Midnight Tour",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000), // 3 days ago
  },
  {
    id: "act-6",
    action: "updated",
    entityType: "package",
    entityId: "pkg-2",
    entityName: "Baluran Safari Experience",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000), // 4 days ago
  },
  {
    id: "act-7",
    action: "published",
    entityType: "article",
    entityId: "art-1",
    entityName: "Panduan Lengkap Kawah Ijen",
    userId: "user-1",
    user: { name: "Admin" },
    createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000), // 5 days ago
  },
];

// Activity log helper functions
export const getMockActivityLogs = (limit: number = 10): ActivityLog[] => {
  return mockActivityLogs.slice(0, limit);
};

export const getMockActivityLogsByEntityType = (
  entityType: string,
  limit: number = 10
): ActivityLog[] => {
  return mockActivityLogs
    .filter((log) => log.entityType === entityType)
    .slice(0, limit);
};

export const formatActionLabel = (action: ActivityLog["action"]): string => {
  const labels: Record<ActivityLog["action"], string> = {
    created: "Dibuat",
    updated: "Diedit",
    published: "Dipublikasi",
    unpublished: "Draft",
    deleted: "Dihapus",
  };
  return labels[action] || action;
};

export const formatEntityTypeLabel = (
  entityType: ActivityLog["entityType"]
): string => {
  const labels: Record<ActivityLog["entityType"], string> = {
    article: "Artikel",
    destination: "Destinasi",
    package: "Paket Wisata",
    gallery: "Galeri",
    category: "Kategori",
  };
  return labels[entityType] || entityType;
};

export const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins} menit lalu`;
  } else if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  } else if (diffDays === 1) {
    return "Kemarin";
  } else if (diffDays < 7) {
    return `${diffDays} hari lalu`;
  } else {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });
  }
};
