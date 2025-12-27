import cron from 'node-cron';
import { scrapeTodayPrices } from './scraper';

/**
 * 매일 오전 9시에 가격 데이터를 수집하는 스케줄러를 설정합니다.
 */
export function setupScheduler(): void {
  // 매일 오전 9시 실행 (0 9 * * *)
  cron.schedule('0 9 * * *', async () => {
    console.log('⏰ 스케줄러 실행: 가격 데이터 수집 시작');
    try {
      await scrapeTodayPrices();
    } catch (error) {
      console.error('스케줄러 실행 중 오류:', error);
    }
  });

  console.log('✅ 스케줄러가 설정되었습니다. (매일 오전 9시)');
}

