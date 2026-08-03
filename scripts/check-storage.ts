import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nllzzyvbxcznyckwqqlv.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sbHp6eXZieGN6bnlja3dxcWx2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTkzNTI1NiwiZXhwIjoyMDg1NTExMjU2fQ.fJI0UupVWPLH5n9EsLFoLu8LeaJEp0ttC-Wx4Ahswys';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkStorage() {
  console.log('📦 Checking Supabase Storage in detail...\n');

  // Check for "general" folder with full details
  const { data: generalFiles, error: generalError } = await supabase.storage
    .from('images')
    .list('general', { limit: 100 });

  if (generalError) {
    console.error('❌ Error listing "general" folder:', generalError);
    return;
  }

  console.log(`\n   "general" folder raw data (${generalFiles?.length || 0} items):`);
  console.log(JSON.stringify(generalFiles, null, 2));

  // Check file structure
  console.log('\n🔍 Filtering files (without "id" property):');
  const filesOnly = generalFiles?.filter(item => !item.id) || [];
  console.log(`   Files found: ${filesOnly.length}`);
  filesOnly.forEach((file, i) => {
    console.log(`   [${i}] ${file.name}`);
    console.log(`       - id: ${file.id}`);
    console.log(`       - size: ${file.metadata?.size || 0}`);
    console.log(`       - updated_at: ${file.updated_at}`);
  });

  // Test public URL
  if (filesOnly.length > 0) {
    const firstFile = filesOnly[0];
    const { data: urlData } = supabase.storage
      .from('images')
      .getPublicUrl(`general/${firstFile.name}`);
    console.log(`\n🔗 Test Public URL: ${urlData.publicUrl}`);

    // Try to fetch the image
    console.log('\n🌐 Testing URL accessibility...');
    try {
      const response = await fetch(urlData.publicUrl, { method: 'HEAD' });
      console.log(`   Status: ${response.status}`);
      console.log(`   Content-Type: ${response.headers.get('content-type')}`);
    } catch (err) {
      console.error(`   Error: ${err}`);
    }
  }
}

checkStorage().catch(console.error);
