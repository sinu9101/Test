# 농수산물 단가 - 빠른 시작

## 🚀 빠른 실행 (Windows)

### 방법 1: 배치 파일 사용 (가장 간단)

1. **백엔드 서버 시작**
   - `start-backend.bat` 더블클릭
   - 자동으로 의존성 설치 및 서버 시작

2. **프론트엔드 서버 시작** (새 터미널)
   - `start-frontend.bat` 더블클릭
   - 또는 Python이 없으면 다른 방법 사용

3. **브라우저에서 접속**
   - http://localhost:8000

### 방법 2: 수동 실행

#### 1. Node.js 설치 확인
```bash
node --version
npm --version
```
설치되어 있지 않으면: https://nodejs.org/

#### 2. 백엔드 실행
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

#### 3. 프론트엔드 실행 (새 터미널)
```bash
cd public
python -m http.server 8000
```

## 📋 체크리스트

- [ ] Node.js 설치됨
- [ ] 백엔드 의존성 설치됨 (`backend/node_modules` 존재)
- [ ] `.env` 파일 생성됨 (`backend/.env`)
- [ ] Prisma 클라이언트 생성됨
- [ ] 데이터베이스 마이그레이션 완료
- [ ] 백엔드 서버 실행 중 (포트 3001)
- [ ] 프론트엔드 서버 실행 중 (포트 8000)

## 🔧 문제 해결

### Node.js가 없을 때
1. https://nodejs.org/ 에서 다운로드
2. 설치 후 터미널 재시작
3. `node --version` 확인

### Python이 없을 때
**옵션 1**: Python 설치
- https://www.python.org/downloads/

**옵션 2**: Node.js http-server 사용
```bash
npm install -g http-server
cd public
http-server -p 8000
```

**옵션 3**: VS Code Live Server 확장 프로그램 사용

### 포트 충돌
- 백엔드 포트 변경: `backend/.env`에서 `PORT=3002`
- 프론트엔드 포트 변경: `start-frontend.bat`에서 `8000` → `8001`
- API URL 변경: `public/js/api.js`에서 포트 수정

## 📝 참고

- 상세 가이드: `실행_가이드.md` 참고
- 코드 분석: `코드_분석.md` 참고
- HTML 구현 가이드: `HTML_구현_가이드.md` 참고

