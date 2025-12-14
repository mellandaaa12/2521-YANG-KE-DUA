/**
 * Debug Helper for PDF Preview Issues
 * Run this in browser console to diagnose file storage and preview problems
 */

export function diagnoseFileStorage() {
  console.log('🔍 PDF Preview Debug Diagnostic\n');
  console.log('=' .repeat(70));
  
  // 1. Check queez_materials
  console.log('\n📋 1. Checking queez_materials...');
  const materialsRaw = localStorage.getItem('queez_materials');
  if (!materialsRaw) {
    console.log('   ❌ queez_materials is empty');
  } else {
    try {
      const materials = JSON.parse(materialsRaw);
      console.log(`   ✅ Found ${materials.length} materials`);
      materials.forEach((m: any, i: number) => {
        console.log(`\n   Material ${i + 1}: ${m.id}`);
        console.log(`     Title: ${m.title}`);
        console.log(`     FileType: ${m.fileType}`);
        if (m.fileUrl) {
          console.log(`     FileURL Type: ${m.fileUrl.startsWith('data:') ? 'base64 data URI' : m.fileUrl.startsWith('local:') ? 'local marker' : 'remote URL'}`);
          console.log(`     FileURL Length: ${m.fileUrl.length} chars`);
          if (m.fileUrl.startsWith('local:')) {
            const key = m.fileUrl.split(':')[1];
            console.log(`     Local Marker Key: ${key}`);
          } else {
            console.log(`     FileURL Start: ${m.fileUrl.substring(0, 80)}...`);
          }
        } else {
          console.log(`     ⚠️ FileURL: undefined (file data must be in queez_material_files)`);
        }
      });
    } catch (err) {
      console.error('   ❌ Error parsing queez_materials:', err);
    }
  }

  // 2. Check queez_material_files
  console.log('\n\n📁 2. Checking queez_material_files (separate file storage)...');
  const filesRaw = localStorage.getItem('queez_material_files');
  if (!filesRaw) {
    console.log('   ℹ️ queez_material_files is empty (normal if files in main bucket)');
  } else {
    try {
      const filesMap = JSON.parse(filesRaw);
      const keys = Object.keys(filesMap);
      console.log(`   ✅ Found ${keys.length} files stored locally`);
      keys.forEach(key => {
        const data = filesMap[key];
        const size = data.length;
        const sizeKB = (size / 1024).toFixed(2);
        const dataType = data.startsWith('data:') ? 'data URI' : 'unknown';
        console.log(`     - ${key}: ${dataType}, ${sizeKB} KB`);
      });
    } catch (err) {
      console.error('   ❌ Error parsing queez_material_files:', err);
    }
  }

  // 3. Check localStorage usage
  console.log('\n\n💾 3. LocalStorage Usage...');
  let totalSize = 0;
  const items = Object.keys(localStorage);
  items.forEach(key => {
    const value = localStorage.getItem(key);
    const size = value?.length || 0;
    totalSize += size;
    const sizeKB = (size / 1024).toFixed(2);
    console.log(`   ${key}: ${sizeKB} KB`);
  });
  const totalMB = (totalSize / 1024 / 1024).toFixed(2);
  console.log(`   ────────────────────────────`);
  console.log(`   Total: ${totalMB} MB`);
  console.log(`   Limit: ~5 MB (typical browser limit)`);
  if (parseFloat(totalMB) > 4.5) {
    console.warn('   ⚠️ WARNING: LocalStorage is nearly full! This may cause write failures.');
  }

  // 4. Connection test
  console.log('\n\n🌐 4. Supabase Connection Test...');
  const supabaseUrl = localStorage.getItem('SUPABASE_URL');
  const supabaseKey = localStorage.getItem('SUPABASE_ANON_KEY');
  if (supabaseUrl && supabaseKey) {
    console.log('   ✅ Supabase configuration found');
    console.log(`     URL: ${supabaseUrl.substring(0, 50)}...`);
  } else {
    console.log('   ℹ️ No Supabase configuration (app may be using local mode only)');
  }

  // 5. Test FilePreview URL resolution
  console.log('\n\n🧪 5. Testing FilePreview URL Resolution...');
  const testMaterial = materialsRaw ? JSON.parse(materialsRaw)[0] : null;
  if (testMaterial && testMaterial.fileUrl) {
    console.log(`   Testing material: ${testMaterial.id}`);
    
    if (testMaterial.fileUrl.startsWith('local:')) {
      const key = testMaterial.fileUrl.split(':')[1];
      const filesRawTest = localStorage.getItem('queez_material_files');
      if (filesRawTest) {
        const filesMapTest = JSON.parse(filesRawTest);
        if (filesMapTest[key]) {
          console.log(`   ✅ Local marker resolved: ${key}`);
          console.log(`     Data size: ${(filesMapTest[key].length / 1024).toFixed(2)} KB`);
        } else {
          console.log(`   ❌ Local marker NOT resolved: ${key} not in queez_material_files`);
        }
      }
    } else if (testMaterial.fileUrl.startsWith('data:')) {
      console.log(`   ✅ Base64 data URI present`);
      console.log(`     Size: ${(testMaterial.fileUrl.length / 1024).toFixed(2)} KB`);
    } else {
      console.log(`   ℹ️ Remote URL: ${testMaterial.fileUrl.substring(0, 80)}...`);
    }
  } else {
    console.log('   ℹ️ No materials found to test');
  }

  console.log('\n' + '=' .repeat(70));
  console.log('\n💡 NEXT STEPS:');
  console.log('   1. Check the logs above for any issues');
  console.log('   2. If files show as undefined, they may have been lost');
  console.log('   3. If queez_material_files is empty but should have data, re-upload files');
  console.log('   4. If localStorage is nearly full (>4.5MB), clear old data or optimize');
  console.log('\n');
}

