/**
 * Seed Data
 * NO id fields - Prisma will generate them via @default(uuid())
 */

import { storageUrl } from './types';

// ============================================
// DESTINATION CATEGORIES
// ============================================

export const destinationCategories = [
  {
    name: 'Pantai',
    description: 'Keindahan pantai di Banyuwangi dengan pasir putih dan ombak yang menakjubkan',
    imageUrl: storageUrl('categories/category-beach.jpg'),
  },
  {
    name: 'Gunung',
    description: 'Destinasi pendakian dan pegunungan dengan pemandangan yang spektakuler',
    imageUrl: storageUrl('categories/category-nature.jpg'),
  },
  {
    name: 'Air Terjun',
    description: 'Air terjun yang memukau dengan aliran air yang jernih dan segar',
    imageUrl: storageUrl('categories/category-nature.jpg'),
  },
  {
    name: 'Budaya',
    description: 'Situs budaya dan sejarah yang memperkaya wawasan tentang Banyuwangi',
    imageUrl: storageUrl('categories/category-culture.jpg'),
  },
];

// ============================================
// PACKAGE CATEGORIES
// ============================================

export const packageCategories = [
  {
    name: 'Opentrip',
    description: 'Perjalanan gabungan dengan wisatawan lain untuk pengalaman yang lebih hemat',
    imageUrl: storageUrl('categories/open-trip.jpg'),
  },
  {
    name: 'Opentrip Private Trip One Day',
    description: 'Perjalanan private satu hari penuh menjelajahi keindahan Banyuwangi',
    imageUrl: storageUrl('categories/one-day-trip.jpg'),
  },
  {
    name: 'Opentrip Private 2 Day 1 Night',
    description: 'Paket perjalanan private 2 hari 1 malam dengan pengalaman yang lebih lengkap',
    imageUrl: storageUrl('categories/2d1n-trip.jpg'),
  },
  {
    name: 'Opentrip Private 3 Day 2 Night',
    description: 'Paket perjalanan private 3 hari 2 malam untuk eksplorasi mendalam Banyuwangi',
    imageUrl: storageUrl('categories/3d2n-trip.jpg'),
  },
];

// ============================================
// ARTICLE CATEGORIES
// ============================================

export const articleCategories = [
  { name: 'Travel Tips' },
  { name: 'Culture' },
  { name: 'Nature' },
  { name: 'Food' },
  { name: 'Events' },
];

// ============================================
// GALLERY CATEGORIES
// ============================================

export const galleryCategories = [
  { name: 'Alam' },
  { name: 'Budaya' },
  { name: 'Kuliner' },
  { name: 'Wisatawan' },
];

// ============================================
// DESTINATIONS
// ============================================

export const destinations = [
  {
    title: 'Kawah Ijen',
    description: 'Gunung berapi terkenal dengan fenomena blue fire yang memukau',
    categoryName: 'Gunung',
    location: 'Kecamatan Licin, Banyuwangi',
    imageUrl: storageUrl('general/hero-ijen.jpg'),
    content: `# Kawah Ijen

Kawah Ijen adalah salah satu keajaiban alam paling menakjubkan di Indonesia.`,
    published: true,
  },
  {
    title: 'Pantai Pulau Merah',
    description: 'Pantai dengan pasir merah yang unik dan ombak yang menantang untuk berselancar',
    categoryName: 'Pantai',
    location: 'Kecamatan Sumberagung, Banyuwangi',
    imageUrl: storageUrl('destinations/pulau-merah.jpg'),
    content: `# Pantai Pulau Merah`,
    published: true,
  },
  {
    title: 'Taman Nasional Baluran',
    description: 'Africa van Java - savana luas dengan satwa liar yang menakjubkan',
    categoryName: 'Budaya',
    location: 'Kecamatan Banyuputih, Banyuwangi',
    imageUrl: storageUrl('destinations/baluran.jpg'),
    content: `# Taman Nasional Baluran`,
    published: true,
  },
  {
    title: 'Pantai Plengkung',
    description: 'Salah satu surfing spot terbaik di dunia dengan ombak legendaris',
    categoryName: 'Pantai',
    location: 'Taman Nasional Alas Purwo, Banyuwangi',
    imageUrl: storageUrl('destinations/boom-beach.jpg'),
    content: `# Pantai Plengkung`,
    published: true,
  },
];

// ============================================
// PACKAGES
// ============================================

