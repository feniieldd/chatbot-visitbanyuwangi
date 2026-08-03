/**
 * Download category images from Unsplash and upload to Supabase Storage
 * Run: bun run scripts/upload-category-images.ts
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)
const BUCKET = 'images'

// Category images to download from Unsplash
const categoryImages = [
  {
    filename: 'open-trip.jpg',
    folder: 'categories',
    unsplashUrl: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=1200&q=80', // Group of people hiking
  },
  {
    filename: 'one-day-trip.jpg',
    folder: 'categories',
    unsplashUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80', // Mountain sunrise
  },
  {
    filename: '2d1n-trip.jpg',
    folder: 'categories',
    unsplashUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1200&q=80', // Camping tent at night
  },
  {
    filename: '3d2n-trip.jpg',
    folder: 'categories',
    unsplashUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80', // Backpacking journey
  },
]

async function downloadAndUpload(image: { filename: string; folder: string; unsplashUrl: string }) {
  const { filename, folder, unsplashUrl } = image
  const storagePath = `${folder}/${filename}`

  console.log(`📥 Downloading ${filename} from Unsplash...`)

  try {
    // Download from Unsplash
    const response = await fetch(unsplashUrl)
    if (!response.ok) {
      throw new Error(`Failed to download: ${response.statusText}`)
    }

    const buffer = Buffer.from(await response.arrayBuffer())

    // Upload to Supabase Storage
    console.log(`  📤 Uploading to ${storagePath}...`)

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, {
        upsert: true,
        contentType: 'image/jpeg',
      })

    if (error) {
      console.error(`    ❌ Error: ${error.message}`)
      return false
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath)

    console.log(`    ✅ ${publicUrl}`)
    return true
  } catch (err) {
    console.error(`    ❌ Error: ${err}`)
    return false
  }
}

async function main() {
  console.log('🚀 Starting category images upload from Unsplash to Supabase Storage...\n')

  let success = 0
  let failed = 0

  for (const image of categoryImages) {
    const result = await downloadAndUpload(image)
    if (result) {
      success++
    } else {
      failed++
    }
    console.log()
  }

  console.log(`${'='.repeat(50)}`)
  console.log(`✅ Success: ${success} | ❌ Failed: ${failed}`)
  console.log(`${'='.repeat(50)}`)

  if (failed === 0) {
    console.log('\n✨ All category images uploaded successfully!')
    console.log('🗑️  You can now delete this script: scripts/upload-category-images.ts')
  }
}

main().catch(console.error)
