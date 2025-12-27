/**
 * API 호출 모듈
 * 백엔드 API와 통신하는 함수들
 */

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * 가격 조회
 * @param {Object} params - {date, itemName, grade}
 * @returns {Promise}
 */
function getPrices(params = {}) {
    return $.ajax({
        url: `${API_BASE_URL}/prices`,
        method: 'GET',
        data: params,
        dataType: 'json'
    });
}

/**
 * 가격 추이 조회
 * @param {Object} params - {itemName, startDate, endDate, grade, unit}
 * @returns {Promise}
 */
function getPriceTrend(params) {
    return $.ajax({
        url: `${API_BASE_URL}/prices/trend`,
        method: 'GET',
        data: params,
        dataType: 'json'
    });
}

/**
 * 모든 품목 목록 조회
 * @returns {Promise}
 */
function getItems() {
    return $.ajax({
        url: `${API_BASE_URL}/items`,
        method: 'GET',
        dataType: 'json'
    });
}

/**
 * 품목 검색
 * @param {string} query - 검색어
 * @returns {Promise}
 */
function searchItems(query) {
    return $.ajax({
        url: `${API_BASE_URL}/items/search`,
        method: 'GET',
        data: { q: query },
        dataType: 'json'
    });
}

/**
 * 인기 검색어 조회
 * @returns {Promise}
 */
function getPopularItems() {
    return $.ajax({
        url: `${API_BASE_URL}/items/popular`,
        method: 'GET',
        dataType: 'json'
    });
}

/**
 * 엑셀 다운로드
 * @param {Object} params - {date, itemName, startDate, endDate}
 * @returns {Promise}
 */
function exportPrices(params = {}) {
    const queryString = $.param(params);
    window.location.href = `${API_BASE_URL}/prices/export?${queryString}`;
}

