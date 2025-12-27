@echo off
chcp 65001 >nul
echo ========================================
echo 농수산물 단가 - 백엔드 서버 시작
echo ========================================
echo.

cd backend

REM 의존성 확인 및 설치
if not exist node_modules (
    echo [1/4] 의존성 설치 중...
    call npm install
    if errorlevel 1 (
        echo 오류: npm install 실패
        pause
        exit /b 1
    )
    echo 의존성 설치 완료!
    echo.
)

REM .env 파일 확인 및 생성
if not exist .env (
    echo [2/4] .env 파일 생성 중...
    (
        echo DATABASE_URL="file:./dev.db"
        echo PORT=3001
        echo NODE_ENV=development
    ) > .env
    echo .env 파일이 생성되었습니다.
    echo.
) else (
    echo [2/4] .env 파일 확인 완료
    echo.
)

REM Prisma 클라이언트 생성
echo [3/4] Prisma 클라이언트 생성 중...
call npx prisma generate
if errorlevel 1 (
    echo 경고: Prisma 클라이언트 생성 실패 (계속 진행...)
)
echo.

REM 데이터베이스 마이그레이션
echo [4/4] 데이터베이스 마이그레이션 중...
call npx prisma migrate dev --name init
if errorlevel 1 (
    echo 경고: 마이그레이션 실패 (계속 진행...)
)
echo.

REM 서버 시작
echo ========================================
echo 백엔드 서버 시작 중...
echo 서버 주소: http://localhost:3001
echo ========================================
echo.
call npm run dev

pause