/**
 * Export diagnostic data as JSON for troubleshooting
 */
export function exportDiagnosticData() {
  const diagnostic = {
    timestamp: new Date().toISOString(),
    materialsCount: 0,
    filesCount: 0,
    totalStorageKB: 0,
    materials: [] as any[],
    files: {} as Record<string, string>
  };

  // Materials
  const materialsRaw = localStorage.getItem('queez_materials');
  if (materialsRaw) {
    const materials = JSON.parse(materialsRaw);
    diagnostic.materialsCount = materials.length;
    diagnostic.materials = materials.map((m: any) => ({
      id: m.id,
      title: m.title,
      fileType: m.fileType,
      fileUrl: m.fileUrl ? m.fileUrl.substring(0, 100) : null,
      createdAt: m.createdAt
    }));
  }

  // Files
  const filesRaw = localStorage.getItem('queez_material_files');
  if (filesRaw) {
    const filesMap = JSON.parse(filesRaw);
    diagnostic.filesCount = Object.keys(filesMap).length;
    diagnostic.files = Object.keys(filesMap).reduce((acc: any, key) => {
      const data = filesMap[key];
      acc[key] = {
        type: data.startsWith('data:') ? 'data-uri' : 'unknown',
        size: data.length
      };
      return acc;
    }, {});
  }

  // Total size
  Object.keys(localStorage).forEach(key => {
    const value = localStorage.getItem(key);
    diagnostic.totalStorageKB += (value?.length || 0) / 1024;
  });

  console.log('📊 Diagnostic Data:');
  console.log(JSON.stringify(diagnostic, null, 2));
  return diagnostic;
}

// Make available globally in browser console
declare global {
  interface Window {
    queezDebug?: {
      diagnoseFileStorage: typeof diagnoseFileStorage;
      exportDiagnosticData: typeof exportDiagnosticData;
    };
  }
}

// Expose to window for console access
if (typeof window !== 'undefined') {
  (window as any).queezDebug = {
    diagnoseFileStorage,
    exportDiagnosticData
  };
}
