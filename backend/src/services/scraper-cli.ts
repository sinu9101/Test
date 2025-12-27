// CLI에서 직접 실행 가능한 스크래퍼
import { scrapeTodayPrices } from './scraper';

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