export const packages = [
  // ========== Opentrip ==========
  {
    title: 'DJAWATAN BALURAN With JEEP EXPERIENCE',
    description: 'Explore Djawatan forest and Baluran savanna with Jeep experience',
    categoryName: 'Opentrip',
    duration: '1 Hari',
    price: 450000,
    priceDisplay: 'Rp 450.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-djawatan-baluran.png'),
    content: `# DJAWATAN BALURAN With JEEP EXPERIENCE`,
    published: true,
  },
  {
    title: 'Opentrip Kawah Ijen Only',
    description: 'Experience the famous blue fire at Kawah Ijen crater',
    categoryName: 'Opentrip',
    duration: '1 Hari',
    price: 335000,
    priceDisplay: 'Rp 335.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-kawahijen.png'),
    content: `# Opentrip Kawah Ijen Only`,
    published: true,
  },
  {
    title: 'Opentrip Kawah Ijen & Baluran',
    description: 'Combined trip to Kawah Ijen blue fire and Baluran savanna',
    categoryName: 'Opentrip',
    duration: '1 Hari',
    price: 550000,
    priceDisplay: 'Rp 550.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-kawahijen-baluran.png'),
    content: `# Opentrip Kawah Ijen & Baluran`,
    published: true,
  },
  {
    title: 'Opentrip Green Island Spott Wediireng',
    description: 'Explore Green Island and Spott Wediireng',
    categoryName: 'Opentrip',
    duration: '1 Hari',
    price: 400000,
    priceDisplay: 'Rp 400.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-greenisland-spott-wediireng.png'),
    content: `# Opentrip Green Island Spott Wediireng`,
    published: true,
  },
  {
    title: 'Opentrip Menjangan & Tabuhan',
    description: 'Snorkeling adventure at Menjangan and Tabuhan islands',
    categoryName: 'Opentrip',
    duration: '1 Hari',
    price: 295000,
    priceDisplay: 'Rp 295.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-menjangan-tabuhan.png'),
    content: `# Opentrip Menjangan & Tabuhan`,
    published: true,
  },
  {
    title: 'Opentrip 3D2N',
    description: '3 days 2 nights complete Banyuwangi adventure',
    categoryName: 'Opentrip',
    duration: '3 Hari 2 Malam',
    price: 1200000,
    priceDisplay: 'Rp 1.200.000',
    imageUrl: storageUrl('packages/opentrip/opentrip-3d2n.png'),
    content: `# Opentrip 3D2N`,
    published: true,
  },

  // ========== Opentrip Private Trip One Day ==========
  {
    title: 'Private Trip One Day A',
    description: 'Private trip one day package A',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 750000,
    priceDisplay: 'Rp 750.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-A.png'),
    content: `# Private Trip One Day A`,
    published: true,
  },
  {
    title: 'Private Trip One Day B',
    description: 'Private trip one day package B',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 850000,
    priceDisplay: 'Rp 850.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-B.png'),
    content: `# Private Trip One Day B`,
    published: true,
  },
  {
    title: 'Private Trip One Day C',
    description: 'Private trip one day package C',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 900000,
    priceDisplay: 'Rp 900.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-C.png'),
    content: `# Private Trip One Day C`,
    published: true,
  },
  {
    title: 'Private Trip One Day D',
    description: 'Private trip one day package D',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 800000,
    priceDisplay: 'Rp 800.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-D.png'),
    content: `# Private Trip One Day D`,
    published: true,
  },
  {
    title: 'Private Trip One Day E',
    description: 'Private trip one day package E',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 700000,
    priceDisplay: 'Rp 700.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-E.png'),
    content: `# Private Trip One Day E`,
    published: true,
  },
  {
    title: 'Private Trip One Day F',
    description: 'Private trip one day package F',
    categoryName: 'Opentrip Private Trip One Day',
    duration: '1 Hari',
    price: 650000,
    priceDisplay: 'Rp 650.000',
    imageUrl: storageUrl('packages/private-1d/oneday-trip-F.png'),
    content: `# Private Trip One Day F`,
    published: true,
  },

  // ========== Opentrip Private 2 Day 1 Night ==========
  {
    title: 'Private Trip 2D1N A',
    description: 'Private trip 2 days 1 night package A',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1500000,
    priceDisplay: 'Rp 1.500.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nA.png'),
    content: `# Private Trip 2D1N A`,
    published: true,
  },
  {
    title: 'Private Trip 2D1N B',
    description: 'Private trip 2 days 1 night package B',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1600000,
    priceDisplay: 'Rp 1.600.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nB.png'),
    content: `# Private Trip 2D1N B`,
    published: true,
  },
  {
    title: 'Private Trip 2D1N C',
    description: 'Private trip 2 days 1 night package C',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1750000,
    priceDisplay: 'Rp 1.750.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nC.png'),
    content: `# Private Trip 2D1N C`,
    published: true,
  },
  {
    title: 'Private Trip 2D1N D',
    description: 'Private trip 2 days 1 night package D',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1400000,
    priceDisplay: 'Rp 1.400.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nD.png'),
    content: `# Private Trip 2D1N D`,
    published: true,
  },
  {
    title: 'Private Trip 2D1N E',
    description: 'Private trip 2 days 1 night package E',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1550000,
    priceDisplay: 'Rp 1.550.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nE.png'),
    content: `# Private Trip 2D1N E`,
    published: true,
  },
  {
    title: 'Private Trip 2D1N F',
    description: 'Private trip 2 days 1 night package F',
    categoryName: 'Opentrip Private 2 Day 1 Night',
    duration: '2 Hari 1 Malam',
    price: 1300000,
    priceDisplay: 'Rp 1.300.000',
    imageUrl: storageUrl('packages/private-2d1n/privatetrip-2d1nF.png'),
    content: `# Private Trip 2D1N F`,
    published: true,
  },

  // ========== Opentrip Private 3 Day 2 Night ==========
  {
    title: 'Private Trip 3D2N A',
    description: 'Private trip 3 days 2 nights package A',
    categoryName: 'Opentrip Private 3 Day 2 Night',
    duration: '3 Hari 2 Malam',
    price: 2200000,
    priceDisplay: 'Rp 2.200.000',
    imageUrl: storageUrl('packages/private-3d2n/private-trip-3d2nA.png'),
    content: `# Private Trip 3D2N A`,
    published: true,
  },
  {
    title: 'Private Trip 3D2N B',
    description: 'Private trip 3 days 2 nights package B',
    categoryName: 'Opentrip Private 3 Day 2 Night',
    duration: '3 Hari 2 Malam',
    price: 2400000,
    priceDisplay: 'Rp 2.400.000',
    imageUrl: storageUrl('packages/private-3d2n/private-trip-3d2nB.png'),
    content: `# Private Trip 3D2N B`,
    published: true,
  },
  {
    title: 'Private Trip 3D2N C',
    description: 'Private trip 3 days 2 nights package C',
    categoryName: 'Opentrip Private 3 Day 2 Night',
    duration: '3 Hari 2 Malam',
    price: 2000000,
    priceDisplay: 'Rp 2.000.000',
    imageUrl: storageUrl('packages/private-3d2n/private-trip-3d2nC.png'),
    content: `# Private Trip 3D2N C`,
    published: true,
  },
];

