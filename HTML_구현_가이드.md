# HTML/CSS/JavaScript/jQuery 구현 가이드

## 프로젝트 구조

```
농수산물/
├── public/                 # 정적 파일 (프론트엔드)
│   ├── index.html         # 메인 페이지
│   ├── prices.html        # 가격 조회 페이지
│   ├── item.html          # 품목 상세 페이지
│   ├── css/
│   │   └── style.css      # 커스텀 스타일
│   └── js/
│       ├── api.js         # API 호출 함수
│       ├── utils.js       # 유틸리티 함수
│       ├── app.js         # 메인 페이지 로직
│       ├── prices.js      # 가격 조회 페이지 로직
│       └── item.js        # 품목 상세 페이지 로직
├── backend/               # 기존 백엔드 유지
└── scraper/               # 기존 스크래퍼 유지
```

## 사용된 무료 라이브러리

### 1. jQuery 3.7.1
- **CDN**: https://code.jquery.com/jquery-3.7.1.min.js
- **용도**: DOM 조작, AJAX 통신
- **라이선스**: MIT

### 2. Bootstrap 5.3.2
- **CDN**: https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/
- **용도**: 반응형 UI, 컴포넌트 (카드, 버튼, 테이블 등)
- **라이선스**: MIT

### 3. Font Awesome 6.4.2
- **CDN**: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css
- **용도**: 아이콘
- **라이선스**: Font Awesome Free License

### 4. DataTables 1.13.7
- **CDN**: https://cdn.datatables.net/
- **용도**: 고급 테이블 기능 (검색, 정렬, 페이지네이션)
- **라이선스**: MIT

### 5. Chart.js 4.4.0
- **CDN**: https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js
- **용도**: 가격 추이 그래프
- **라이선스**: MIT

## 주요 기능 구현

### 1. 메인 페이지 (index.html)
- ✅ 검색 기능
- ✅ 날짜별 가격 조회
- ✅ 인기 검색어 표시
- ✅ 최근 가격 정보 테이블

### 2. 가격 조회 페이지 (prices.html)
- ✅ 필터링 (날짜, 품목명, 등급)
- ✅ DataTables를 활용한 고급 테이블
- ✅ 엑셀 다운로드
- ✅ 품목 클릭 시 상세 페이지 이동

### 3. 품목 상세 페이지 (item.html)
- ✅ 기간 선택 (시작일/종료일)
- ✅ Chart.js를 활용한 가격 추이 그래프
- ✅ 등급별 가격 비교

## API 연동

모든 API 호출은 `js/api.js`에 정의되어 있으며, jQuery의 `$.ajax()`를 사용합니다.

### API 엔드포인트
- `GET /api/prices` - 가격 조회
- `GET /api/prices/trend` - 가격 추이
- `GET /api/items` - 품목 목록
- `GET /api/items/search` - 품목 검색
- `GET /api/items/popular` - 인기 검색어
- `GET /api/prices/export` - 엑셀 다운로드

## 실행 방법

### 1. 백엔드 서버 실행
```bash
cd backend
npm install
npm run dev
```

### 2. 프론트엔드 서빙

#### 옵션 1: Python HTTP 서버
```bash
cd public
python -m http.server 8000
```

#### 옵션 2: Node.js http-server
```bash
npm install -g http-server
cd public
http-server -p 8000
```

#### 옵션 3: VS Code Live Server
- VS Code에서 `public` 폴더 열기
- Live Server 확장 프로그램 사용

### 3. 브라우저에서 접속
- http://localhost:8000

## 주의사항

### CORS 설정
백엔드에서 CORS가 활성화되어 있어야 합니다. (`backend/src/server.ts`에서 이미 설정됨)

### API URL 변경
`public/js/api.js`의 `API_BASE_URL`을 실제 백엔드 주소로 변경하세요:
```javascript
const API_BASE_URL = 'http://localhost:3001/api';
```

## 커스터마이징

### 스타일 변경
- `public/css/style.css` 파일 수정
- Bootstrap 변수 오버라이드 가능

### 기능 추가
- 각 페이지별 JavaScript 파일에 함수 추가
- `js/utils.js`에 공통 유틸리티 함수 추가

### 라이브러리 추가
- HTML 파일의 `<head>` 또는 `<body>` 끝에 CDN 링크 추가

## 브라우저 호환성

- Chrome/Edge: 최신 2개 버전
- Firefox: 최신 2개 버전
- Safari: 최신 2개 버전
- 모바일 브라우저: iOS Safari, Chrome Mobile

## 성능 최적화

1. **CDN 사용**: 모든 라이브러리를 CDN으로 로드 (캐싱 활용)
2. **이미지 최적화**: 필요시 이미지 압축
3. **JavaScript 최소화**: 프로덕션 배포 시 minify
4. **캐싱**: 정적 파일에 적절한 캐시 헤더 설정

## 배포

### 정적 호스팅
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront

### 서버 호스팅
- Nginx로 정적 파일 서빙
- 백엔드와 같은 서버에서 프록시 설정

