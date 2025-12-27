/**
 * 유틸리티 함수 모듈
 */

/**
 * 숫자를 천 단위로 포맷팅
 * @param {number} num - 숫자
 * @returns {string} 포맷팅된 문자열
 */
function formatNumber(num) {
    return num.toLocaleString('ko-KR');
}

/**
 * 날짜를 한국어 형식으로 포맷팅
 * @param {string|Date} date - 날짜
 * @returns {string} 포맷팅된 날짜
 */
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * 날짜를 YYYY-MM-DD 형식으로 변환
 * @param {Date} date - 날짜 객체
 * @returns {string} YYYY-MM-DD 형식 문자열
 */
function formatDateInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 오늘 날짜를 YYYY-MM-DD 형식으로 반환
 * @returns {string}
 */
function getTodayDate() {
    return formatDateInput(new Date());
}

/**
 * 등급에 따른 배지 클래스 반환
 * @param {string} grade - 등급 (특, 상, 중, 하)
 * @returns {string} CSS 클래스명
 */
function getGradeClass(grade) {
    const gradeMap = {
        '특': 'grade-special',
        '상': 'grade-high',
        '중': 'grade-medium',
        '하': 'grade-low'
    };
    return gradeMap[grade] || 'grade-low';
}

/**
 * 등급에 따른 배지 HTML 생성
 * @param {string} grade - 등급
 * @returns {string} HTML 문자열
 */
function createGradeBadge(grade) {
    const className = getGradeClass(grade);
    return `<span class="grade-badge ${className}">${grade}</span>`;
}

/**
 * URL 파라미터에서 값 가져오기
 * @param {string} name - 파라미터 이름
 * @returns {string|null} 파라미터 값
 */
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

/**
 * 에러 메시지 표시
 * @param {string} message - 에러 메시지
 */
function showError(message) {
    // Bootstrap Toast 또는 Alert 사용 가능
    alert('오류: ' + message);
}

/**
 * 성공 메시지 표시
 * @param {string} message - 성공 메시지
 */
function showSuccess(message) {
    // Bootstrap Toast 또는 Alert 사용 가능
    console.log('성공: ' + message);
}

/**
 * 로딩 상태 표시/숨김
 * @param {jQuery} $element - 대상 요소
 * @param {boolean} show - 표시 여부
 */
function toggleLoading($element, show) {
    if (show) {
        $element.html(`
            <div class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">로딩 중...</span>
                </div>
            </div>
        `);
    }
}

/**
 * 빈 상태 메시지 표시
 * @param {string} message - 메시지
 * @returns {string} HTML 문자열
 */
function createEmptyState(message) {
    return `
        <div class="empty-state">
            <i class="fas fa-inbox"></i>
            <p class="mb-0">${message}</p>
        </div>
    `;
}

