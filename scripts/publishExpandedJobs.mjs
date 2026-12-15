import { runJobSyncPipeline } from '../src/lib/jobSyncEngine.ts';

async function main() {
  console.log('🚀 Starting broadcast of expanded vacancies (Schools, Corporate, Industry, etc.)');
  const result = await runJobSyncPipeline('manual');
  console.log('\n📊 Result:', JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
