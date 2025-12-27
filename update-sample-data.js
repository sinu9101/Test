/**
 * 수집한 실제 데이터를 js/app.js의 샘플 데이터로 업데이트하는 스크립트
 */

const fs = require('fs');
const path = require('path');

function updateSampleData() {
    console.log('🔄 샘플 데이터 업데이트 시작...');
    
    // 실제 데이터 파일 읽기
    const realDataPath = path.join(__dirname, 'real-price-data.json');
    
    if (!fs.existsSync(realDataPath)) {
        console.error('❌ real-price-data.json 파일이 없습니다. 먼저 collect-real-data.js를 실행하세요.');
        return;
    }
    
    const realData = JSON.parse(fs.readFileSync(realDataPath, 'utf-8'));
    console.log(`📊 실제 데이터 ${realData.length}개 로드 완료`);
    
    // js/app.js 파일 읽기
    const appJsPath = path.join(__dirname, 'js', 'app.js');
    let appJsContent = fs.readFileSync(appJsPath, 'utf-8');
    
    // 실제 데이터를 JavaScript 배열 형식으로 변환
    const date = new Date().toISOString().split('T')[0];
    const sampleDataArray = realData.map(item => {
        return `        { itemName: '${item.itemName.replace(/'/g, "\\'")}', unit: '${item.unit.replace(/'/g, "\\'")}', grade: '${item.grade}', price: ${item.price}, date: date }`;
    }).join(',\n');
    
    // getSampleData 함수 내부의 sampleItems 배열을 찾아서 교체
    // 정규식으로 sampleItems 배열 부분 찾기
    const arrayStartPattern = /const sampleItems = \[/;
    const arrayEndPattern = /^\s*\];/m;
    
    // 배열 시작 위치 찾기
    const startMatch = appJsContent.match(arrayStartPattern);
    if (!startMatch) {
        console.error('❌ sampleItems 배열을 찾을 수 없습니다.');
        return;
    }
    
    const startIndex = startMatch.index + startMatch[0].length;
    
    // 배열 끝 위치 찾기 (다음 ]; 찾기)
    let endIndex = startIndex;
    let braceCount = 1;
    let inString = false;
    let stringChar = '';
    
    for (let i = startIndex; i < appJsContent.length; i++) {
        const char = appJsContent[i];
        const nextChar = appJsContent[i + 1];
        
        if (!inString && (char === '"' || char === "'")) {
            inString = true;
            stringChar = char;
        } else if (inString && char === stringChar && appJsContent[i - 1] !== '\\') {
            inString = false;
        } else if (!inString) {
            if (char === '[') braceCount++;
            if (char === ']' && nextChar === ';') {
                braceCount--;
                if (braceCount === 0) {
                    endIndex = i;
                    break;
                }
            }
        }
    }
    
    // 배열 내용 교체
    const beforeArray = appJsContent.substring(0, startIndex);
    const afterArray = appJsContent.substring(endIndex);
    const newContent = beforeArray + '\n' + sampleDataArray + '\n' + afterArray;
    
    // 백업 파일 생성
    const backupPath = appJsPath + '.backup';
    fs.writeFileSync(backupPath, appJsContent, 'utf-8');
    console.log(`💾 백업 파일 생성: ${backupPath}`);
    
    // 새 내용 저장
    fs.writeFileSync(appJsPath, newContent, 'utf-8');
    console.log(`✅ 샘플 데이터 업데이트 완료!`);
    console.log(`📝 ${realData.length}개의 실제 데이터가 반영되었습니다.`);
}

if (require.main === module) {
    updateSampleData();
}

module.exports = { updateSampleData };

