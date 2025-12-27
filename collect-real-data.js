/**
 * 가락시장 사이트에서 실제 가격 데이터를 수집하는 스크립트
 * 수집한 데이터를 JSON 파일로 저장하여 샘플 데이터로 사용
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// 최근 영업일 날짜 계산 (일요일 제외)
function getRecentBusinessDate() {
    const today = new Date();
    let date = new Date(today);
    
    // 일요일이면 토요일로 변경
    if (date.getDay() === 0) {
        date.setDate(date.getDate() - 1);
    }
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
}

async function scrapeGarakMarketData() {
    console.log('🚀 가락시장 데이터 수집 시작...');
    
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
        const page = await browser.newPage();
        const date = getRecentBusinessDate();
        const url = `https://www.garakprice.com/?date=${date}`;
        
        console.log(`📅 날짜: ${date}`);
        console.log(`🔗 URL: ${url}`);
        
        await page.goto(url, { 
            waitUntil: 'networkidle2', 
            timeout: 60000 
        });

        // 페이지 로딩 대기
        await page.waitForTimeout(3000);

        // 테이블 데이터 추출
        const prices = await page.evaluate(() => {
            const priceRows = [];
            
            // 테이블 찾기 (다양한 선택자 시도)
            let table = document.querySelector('table');
            if (!table) {
                table = document.querySelector('.price-table');
            }
            if (!table) {
                table = document.querySelector('#priceTable');
            }
            
            if (!table) {
                console.error('테이블을 찾을 수 없습니다.');
                return priceRows;
            }
            
            const rows = table.querySelectorAll('tbody tr, tr');
            
            rows.forEach((row) => {
                const cells = row.querySelectorAll('td, th');
                if (cells.length >= 4) {
                    const itemName = cells[0]?.textContent?.trim() || '';
                    const unit = cells[1]?.textContent?.trim() || '';
                    const grade = cells[2]?.textContent?.trim() || '';
                    const priceText = cells[3]?.textContent?.trim() || '';
                    
                    // 가격에서 쉼표 제거 후 숫자로 변환
                    const price = parseInt(priceText.replace(/,/g, ''), 10);
                    
                    if (itemName && unit && grade && !isNaN(price)) {
                        priceRows.push({
                            itemName,
                            unit,
                            grade,
                            price
                        });
                    }
                }
            });
            
            return priceRows;
        });

        console.log(`✅ ${prices.length}개의 가격 데이터 수집 완료`);
        
        // JSON 파일로 저장
        const outputPath = path.join(__dirname, 'real-price-data.json');
        fs.writeFileSync(outputPath, JSON.stringify(prices, null, 2), 'utf-8');
        
        console.log(`💾 데이터 저장 완료: ${outputPath}`);
        console.log(`\n📊 수집된 데이터 샘플 (처음 5개):`);
        prices.slice(0, 5).forEach((item, index) => {
            console.log(`  ${index + 1}. ${item.itemName} - ${item.unit} - ${item.grade} - ${item.price.toLocaleString()}원`);
        });
        
        return prices;
    } catch (error) {
        console.error('❌ 데이터 수집 중 오류 발생:', error);
        throw error;
    } finally {
        await browser.close();
    }
}

// 스크립트 실행
if (require.main === module) {
    scrapeGarakMarketData()
        .then(() => {
            console.log('\n✨ 데이터 수집 완료!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ 오류:', error);
            process.exit(1);
        });
}

module.exports = { scrapeGarakMarketData };

