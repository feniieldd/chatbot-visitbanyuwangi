/**
 * ONE-TIME SCRIPT: Upload assets to Supabase Storage
 * Run: bun run scripts/upload-assets.ts
 * Delete after successful upload
 */

import { createClient } from '@supabase/supabase-js'
import { readdir } from 'fs/promises'
import { join } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)
const BUCKET = 'images'

// Mapping files to folders
const fileMapping: Record<string, string> = {
  // destinations
  'baluran.jpg': 'destinations',
  'boom-beach.jpg': 'destinations',
  'pulau-merah.jpg': 'destinations',

  // categories
  'category-beach.jpg': 'categories',
  'category-culinary.jpg': 'categories',
  'category-culture.jpg': 'categories',
  'category-nature.jpg': 'categories',

  // events
  'banyuwangi-festival.jpg': 'events',
  'gandrung-sewu.jpg': 'events',

  // general
  'hero-ijen.jpg': 'general',

  // logos
  'logo-black.png': 'logos',
  'logo-white.png': 'logos',
}

async function uploadFile(filePath: string, folder: string, fileName: string) {
  const file = Bun.file(filePath)
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const storagePath = `${folder}/${fileName}`

  console.log(`  Uploading ${storagePath}...`)

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, {
      upsert: true,
      contentType: fileName.endsWith('.png') ? 'image/png' : 'image/jpeg',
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
}

async function main() {
  console.log('🚀 Starting assets upload to Supabase Storage...\n')

  const assetsPath = join(__dirname, '../assets')
  const files = await readdir(assetsPath)

  let success = 0
  let failed = 0

  for (const file of files) {
    if (!fileMapping[file]) {
      console.log(`⏭️  Skipping: ${file} (no mapping)`)
      continue
    }

    const filePath = join(assetsPath, file)
    const folder = fileMapping[file]

    const result = await uploadFile(filePath, folder, file)
    if (result) {
      success++
    } else {
      failed++
    }
  }

  console.log(`\n${'='.repeat(50)}`)
  console.log(`✅ Success: ${success} | ❌ Failed: ${failed}`)
  console.log(`${'='.repeat(50)}`)

  if (failed === 0) {
    console.log('\n✨ All files uploaded successfully!')
    console.log("🗑️  You can now delete this script: scripts/upload-assets.ts")
  }
}

main().catch(console.error)
