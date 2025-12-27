@echo off
chcp 65001 >nul
echo ========================================
echo 농수산물 단가 - 프론트엔드 서버 시작
echo ========================================
echo.

cd public

REM Python 확인
python --version >nul 2>&1
if errorlevel 1 (
    echo 오류: Python이 설치되어 있지 않습니다.
    echo.
    echo Python 설치 방법:
    echo 1. https://www.python.org/downloads/ 에서 다운로드
    echo 2. 또는 Node.js http-server 사용:
    echo    npm install -g http-server
    echo    http-server -p 8000
    echo.
    pause
    exit /b 1
)

echo 프론트엔드 서버 시작 중...
echo 서버 주소: http://localhost:8000
echo.
echo 브라우저에서 http://localhost:8000 을 열어주세요.
echo 종료하려면 Ctrl+C를 누르세요.
echo.
echo ========================================
echo.

python -m http.server 8000

pause

