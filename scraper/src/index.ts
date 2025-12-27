import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// 환경 변수 로드
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../backend/.env') });

// 백엔드의 scraper 서비스 사용
// 주의: TypeScript 컴파일 후 실행해야 합니다
async function main() {
  try {
    // 동적 import로 백엔드 서비스 사용
    const { scrapeTodayPrices } = await import('../../backend/src/services/scraper');
    console.log('🚀 데이터 수집 시작...');
    await scrapeTodayPrices();
    console.log('✅ 데이터 수집 완료');
    process.exit(0);
  } catch (error) {
    console.error('❌ 데이터 수집 실패:', error);
    console.log('💡 팁: 백엔드 디렉토리에서 직접 실행하는 것을 권장합니다.');
    console.log('   cd backend && npm run scrape');
    process.exit(1);
  }
}

main();

async function main() {
  console.log('🚀 데이터 수집 시작...');
  try {
    await scrapeTodayPrices();
    console.log('✅ 데이터 수집 완료');
    process.exit(0);
  } catch (error) {
    console.error('❌ 데이터 수집 실패:', error);
    process.exit(1);
  }
}

main();

