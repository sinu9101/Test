# 농수산물 단가 - HTML 버전

가락동농수산물시장 사이트(https://www.garakprice.com/)와 비슷한 구조의 HTML 정적 웹사이트입니다.

## 파일 구조

```
농수산물/
├── index.html          # 메인 페이지 (단일 페이지)
├── css/
│   └── style.css      # 스타일시트
└── js/
    └── app.js         # JavaScript 로직
```

## 주요 기능

1. **품목별 검색** - 가나다 순 알파벳 네비게이션
2. **검색 기능** - 품목명으로 검색
3. **인기 검색어** - 자주 검색되는 품목 표시
4. **날짜별 조회** - 특정 날짜의 가격 정보 조회
5. **가격 테이블** - 품목명, 기준단위, 등급, 평균가, 날짜 표시
6. **엑셀 다운로드** - CSV 형식으로 다운로드

## 실행 방법

### 방법 1: 브라우저에서 직접 열기
1. `index.html` 파일을 더블클릭
2. 브라우저에서 열림

### 방법 2: 로컬 서버 사용 (권장)

#### Python 사용
```bash
python -m http.server 8000
```
브라우저에서 http://localhost:8000 접속

#### Node.js http-server 사용
```bash
npm install -g http-server
http-server -p 8000
```

#### VS Code Live Server
- VS Code에서 `index.html` 우클릭
- "Open with Live Server" 선택

## 현재 상태

- ✅ HTML 구조 완성
- ✅ CSS 스타일링 완성
- ✅ JavaScript 기본 기능 구현
- ⚠️ 샘플 데이터 사용 중 (실제 API 연동 필요)

## 실제 데이터 연동 방법

`js/app.js`의 `getSampleData()` 함수를 실제 API 호출로 변경:

```javascript
function loadPrices(itemName) {
    const date = $('#datePicker').val();
    
    // API 호출
    $.ajax({
        url: 'http://localhost:3001/api/prices',
        method: 'GET',
        data: {
            date: date,
            itemName: itemName
        },
        success: function(response) {
            if (response.success) {
                window.currentPriceData = response.data;
                renderTable(response.data);
                updateTableTitle(date);
            }
        },
        error: function() {
            alert('데이터를 불러오는 중 오류가 발생했습니다.');
        }
    });
}
```

## 디자인 특징

- 원본 사이트와 유사한 레이아웃
- 깔끔한 테이블 디자인
- 반응형 디자인 (모바일 지원)
- 직관적인 네비게이션

## 브라우저 호환성

- Chrome (최신)
- Firefox (최신)
- Edge (최신)
- Safari (최신)
- 모바일 브라우저

## 라이브러리

- **jQuery 3.7.1** (CDN) - DOM 조작 및 이벤트 처리

## 향후 개선 사항

1. 실제 백엔드 API 연동
2. 데이터 캐싱 기능
3. 페이지네이션 추가
4. 정렬 기능 강화
5. 그래프 시각화 추가

