# 가락동농수산물시장 가격 정보 사이트

가락동 농수산물 도매시장의 경매 가격 정보를 제공하는 웹 애플리케이션입니다.

## 🚀 기능

- 📅 **일자별 가격 조회**: 특정 날짜의 모든 농산물 가격 정보
- 🔍 **품목별 검색**: 가나다 순 분류 및 키워드 검색
- 📊 **가격 추이 그래프**: 특정 품목의 가격 변동 시각화
- 📥 **엑셀 다운로드**: 가격 데이터를 엑셀 파일로 내보내기
- 🔥 **인기 검색어**: 자주 조회되는 품목 표시
- 📱 **반응형 디자인**: 모바일, 태블릿, 데스크톱 지원

## 🛠 기술 스택

### 프론트엔드
- React + TypeScript
- Tailwind CSS
- React Router
- Axios
- Chart.js

### 백엔드
- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL
- Node-cron

### 데이터 수집
- Puppeteer (웹 스크래핑)

## 📁 프로젝트 구조

```
농수산물/
├── frontend/          # React 프론트엔드
├── backend/           # Express 백엔드
├── scraper/           # 데이터 수집 스크립트
└── README.md
```

## 🚦 시작하기

### 1. 저장소 클론 및 의존성 설치

```bash
# 루트 디렉토리에서
npm install

# 프론트엔드
cd frontend
npm install

# 백엔드
cd ../backend
npm install

# 스크래퍼
cd ../scraper
npm install
```

### 2. 환경 변수 설정

#### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/garak_price"
PORT=3001
NODE_ENV=development
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
```

### 3. 데이터베이스 설정

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 4. 개발 서버 실행

```bash
# 루트에서 (프론트엔드 + 백엔드 동시 실행)
npm run dev

# 또는 개별 실행
npm run dev:frontend  # 프론트엔드만
npm run dev:backend   # 백엔드만
```

### 5. 데이터 수집 (선택사항)

```bash
npm run scrape
```

## 📝 API 엔드포인트

### 가격 조회
- `GET /api/prices?date=2025-12-24` - 날짜별 가격
- `GET /api/prices?itemName=고구마` - 품목별 가격
- `GET /api/prices/trend?itemName=고구마&startDate=2025-12-01&endDate=2025-12-24` - 가격 추이

### 품목
- `GET /api/items` - 모든 품목 목록
- `GET /api/items/search?q=고구마` - 품목 검색

### 기타
- `GET /api/popular` - 인기 검색어
- `GET /api/prices/export?date=2025-12-24` - 엑셀 다운로드

## 🔧 개발 가이드

### 데이터 수집 스케줄링
백엔드에서 자동으로 매일 오전 9시에 데이터를 수집합니다.

### 데이터베이스 마이그레이션
```bash
cd backend
npx prisma migrate dev --name migration_name
```

### 프로덕션 빌드
```bash
npm run build
```

## 📄 라이선스

MIT

## ⚠️ 주의사항

- 웹 스크래핑 시 대상 사이트의 이용약관을 확인하세요
- 공공데이터 API 활용을 권장합니다
- 서버 부하를 고려하여 적절한 요청 간격을 유지하세요