// ============================================
// ARTICLES
// ============================================

export const articles = [
  {
    title: 'Panduan Lengkap Menjelajahi Kawah Ijen',
    description: 'Semua yang perlu Anda ketahui sebelum mendaki gunung berapi terkenal di Banyuwangi',
    categoryName: 'Travel Tips',
    readTime: '8 min',
    author: 'Sarah Wijaya',
    coverImage: storageUrl('general/hero-ijen.jpg'),
    content: `# Menjelajahi Keindahan Kawah Ijen`,
    published: true,
    publishedAt: new Date('2024-01-15T08:00:00Z'),
  },
];

// ============================================
// GALLERY ITEMS
// ============================================

export const galleryItems = [
  {
    url: storageUrl('general/hero-ijen.jpg'),
    title: 'Blue Fire Kawah Ijen',
    description: 'Fenomena api biru yang unik di kawah Ijen',
    categoryName: 'Alam',
    order: 1,
  },
  {
    url: storageUrl('destinations/pulau-merah.jpg'),
    title: 'Pantai Pulau Merah',
    description: 'Pantai dengan pasir merah yang memukau',
    categoryName: 'Alam',
    order: 2,
  },
];

// ============================================
// ACTIVITY LOGS
// ============================================

export const activityLogs = [
  {
    action: 'published' as const,
    entityType: 'destination' as const,
    entityName: 'Kawah Ijen',
    destinationName: 'Kawah Ijen',
  },
];
