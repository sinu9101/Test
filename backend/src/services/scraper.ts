import puppeteer from 'puppeteer';
import { PrismaClient } from '@prisma/client';
import { ScrapedPrice } from '../types';

const prisma = new PrismaClient();

/**
 * 가락시장 사이트에서 가격 데이터를 수집합니다.
 * @param date 수집할 날짜 (YYYY-MM-DD 형식)
 */
export async function scrapePrices(date: string): Promise<ScrapedPrice[]> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    
    // 사이트 접속
    const url = `https://www.garakprice.com/?date=${date}`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // 가격 데이터 추출
    const prices = await page.evaluate(() => {
      const priceRows: ScrapedPrice[] = [];
      
      // 테이블에서 데이터 추출 (실제 사이트 구조에 맞게 수정 필요)
      const rows = document.querySelectorAll('table tbody tr');
      
      rows.forEach((row) => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 5) {
          const itemName = cells[0]?.textContent?.trim() || '';
          const unit = cells[1]?.textContent?.trim() || '';
          const grade = cells[2]?.textContent?.trim() as '특' | '상' | '중' | '하';
          const priceText = cells[3]?.textContent?.trim() || '';
          const dateText = cells[4]?.textContent?.trim() || '';

          // 가격에서 쉼표 제거 후 숫자로 변환
          const price = parseInt(priceText.replace(/,/g, ''), 10);

          if (itemName && unit && grade && !isNaN(price) && dateText) {
            // 날짜 파싱 (MM/DD 형식)
            const [month, day] = dateText.split('/');
            const currentYear = new Date().getFullYear();
            const date = new Date(currentYear, parseInt(month, 10) - 1, parseInt(day, 10));

            priceRows.push({
              itemName,
              unit,
              grade,
              price,
              date,
            });
          }
        }
      });

      return priceRows;
    });

    return prices;
  } finally {
    await browser.close();
  }
}

/**
 * 수집한 데이터를 데이터베이스에 저장합니다.
 */
export async function savePrices(prices: ScrapedPrice[]): Promise<void> {
  for (const priceData of prices) {
    try {
      // 품목 찾기 또는 생성
      let item = await prisma.item.findFirst({
        where: {
          name: priceData.itemName.split(' ')[0], // 기본 품목명 추출
        },
      });

      if (!item) {
        item = await prisma.item.create({
          data: {
            name: priceData.itemName.split(' ')[0],
            category: null, // 필요시 카테고리 분류 로직 추가
          },
        });
      }

      // 가격 데이터 저장 (중복 체크)
      await prisma.price.upsert({
        where: {
          itemName_unit_grade_date: {
            itemName: priceData.itemName,
            unit: priceData.unit,
            grade: priceData.grade,
            date: priceData.date,
          },
        },
        update: {
          price: priceData.price,
        },
        create: {
          itemId: item.id,
          itemName: priceData.itemName,
          unit: priceData.unit,
          grade: priceData.grade,
          price: priceData.price,
          date: priceData.date,
        },
      });
    } catch (error) {
      console.error(`Error saving price for ${priceData.itemName}:`, error);
    }
  }
}

/**
 * 오늘 날짜의 가격 데이터를 수집하고 저장합니다.
 */
export async function scrapeTodayPrices(): Promise<void> {
  const today = new Date();
  const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  
  console.log(`📊 ${dateString} 가격 데이터 수집 시작...`);
  
  try {
    const prices = await scrapePrices(dateString);
    console.log(`✅ ${prices.length}개의 가격 데이터 수집 완료`);
    
    await savePrices(prices);
    console.log(`💾 데이터베이스 저장 완료`);
  } catch (error) {
    console.error('❌ 데이터 수집 중 오류 발생:', error);
    throw error;
  }
}

