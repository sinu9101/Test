/**
 * 농수산물 단가 - 메인 JavaScript
 */

$(document).ready(function() {
    // 오늘 날짜로 초기화
    const today = new Date();
    const todayStr = formatDateInput(today);
    $('#datePicker').val(todayStr);

    // 인기 검색어 토글
    $('#popularToggle').on('click', function() {
        const $items = $('#popularItems');
        if ($items.is(':visible')) {
            $items.slideUp();
            $(this).text('[펼치기]');
        } else {
            $items.slideDown();
            $(this).text('[접기]');
        }
    });

    // 알파벳 네비게이션 클릭
    $('.alphabet-nav a').on('click', function(e) {
        e.preventDefault();
        $('.alphabet-nav a').removeClass('active');
        $(this).addClass('active');
        const letter = $(this).data('letter');
        filterByAlphabet(letter);
    });

    // 인기 검색어 클릭
    $('.popular-item').on('click', function(e) {
        e.preventDefault();
        const itemName = $(this).data('item');
        $('#searchInput').val(itemName);
        searchItem(itemName);
    });

    // 검색 버튼 클릭
    $('#searchBtn').on('click', function() {
        const query = $('#searchInput').val().trim();
        if (query) {
            searchItem(query);
        }
    });

    // 검색 입력 엔터키
    $('#searchInput').on('keypress', function(e) {
        if (e.which === 13) {
            $('#searchBtn').click();
        }
    });

    // 조회 버튼 클릭
    $('#viewPricesBtn').on('click', function() {
        loadPrices();
    });

    // 엑셀 다운로드 버튼
    $('#exportBtn').on('click', function() {
        exportToExcel();
    });

    // 날짜 변경 시 자동 조회 (선택사항)
    // $('#datePicker').on('change', function() {
    //     loadPrices();
    // });
});

/**
 * 알파벳으로 필터링
 */
function filterByAlphabet(letter) {
    // 실제 구현 시 해당 알파벳으로 시작하는 품목만 표시
    // 현재는 전체 데이터에서 필터링
    const currentData = window.currentPriceData || [];
    const filtered = currentData.filter(function(item) {
        return item.itemName && item.itemName.charAt(0) === letter;
    });
    renderTable(filtered);
}

/**
 * 품목 검색
 */
function searchItem(itemName) {
    const date = $('#datePicker').val();
    if (!date) {
        alert('날짜를 선택해주세요.');
        return;
    }

    // 실제 API 호출 또는 로컬 데이터 필터링
    // 여기서는 샘플 데이터 사용
    loadPrices(itemName);
}

/**
 * 가격 데이터 로드
 */
function loadPrices(itemName) {
    const date = $('#datePicker').val();
    if (!date) {
        alert('날짜를 선택해주세요.');
        return;
    }

    // 선택한 카테고리 가져오기
    const category = $('input[name="category"]:checked').val();

    // 테이블 로딩 표시
    $('#priceTableBody').html('<tr><td colspan="5" class="loading">데이터를 불러오는 중...</td></tr>');

    // 실제 구현 시 API 호출
    // 여기서는 샘플 데이터 사용
    setTimeout(function() {
        const sampleData = getSampleData(date, itemName, category);
        window.currentPriceData = sampleData;
        renderTable(sampleData);
        updateTableTitle(date);
    }, 500);
}

/**
 * 테이블 렌더링
 */
function renderTable(data) {
    const $tbody = $('#priceTableBody');
    
    if (!data || data.length === 0) {
        $tbody.html('<tr><td colspan="5" class="empty-message">조회된 가격 정보가 없습니다.</td></tr>');
        return;
    }

    let html = '';
    data.forEach(function(item) {
        const gradeClass = getGradeClass(item.grade);
        html += `
            <tr>
                <td>${escapeHtml(item.itemName)}</td>
                <td>${escapeHtml(item.unit)}</td>
                <td><span class="grade-badge ${gradeClass}">${escapeHtml(item.grade)}</span></td>
                <td class="price">${formatNumber(item.price)}</td>
                <td>${formatDate(item.date)}</td>
            </tr>
        `;
    });

    $tbody.html(html);
}

/**
 * 테이블 제목 업데이트
 */
function updateTableTitle(date) {
    const dateObj = new Date(date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    $('#tableTitle').html(`<i class="fas fa-table"></i> 농수산물 시장 ${year}년 ${month}월 ${day}일 경매 가격`);
}

/**
 * 엑셀 다운로드
 */
function exportToExcel() {
    const data = window.currentPriceData || [];
    if (data.length === 0) {
        alert('다운로드할 데이터가 없습니다. 먼저 가격을 조회해주세요.');
        return;
    }

    // CSV 형식으로 변환
    let csv = '품목명,기준단위,등급,평균가,날짜\n';
    data.forEach(function(item) {
        csv += `"${item.itemName}","${item.unit}","${item.grade}","${item.price}","${item.date}"\n`;
    });

    // BOM 추가 (한글 깨짐 방지)
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const date = $('#datePicker').val();
    link.setAttribute('href', url);
    link.setAttribute('download', `가락시장_가격정보_${date}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * 아이템이 축산물인지 판단
 */
function isLivestock(itemName) {
    const livestockKeywords = [
        '돼지고기', '소고기', '한우', '수입우', '닭고기', '계란', '우유',
        '돼지', '소', '닭', '닭가슴', '닭다리', '닭날개', '통닭',
        '삼겹살', '목살', '갈비', '등심', '채끝', '갈비살', '우둔',
        '특란', '대란', '중란', '유정란'
    ];
    
    return livestockKeywords.some(function(keyword) {
        return itemName.includes(keyword);
    });
}

/**
 * 아이템이 수산물인지 판단
 */
function isSeafood(itemName) {
    const seafoodKeywords = [
        '고등어', '삼치', '꽁치', '멸치', '전갱이', '정어리',
        '연어', '참치', '광어', '우럭', '도미', '농어',
        '새우', '게', '랍스터', '오징어', '문어', '한치',
        '전복', '소라', '굴', '홍합', '바지락', '조개',
        '미역', '다시마', '김', '해초', '멍게', '성게',
        '회', '생선', '물고기', '해산물', '어류', '갑각류'
    ];
    
    return seafoodKeywords.some(function(keyword) {
        return itemName.includes(keyword);
    });
}

/**
 * 샘플 데이터 생성 (실제 구현 시 API 호출로 대체)
 */
function getSampleData(date, itemName, category) {
    // 실제로는 API에서 데이터를 가져와야 함
    // 여기서는 샘플 데이터 반환
    
    const sampleItems = [
        // 고구마류
        { itemName: '고구마', unit: '10키로상자', grade: '특', price: 30109, date: date },
        { itemName: '고구마', unit: '10키로상자', grade: '상', price: 23007, date: date },
        { itemName: '고구마', unit: '10키로상자', grade: '중', price: 16915, date: date },
        { itemName: '고구마', unit: '10키로상자', grade: '하', price: 9361, date: date },
        { itemName: '호박밤 고구마', unit: '10키로상자', grade: '특', price: 31175, date: date },
        { itemName: '호박밤 고구마', unit: '10키로상자', grade: '상', price: 24676, date: date },
        { itemName: '호박밤 고구마', unit: '10키로상자', grade: '중', price: 17288, date: date },
        { itemName: '호박밤 고구마', unit: '10키로상자', grade: '하', price: 10038, date: date },
        { itemName: '호박 고구마', unit: '10키로상자', grade: '특', price: 30868, date: date },
        { itemName: '호박 고구마', unit: '10키로상자', grade: '상', price: 23497, date: date },
        { itemName: '호박 고구마', unit: '10키로상자', grade: '중', price: 16800, date: date },
        { itemName: '호박 고구마', unit: '10키로상자', grade: '하', price: 9096, date: date },
        { itemName: '고구마 호풍미', unit: '10키로상자', grade: '특', price: 23739, date: date },
        { itemName: '고구마 호풍미', unit: '10키로상자', grade: '상', price: 22189, date: date },
        { itemName: '고구마 호풍미', unit: '10키로상자', grade: '중', price: 17090, date: date },
        { itemName: '고구마 호풍미', unit: '10키로상자', grade: '하', price: 10847, date: date },
        
        // 감자류
        { itemName: '감자', unit: '20키로상자', grade: '특', price: 58798, date: date },
        { itemName: '감자', unit: '20키로상자', grade: '상', price: 44450, date: date },
        { itemName: '감자', unit: '20키로상자', grade: '중', price: 28799, date: date },
        { itemName: '감자', unit: '20키로상자', grade: '하', price: 14496, date: date },
        { itemName: '감자 수미', unit: '20키로상자', grade: '특', price: 58369, date: date },
        { itemName: '감자 수미', unit: '20키로상자', grade: '상', price: 44457, date: date },
        { itemName: '감자 수미', unit: '20키로상자', grade: '중', price: 28983, date: date },
        { itemName: '감자 수미', unit: '20키로상자', grade: '하', price: 14763, date: date },
        { itemName: '감자 두백', unit: '20키로상자', grade: '특', price: 48547, date: date },
        { itemName: '감자 두백', unit: '20키로상자', grade: '상', price: 43623, date: date },
        { itemName: '감자 두백', unit: '20키로상자', grade: '중', price: 31014, date: date },
        { itemName: '감자 두백', unit: '20키로상자', grade: '하', price: 18399, date: date },
        { itemName: '감자 수미(햇)', unit: '20키로상자', grade: '특', price: 59058, date: date },
        { itemName: '감자 수미(햇)', unit: '20키로상자', grade: '상', price: 44763, date: date },
        { itemName: '감자 수미(햇)', unit: '20키로상자', grade: '중', price: 28585, date: date },
        { itemName: '감자 수미(햇)', unit: '20키로상자', grade: '하', price: 14248, date: date },
        
        // 배추류
        { itemName: '배추', unit: '10키로망대', grade: '특', price: 9942, date: date },
        { itemName: '배추', unit: '10키로망대', grade: '상', price: 8443, date: date },
        { itemName: '배추', unit: '10키로망대', grade: '중', price: 7542, date: date },
        { itemName: '배추', unit: '10키로망대', grade: '하', price: 6118, date: date },
        { itemName: '봄동배추', unit: '15키로상자', grade: '상', price: 25662, date: date },
        { itemName: '봄동배추', unit: '15키로상자', grade: '중', price: 21361, date: date },
        { itemName: '봄동배추', unit: '15키로상자', grade: '하', price: 17453, date: date },
        { itemName: '배추얼갈이', unit: '4키로상자', grade: '상', price: 6953, date: date },
        { itemName: '배추얼갈이', unit: '4키로상자', grade: '중', price: 6051, date: date },
        { itemName: '배추얼갈이', unit: '4키로상자', grade: '하', price: 4926, date: date },
        { itemName: '배추얼갈이', unit: '8키로상자', grade: '상', price: 8193, date: date },
        { itemName: '배추얼갈이', unit: '8키로상자', grade: '중', price: 7786, date: date },
        { itemName: '배추얼갈이', unit: '8키로상자', grade: '하', price: 7279, date: date },
        { itemName: '쌈배추', unit: '1키로상자', grade: '특', price: 5974, date: date },
        { itemName: '쌈배추', unit: '1키로상자', grade: '상', price: 5807, date: date },
        { itemName: '쌈배추', unit: '1키로상자', grade: '중', price: 5674, date: date },
        
        // 양파
        { itemName: '양파', unit: '20키로망대', grade: '특', price: 45200, date: date },
        { itemName: '양파', unit: '20키로망대', grade: '상', price: 38900, date: date },
        { itemName: '양파', unit: '20키로망대', grade: '중', price: 32500, date: date },
        { itemName: '양파', unit: '20키로망대', grade: '하', price: 26800, date: date },
        
        // 무
        { itemName: '무', unit: '20키로상자', grade: '특', price: 32100, date: date },
        { itemName: '무', unit: '20키로상자', grade: '상', price: 28900, date: date },
        { itemName: '무', unit: '20키로상자', grade: '중', price: 25600, date: date },
        { itemName: '무', unit: '20키로상자', grade: '하', price: 22300, date: date },
        
        // 양배추
        { itemName: '양배추', unit: '10키로상자', grade: '특', price: 12500, date: date },
        { itemName: '양배추', unit: '10키로상자', grade: '상', price: 10800, date: date },
        { itemName: '양배추', unit: '10키로상자', grade: '중', price: 9200, date: date },
        { itemName: '양배추', unit: '10키로상자', grade: '하', price: 7800, date: date },
        
        // 고추류
        { itemName: '풋고추(일반)', unit: '4키로상자', grade: '특', price: 18500, date: date },
        { itemName: '풋고추(일반)', unit: '4키로상자', grade: '상', price: 16200, date: date },
        { itemName: '풋고추(일반)', unit: '4키로상자', grade: '중', price: 14200, date: date },
        { itemName: '홍고추', unit: '4키로상자', grade: '특', price: 22500, date: date },
        { itemName: '홍고추', unit: '4키로상자', grade: '상', price: 19800, date: date },
        { itemName: '홍고추', unit: '4키로상자', grade: '중', price: 17500, date: date },
        
        // 쪽파
        { itemName: '쪽파(일반)', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '쪽파(일반)', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '쪽파(일반)', unit: '1키로상자', grade: '중', price: 6200, date: date },
        
        // 생강
        { itemName: '생강', unit: '10키로상자', grade: '특', price: 48500, date: date },
        { itemName: '생강', unit: '10키로상자', grade: '상', price: 42500, date: date },
        { itemName: '생강', unit: '10키로상자', grade: '중', price: 36800, date: date },
        { itemName: '생강', unit: '10키로상자', grade: '하', price: 31200, date: date },
        
        // 감귤류
        { itemName: '감귤 하우스', unit: '3키로상자', grade: '특', price: 18200, date: date },
        { itemName: '감귤 하우스', unit: '3키로상자', grade: '상', price: 16500, date: date },
        { itemName: '감귤 하우스', unit: '3키로상자', grade: '중', price: 9160, date: date },
        { itemName: '감귤 하우스', unit: '3키로상자', grade: '하', price: 9000, date: date },
        { itemName: '감귤 하우스', unit: '5키로상자', grade: '특', price: 17794, date: date },
        { itemName: '감귤 하우스', unit: '5키로상자', grade: '상', price: 16268, date: date },
        { itemName: '감귤 하우스', unit: '5키로상자', grade: '중', price: 14146, date: date },
        { itemName: '감귤 하우스', unit: '5키로상자', grade: '하', price: 9869, date: date },
        { itemName: '만감 한라봉', unit: '3키로상자', grade: '특', price: 26234, date: date },
        { itemName: '만감 한라봉', unit: '3키로상자', grade: '상', price: 21511, date: date },
        { itemName: '만감 한라봉', unit: '3키로상자', grade: '중', price: 17847, date: date },
        { itemName: '만감 한라봉', unit: '3키로상자', grade: '하', price: 13532, date: date },
        { itemName: '만감 한라봉', unit: '9키로상자', grade: '특', price: 57342, date: date },
        { itemName: '만감 한라봉', unit: '9키로상자', grade: '상', price: 51159, date: date },
        { itemName: '만감 한라봉', unit: '9키로상자', grade: '중', price: 45200, date: date },
        { itemName: '만감 한라봉', unit: '9키로상자', grade: '하', price: 35297, date: date },
        { itemName: '만감 천혜향', unit: '3키로상자', grade: '특', price: 22000, date: date },
        { itemName: '만감 천혜향', unit: '3키로상자', grade: '상', price: 21471, date: date },
        { itemName: '만감 천혜향', unit: '3키로상자', grade: '중', price: 20449, date: date },
        { itemName: '만감 천혜향', unit: '3키로상자', grade: '하', price: 16957, date: date },
        { itemName: '만감 레드향', unit: '3키로상자', grade: '특', price: 26389, date: date },
        { itemName: '만감 레드향', unit: '3키로상자', grade: '상', price: 23671, date: date },
        { itemName: '만감 레드향', unit: '3키로상자', grade: '중', price: 21950, date: date },
        { itemName: '만감 레드향', unit: '3키로상자', grade: '하', price: 17939, date: date },
        { itemName: '만감 황금향', unit: '3키로상자', grade: '특', price: 15930, date: date },
        { itemName: '만감 황금향', unit: '3키로상자', grade: '상', price: 15023, date: date },
        { itemName: '만감 황금향', unit: '3키로상자', grade: '중', price: 13584, date: date },
        { itemName: '만감 황금향', unit: '3키로상자', grade: '하', price: 11531, date: date },
        
        // 단감
        { itemName: '단감 부유', unit: '10키로상자', grade: '특', price: 42363, date: date },
        { itemName: '단감 부유', unit: '10키로상자', grade: '상', price: 34190, date: date },
        { itemName: '단감 부유', unit: '10키로상자', grade: '중', price: 26717, date: date },
        { itemName: '단감 부유', unit: '10키로상자', grade: '하', price: 18447, date: date },
        { itemName: '감 대봉시', unit: '5키로상자', grade: '특', price: 14000, date: date },
        { itemName: '감 대봉시', unit: '5키로상자', grade: '상', price: 12677, date: date },
        { itemName: '감 대봉시', unit: '5키로상자', grade: '중', price: 10503, date: date },
        { itemName: '감 대봉시', unit: '5키로상자', grade: '하', price: 8121, date: date },
        { itemName: '감 대봉시', unit: '10키로상자', grade: '특', price: 25000, date: date },
        { itemName: '감 대봉시', unit: '10키로상자', grade: '상', price: 22649, date: date },
        { itemName: '감 대봉시', unit: '10키로상자', grade: '중', price: 21114, date: date },
        { itemName: '감 대봉시', unit: '10키로상자', grade: '하', price: 14344, date: date },
        
        // 키위
        { itemName: '그린키위 국산', unit: '10키로상자', grade: '특', price: 45429, date: date },
        { itemName: '그린키위 국산', unit: '10키로상자', grade: '상', price: 41540, date: date },
        { itemName: '그린키위 국산', unit: '10키로상자', grade: '중', price: 35486, date: date },
        { itemName: '그린키위 국산', unit: '10키로상자', grade: '하', price: 21108, date: date },
        
        // 기타 채소
        { itemName: '당근', unit: '10키로상자', grade: '특', price: 18500, date: date },
        { itemName: '당근', unit: '10키로상자', grade: '상', price: 16200, date: date },
        { itemName: '당근', unit: '10키로상자', grade: '중', price: 14200, date: date },
        { itemName: '시금치', unit: '4키로상자', grade: '특', price: 12500, date: date },
        { itemName: '시금치', unit: '4키로상자', grade: '상', price: 10800, date: date },
        { itemName: '시금치', unit: '4키로상자', grade: '중', price: 9200, date: date },
        { itemName: '상추', unit: '4키로상자', grade: '특', price: 11200, date: date },
        { itemName: '상추', unit: '4키로상자', grade: '상', price: 9800, date: date },
        { itemName: '상추', unit: '4키로상자', grade: '중', price: 8500, date: date },
        { itemName: '깻잎', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '깻잎', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '깻잎', unit: '1키로상자', grade: '중', price: 6200, date: date },
        { itemName: '파프리카', unit: '5키로상자', grade: '특', price: 28500, date: date },
        { itemName: '파프리카', unit: '5키로상자', grade: '상', price: 25200, date: date },
        { itemName: '파프리카', unit: '5키로상자', grade: '중', price: 22500, date: date },
        { itemName: '오이', unit: '10키로상자', grade: '특', price: 18500, date: date },
        { itemName: '오이', unit: '10키로상자', grade: '상', price: 16200, date: date },
        { itemName: '오이', unit: '10키로상자', grade: '중', price: 14200, date: date },
        { itemName: '토마토', unit: '5키로상자', grade: '특', price: 22500, date: date },
        { itemName: '토마토', unit: '5키로상자', grade: '상', price: 19800, date: date },
        { itemName: '토마토', unit: '5키로상자', grade: '중', price: 17500, date: date },
        { itemName: '브로콜리', unit: '4키로상자', grade: '특', price: 28500, date: date },
        { itemName: '브로콜리', unit: '4키로상자', grade: '상', price: 25200, date: date },
        { itemName: '브로콜리', unit: '4키로상자', grade: '중', price: 22500, date: date },
        { itemName: '콩나물', unit: '4키로상자', grade: '특', price: 5800, date: date },
        { itemName: '콩나물', unit: '4키로상자', grade: '상', price: 5200, date: date },
        { itemName: '콩나물', unit: '4키로상자', grade: '중', price: 4600, date: date },
        
        // 축산물 - 돼지고기
        { itemName: '돼지고기 삼겹살', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '돼지고기 삼겹살', unit: '1키로', grade: '상', price: 16500, date: date },
        { itemName: '돼지고기 삼겹살', unit: '1키로', grade: '중', price: 14800, date: date },
        { itemName: '돼지고기 목살', unit: '1키로', grade: '특', price: 16800, date: date },
        { itemName: '돼지고기 목살', unit: '1키로', grade: '상', price: 15200, date: date },
        { itemName: '돼지고기 목살', unit: '1키로', grade: '중', price: 13800, date: date },
        { itemName: '돼지고기 앞다리', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '돼지고기 앞다리', unit: '1키로', grade: '상', price: 11200, date: date },
        { itemName: '돼지고기 앞다리', unit: '1키로', grade: '중', price: 10200, date: date },
        { itemName: '돼지고기 뒷다리', unit: '1키로', grade: '특', price: 12800, date: date },
        { itemName: '돼지고기 뒷다리', unit: '1키로', grade: '상', price: 11500, date: date },
        { itemName: '돼지고기 뒷다리', unit: '1키로', grade: '중', price: 10500, date: date },
        { itemName: '돼지고기 갈비', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '돼지고기 갈비', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '돼지고기 갈비', unit: '1키로', grade: '중', price: 17500, date: date },
        
        // 축산물 - 소고기
        { itemName: '한우 등심', unit: '1키로', grade: '1++', price: 125000, date: date },
        { itemName: '한우 등심', unit: '1키로', grade: '1+', price: 108000, date: date },
        { itemName: '한우 등심', unit: '1키로', grade: '1', price: 95000, date: date },
        { itemName: '한우 채끝살', unit: '1키로', grade: '1++', price: 135000, date: date },
        { itemName: '한우 채끝살', unit: '1키로', grade: '1+', price: 118000, date: date },
        { itemName: '한우 채끝살', unit: '1키로', grade: '1', price: 105000, date: date },
        { itemName: '한우 갈비살', unit: '1키로', grade: '1++', price: 115000, date: date },
        { itemName: '한우 갈비살', unit: '1키로', grade: '1+', price: 102000, date: date },
        { itemName: '한우 갈비살', unit: '1키로', grade: '1', price: 92000, date: date },
        { itemName: '한우 우둔', unit: '1키로', grade: '1++', price: 85000, date: date },
        { itemName: '한우 우둔', unit: '1키로', grade: '1+', price: 75000, date: date },
        { itemName: '한우 우둔', unit: '1키로', grade: '1', price: 68000, date: date },
        { itemName: '수입우 등심', unit: '1키로', grade: '특', price: 45000, date: date },
        { itemName: '수입우 등심', unit: '1키로', grade: '상', price: 42000, date: date },
        { itemName: '수입우 등심', unit: '1키로', grade: '중', price: 39000, date: date },
        { itemName: '수입우 갈비살', unit: '1키로', grade: '특', price: 42000, date: date },
        { itemName: '수입우 갈비살', unit: '1키로', grade: '상', price: 39000, date: date },
        { itemName: '수입우 갈비살', unit: '1키로', grade: '중', price: 36000, date: date },
        
        // 축산물 - 닭고기
        { itemName: '닭고기 통닭', unit: '1마리', grade: '특', price: 8500, date: date },
        { itemName: '닭고기 통닭', unit: '1마리', grade: '상', price: 7500, date: date },
        { itemName: '닭고기 통닭', unit: '1마리', grade: '중', price: 6800, date: date },
        { itemName: '닭고기 가슴살', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '닭고기 가슴살', unit: '1키로', grade: '상', price: 11200, date: date },
        { itemName: '닭고기 가슴살', unit: '1키로', grade: '중', price: 10200, date: date },
        { itemName: '닭고기 다리', unit: '1키로', grade: '특', price: 9800, date: date },
        { itemName: '닭고기 다리', unit: '1키로', grade: '상', price: 8800, date: date },
        { itemName: '닭고기 다리', unit: '1키로', grade: '중', price: 8000, date: date },
        { itemName: '닭고기 날개', unit: '1키로', grade: '특', price: 8500, date: date },
        { itemName: '닭고기 날개', unit: '1키로', grade: '상', price: 7800, date: date },
        { itemName: '닭고기 날개', unit: '1키로', grade: '중', price: 7200, date: date },
        
        // 축산물 - 계란
        { itemName: '계란 특란', unit: '30개', grade: '특', price: 8500, date: date },
        { itemName: '계란 특란', unit: '30개', grade: '상', price: 7800, date: date },
        { itemName: '계란 특란', unit: '30개', grade: '중', price: 7200, date: date },
        { itemName: '계란 대란', unit: '30개', grade: '특', price: 7800, date: date },
        { itemName: '계란 대란', unit: '30개', grade: '상', price: 7200, date: date },
        { itemName: '계란 대란', unit: '30개', grade: '중', price: 6800, date: date },
        { itemName: '계란 중란', unit: '30개', grade: '특', price: 7200, date: date },
        { itemName: '계란 중란', unit: '30개', grade: '상', price: 6800, date: date },
        { itemName: '계란 중란', unit: '30개', grade: '중', price: 6400, date: date },
        { itemName: '계란 유정란', unit: '30개', grade: '특', price: 12500, date: date },
        { itemName: '계란 유정란', unit: '30개', grade: '상', price: 11200, date: date },
        { itemName: '계란 유정란', unit: '30개', grade: '중', price: 10200, date: date },
        
        // 축산물 - 우유
        { itemName: '우유 일반', unit: '1리터', grade: '특', price: 2800, date: date },
        { itemName: '우유 일반', unit: '1리터', grade: '상', price: 2600, date: date },
        { itemName: '우유 일반', unit: '1리터', grade: '중', price: 2400, date: date },
        { itemName: '우유 저지방', unit: '1리터', grade: '특', price: 3000, date: date },
        { itemName: '우유 저지방', unit: '1리터', grade: '상', price: 2800, date: date },
        { itemName: '우유 저지방', unit: '1리터', grade: '중', price: 2600, date: date },
        { itemName: '우유 무지방', unit: '1리터', grade: '특', price: 2900, date: date },
        { itemName: '우유 무지방', unit: '1리터', grade: '상', price: 2700, date: date },
        { itemName: '우유 무지방', unit: '1리터', grade: '중', price: 2500, date: date },
        
        // 수산물 - 생선류
        { itemName: '고등어', unit: '1키로', grade: '특', price: 8500, date: date },
        { itemName: '고등어', unit: '1키로', grade: '상', price: 7200, date: date },
        { itemName: '고등어', unit: '1키로', grade: '중', price: 6200, date: date },
        { itemName: '삼치', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '삼치', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '삼치', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '꽁치', unit: '1키로', grade: '특', price: 6800, date: date },
        { itemName: '꽁치', unit: '1키로', grade: '상', price: 5800, date: date },
        { itemName: '꽁치', unit: '1키로', grade: '중', price: 5000, date: date },
        { itemName: '멸치', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '멸치', unit: '1키로', grade: '상', price: 11200, date: date },
        { itemName: '멸치', unit: '1키로', grade: '중', price: 10200, date: date },
        { itemName: '연어', unit: '1키로', grade: '특', price: 28500, date: date },
        { itemName: '연어', unit: '1키로', grade: '상', price: 25200, date: date },
        { itemName: '연어', unit: '1키로', grade: '중', price: 22500, date: date },
        { itemName: '참치', unit: '1키로', grade: '특', price: 32000, date: date },
        { itemName: '참치', unit: '1키로', grade: '상', price: 28500, date: date },
        { itemName: '참치', unit: '1키로', grade: '중', price: 25500, date: date },
        { itemName: '광어', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '광어', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '광어', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '우럭', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '우럭', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '우럭', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '도미', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '도미', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '도미', unit: '1키로', grade: '중', price: 17500, date: date },
        
        // 수산물 - 갑각류
        { itemName: '새우', unit: '1키로', grade: '특', price: 28500, date: date },
        { itemName: '새우', unit: '1키로', grade: '상', price: 25200, date: date },
        { itemName: '새우', unit: '1키로', grade: '중', price: 22500, date: date },
        { itemName: '게', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '게', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '게', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '랍스터', unit: '1키로', grade: '특', price: 45000, date: date },
        { itemName: '랍스터', unit: '1키로', grade: '상', price: 42000, date: date },
        { itemName: '랍스터', unit: '1키로', grade: '중', price: 39000, date: date },
        
        // 수산물 - 두족류
        { itemName: '오징어', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '오징어', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '오징어', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '문어', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '문어', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '문어', unit: '1키로', grade: '중', price: 17500, date: date },
        { itemName: '한치', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '한치', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '한치', unit: '1키로', grade: '중', price: 9500, date: date },
        
        // 수산물 - 조개류
        { itemName: '전복', unit: '1키로', grade: '특', price: 85000, date: date },
        { itemName: '전복', unit: '1키로', grade: '상', price: 75000, date: date },
        { itemName: '전복', unit: '1키로', grade: '중', price: 65000, date: date },
        { itemName: '소라', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '소라', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '소라', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '굴', unit: '1키로', grade: '특', price: 8500, date: date },
        { itemName: '굴', unit: '1키로', grade: '상', price: 7200, date: date },
        { itemName: '굴', unit: '1키로', grade: '중', price: 6200, date: date },
        { itemName: '홍합', unit: '1키로', grade: '특', price: 6800, date: date },
        { itemName: '홍합', unit: '1키로', grade: '상', price: 5800, date: date },
        { itemName: '홍합', unit: '1키로', grade: '중', price: 5000, date: date },
        { itemName: '바지락', unit: '1키로', grade: '특', price: 5800, date: date },
        { itemName: '바지락', unit: '1키로', grade: '상', price: 5200, date: date },
        { itemName: '바지락', unit: '1키로', grade: '중', price: 4600, date: date },
        { itemName: '조개', unit: '1키로', grade: '특', price: 7200, date: date },
        { itemName: '조개', unit: '1키로', grade: '상', price: 6200, date: date },
        { itemName: '조개', unit: '1키로', grade: '중', price: 5500, date: date },
        
        // 수산물 - 해조류
        { itemName: '미역', unit: '1키로', grade: '특', price: 8500, date: date },
        { itemName: '미역', unit: '1키로', grade: '상', price: 7200, date: date },
        { itemName: '미역', unit: '1키로', grade: '중', price: 6200, date: date },
        { itemName: '다시마', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '다시마', unit: '1키로', grade: '상', price: 11200, date: date },
        { itemName: '다시마', unit: '1키로', grade: '중', price: 10200, date: date },
        { itemName: '김', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '김', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '김', unit: '1키로', grade: '중', price: 14200, date: date },
        
        // 수산물 - 기타
        { itemName: '멍게', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '멍게', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '멍게', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '성게', unit: '1키로', grade: '특', price: 28500, date: date },
        { itemName: '성게', unit: '1키로', grade: '상', price: 25200, date: date },
        { itemName: '성게', unit: '1키로', grade: '중', price: 22500, date: date },
        
        // 농산물 추가 - 과일류
        { itemName: '사과', unit: '10키로상자', grade: '특', price: 45000, date: date },
        { itemName: '사과', unit: '10키로상자', grade: '상', price: 38000, date: date },
        { itemName: '사과', unit: '10키로상자', grade: '중', price: 32000, date: date },
        { itemName: '사과', unit: '10키로상자', grade: '하', price: 25000, date: date },
        { itemName: '배', unit: '10키로상자', grade: '특', price: 42000, date: date },
        { itemName: '배', unit: '10키로상자', grade: '상', price: 36000, date: date },
        { itemName: '배', unit: '10키로상자', grade: '중', price: 30000, date: date },
        { itemName: '배', unit: '10키로상자', grade: '하', price: 24000, date: date },
        { itemName: '복숭아', unit: '10키로상자', grade: '특', price: 48000, date: date },
        { itemName: '복숭아', unit: '10키로상자', grade: '상', price: 42000, date: date },
        { itemName: '복숭아', unit: '10키로상자', grade: '중', price: 36000, date: date },
        { itemName: '포도', unit: '5키로상자', grade: '특', price: 35000, date: date },
        { itemName: '포도', unit: '5키로상자', grade: '상', price: 30000, date: date },
        { itemName: '포도', unit: '5키로상자', grade: '중', price: 25000, date: date },
        { itemName: '수박', unit: '1개', grade: '특', price: 18000, date: date },
        { itemName: '수박', unit: '1개', grade: '상', price: 15000, date: date },
        { itemName: '수박', unit: '1개', grade: '중', price: 12000, date: date },
        { itemName: '참외', unit: '10키로상자', grade: '특', price: 28000, date: date },
        { itemName: '참외', unit: '10키로상자', grade: '상', price: 24000, date: date },
        { itemName: '참외', unit: '10키로상자', grade: '중', price: 20000, date: date },
        { itemName: '딸기', unit: '1키로상자', grade: '특', price: 15000, date: date },
        { itemName: '딸기', unit: '1키로상자', grade: '상', price: 12000, date: date },
        { itemName: '딸기', unit: '1키로상자', grade: '중', price: 10000, date: date },
        { itemName: '체리', unit: '1키로상자', grade: '특', price: 25000, date: date },
        { itemName: '체리', unit: '1키로상자', grade: '상', price: 22000, date: date },
        { itemName: '체리', unit: '1키로상자', grade: '중', price: 19000, date: date },
        { itemName: '자두', unit: '10키로상자', grade: '특', price: 32000, date: date },
        { itemName: '자두', unit: '10키로상자', grade: '상', price: 28000, date: date },
        { itemName: '자두', unit: '10키로상자', grade: '중', price: 24000, date: date },
        { itemName: '복분자', unit: '1키로상자', grade: '특', price: 18000, date: date },
        { itemName: '복분자', unit: '1키로상자', grade: '상', price: 15000, date: date },
        { itemName: '복분자', unit: '1키로상자', grade: '중', price: 12000, date: date },
        
        // 농산물 추가 - 채소류
        { itemName: '가지', unit: '10키로상자', grade: '특', price: 18500, date: date },
        { itemName: '가지', unit: '10키로상자', grade: '상', price: 16200, date: date },
        { itemName: '가지', unit: '10키로상자', grade: '중', price: 14200, date: date },
        { itemName: '호박', unit: '10키로상자', grade: '특', price: 12500, date: date },
        { itemName: '호박', unit: '10키로상자', grade: '상', price: 10800, date: date },
        { itemName: '호박', unit: '10키로상자', grade: '중', price: 9500, date: date },
        { itemName: '고추', unit: '4키로상자', grade: '특', price: 22500, date: date },
        { itemName: '고추', unit: '4키로상자', grade: '상', price: 19800, date: date },
        { itemName: '고추', unit: '4키로상자', grade: '중', price: 17500, date: date },
        { itemName: '피망', unit: '5키로상자', grade: '특', price: 28500, date: date },
        { itemName: '피망', unit: '5키로상자', grade: '상', price: 25200, date: date },
        { itemName: '피망', unit: '5키로상자', grade: '중', price: 22500, date: date },
        { itemName: '고수', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '고수', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '고수', unit: '1키로상자', grade: '중', price: 6200, date: date },
        { itemName: '쑥갓', unit: '1키로상자', grade: '특', price: 6800, date: date },
        { itemName: '쑥갓', unit: '1키로상자', grade: '상', price: 5800, date: date },
        { itemName: '쑥갓', unit: '1키로상자', grade: '중', price: 5000, date: date },
        { itemName: '미나리', unit: '1키로상자', grade: '특', price: 7200, date: date },
        { itemName: '미나리', unit: '1키로상자', grade: '상', price: 6200, date: date },
        { itemName: '미나리', unit: '1키로상자', grade: '중', price: 5500, date: date },
        { itemName: '달래', unit: '1키로상자', grade: '특', price: 12500, date: date },
        { itemName: '달래', unit: '1키로상자', grade: '상', price: 10800, date: date },
        { itemName: '달래', unit: '1키로상자', grade: '중', price: 9500, date: date },
        { itemName: '마늘', unit: '10키로상자', grade: '특', price: 45000, date: date },
        { itemName: '마늘', unit: '10키로상자', grade: '상', price: 42000, date: date },
        { itemName: '마늘', unit: '10키로상자', grade: '중', price: 39000, date: date },
        { itemName: '양파', unit: '20키로망대', grade: '하', price: 32000, date: date },
        { itemName: '대파', unit: '10키로상자', grade: '특', price: 12500, date: date },
        { itemName: '대파', unit: '10키로상자', grade: '상', price: 10800, date: date },
        { itemName: '대파', unit: '10키로상자', grade: '중', price: 9500, date: date },
        { itemName: '쪽파', unit: '1키로상자', grade: '하', price: 5500, date: date },
        { itemName: '부추', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '부추', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '부추', unit: '1키로상자', grade: '중', price: 6200, date: date },
        { itemName: '두릅', unit: '1키로상자', grade: '특', price: 18500, date: date },
        { itemName: '두릅', unit: '1키로상자', grade: '상', price: 16200, date: date },
        { itemName: '두릅', unit: '1키로상자', grade: '중', price: 14200, date: date },
        { itemName: '취나물', unit: '1키로상자', grade: '특', price: 12500, date: date },
        { itemName: '취나물', unit: '1키로상자', grade: '상', price: 10800, date: date },
        { itemName: '취나물', unit: '1키로상자', grade: '중', price: 9500, date: date },
        { itemName: '고사리', unit: '1키로상자', grade: '특', price: 15000, date: date },
        { itemName: '고사리', unit: '1키로상자', grade: '상', price: 13200, date: date },
        { itemName: '고사리', unit: '1키로상자', grade: '중', price: 11500, date: date },
        { itemName: '도라지', unit: '1키로상자', grade: '특', price: 12500, date: date },
        { itemName: '도라지', unit: '1키로상자', grade: '상', price: 10800, date: date },
        { itemName: '도라지', unit: '1키로상자', grade: '중', price: 9500, date: date },
        { itemName: '시래기', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '시래기', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '시래기', unit: '1키로상자', grade: '중', price: 6200, date: date },
        { itemName: '열무', unit: '4키로상자', grade: '특', price: 8500, date: date },
        { itemName: '열무', unit: '4키로상자', grade: '상', price: 7200, date: date },
        { itemName: '열무', unit: '4키로상자', grade: '중', price: 6200, date: date },
        { itemName: '쑥', unit: '1키로상자', grade: '특', price: 12500, date: date },
        { itemName: '쑥', unit: '1키로상자', grade: '상', price: 10800, date: date },
        { itemName: '쑥', unit: '1키로상자', grade: '중', price: 9500, date: date },
        { itemName: '나물', unit: '1키로상자', grade: '특', price: 8500, date: date },
        { itemName: '나물', unit: '1키로상자', grade: '상', price: 7200, date: date },
        { itemName: '나물', unit: '1키로상자', grade: '중', price: 6200, date: date },
        
        // 농산물 추가 - 곡물류
        { itemName: '쌀', unit: '20키로', grade: '특', price: 58000, date: date },
        { itemName: '쌀', unit: '20키로', grade: '상', price: 52000, date: date },
        { itemName: '쌀', unit: '20키로', grade: '중', price: 46000, date: date },
        { itemName: '보리', unit: '20키로', grade: '특', price: 45000, date: date },
        { itemName: '보리', unit: '20키로', grade: '상', price: 40000, date: date },
        { itemName: '보리', unit: '20키로', grade: '중', price: 35000, date: date },
        { itemName: '콩', unit: '20키로', grade: '특', price: 85000, date: date },
        { itemName: '콩', unit: '20키로', grade: '상', price: 75000, date: date },
        { itemName: '콩', unit: '20키로', grade: '중', price: 65000, date: date },
        { itemName: '팥', unit: '20키로', grade: '특', price: 125000, date: date },
        { itemName: '팥', unit: '20키로', grade: '상', price: 112000, date: date },
        { itemName: '팥', unit: '20키로', grade: '중', price: 100000, date: date },
        { itemName: '옥수수', unit: '10키로상자', grade: '특', price: 18500, date: date },
        { itemName: '옥수수', unit: '10키로상자', grade: '상', price: 16200, date: date },
        { itemName: '옥수수', unit: '10키로상자', grade: '중', price: 14200, date: date },
        { itemName: '땅콩', unit: '10키로상자', grade: '특', price: 45000, date: date },
        { itemName: '땅콩', unit: '10키로상자', grade: '상', price: 40000, date: date },
        { itemName: '땅콩', unit: '10키로상자', grade: '중', price: 35000, date: date },
        { itemName: '들깨', unit: '10키로상자', grade: '특', price: 85000, date: date },
        { itemName: '들깨', unit: '10키로상자', grade: '상', price: 75000, date: date },
        { itemName: '들깨', unit: '10키로상자', grade: '중', price: 65000, date: date },
        
        // 축산물 추가 - 기타
        { itemName: '오리', unit: '1마리', grade: '특', price: 12500, date: date },
        { itemName: '오리', unit: '1마리', grade: '상', price: 11200, date: date },
        { itemName: '오리', unit: '1마리', grade: '중', price: 10200, date: date },
        { itemName: '오리고기', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '오리고기', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '오리고기', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '양고기', unit: '1키로', grade: '특', price: 35000, date: date },
        { itemName: '양고기', unit: '1키로', grade: '상', price: 32000, date: date },
        { itemName: '양고기', unit: '1키로', grade: '중', price: 29000, date: date },
        { itemName: '염소고기', unit: '1키로', grade: '특', price: 32000, date: date },
        { itemName: '염소고기', unit: '1키로', grade: '상', price: 29000, date: date },
        { itemName: '염소고기', unit: '1키로', grade: '중', price: 26000, date: date },
        { itemName: '메추리알', unit: '30개', grade: '특', price: 8500, date: date },
        { itemName: '메추리알', unit: '30개', grade: '상', price: 7200, date: date },
        { itemName: '메추리알', unit: '30개', grade: '중', price: 6200, date: date },
        { itemName: '오리알', unit: '30개', grade: '특', price: 12500, date: date },
        { itemName: '오리알', unit: '30개', grade: '상', price: 11200, date: date },
        { itemName: '오리알', unit: '30개', grade: '중', price: 10200, date: date },
        { itemName: '거위알', unit: '30개', grade: '특', price: 18500, date: date },
        { itemName: '거위알', unit: '30개', grade: '상', price: 16200, date: date },
        { itemName: '거위알', unit: '30개', grade: '중', price: 14200, date: date },
        { itemName: '치즈', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '치즈', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '치즈', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '버터', unit: '1키로', grade: '특', price: 25000, date: date },
        { itemName: '버터', unit: '1키로', grade: '상', price: 22000, date: date },
        { itemName: '버터', unit: '1키로', grade: '중', price: 19000, date: date },
        { itemName: '요구르트', unit: '1리터', grade: '특', price: 3500, date: date },
        { itemName: '요구르트', unit: '1리터', grade: '상', price: 3200, date: date },
        { itemName: '요구르트', unit: '1리터', grade: '중', price: 2900, date: date },
        { itemName: '두부', unit: '1키로', grade: '특', price: 4500, date: date },
        { itemName: '두부', unit: '1키로', grade: '상', price: 4000, date: date },
        { itemName: '두부', unit: '1키로', grade: '중', price: 3500, date: date },
        { itemName: '순두부', unit: '1키로', grade: '특', price: 5500, date: date },
        { itemName: '순두부', unit: '1키로', grade: '상', price: 5000, date: date },
        { itemName: '순두부', unit: '1키로', grade: '중', price: 4500, date: date },
        
        // 수산물 추가 - 생선류
        { itemName: '정어리', unit: '1키로', grade: '특', price: 6800, date: date },
        { itemName: '정어리', unit: '1키로', grade: '상', price: 5800, date: date },
        { itemName: '정어리', unit: '1키로', grade: '중', price: 5000, date: date },
        { itemName: '전갱이', unit: '1키로', grade: '특', price: 7200, date: date },
        { itemName: '전갱이', unit: '1키로', grade: '상', price: 6200, date: date },
        { itemName: '전갱이', unit: '1키로', grade: '중', price: 5500, date: date },
        { itemName: '농어', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '농어', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '농어', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '붕어', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '붕어', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '붕어', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '잉어', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '잉어', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '잉어', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '메기', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '메기', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '메기', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '가자미', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '가자미', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '가자미', unit: '1키로', grade: '중', price: 17500, date: date },
        { itemName: '도다리', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '도다리', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '도다리', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '넙치', unit: '1키로', grade: '특', price: 28500, date: date },
        { itemName: '넙치', unit: '1키로', grade: '상', price: 25200, date: date },
        { itemName: '넙치', unit: '1키로', grade: '중', price: 22500, date: date },
        { itemName: '병어', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '병어', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '병어', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '숭어', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '숭어', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '숭어', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '민어', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '민어', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '민어', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '조기', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '조기', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '조기', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '전어', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '전어', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '전어', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '고등어', unit: '1키로', grade: '하', price: 5500, date: date },
        { itemName: '삼치', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '꽁치', unit: '1키로', grade: '하', price: 4200, date: date },
        { itemName: '멸치', unit: '1키로', grade: '하', price: 9200, date: date },
        { itemName: '연어', unit: '1키로', grade: '하', price: 20000, date: date },
        { itemName: '참치', unit: '1키로', grade: '하', price: 23000, date: date },
        { itemName: '광어', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '우럭', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '도미', unit: '1키로', grade: '하', price: 15500, date: date },
        
        // 수산물 추가 - 갑각류
        { itemName: '새우', unit: '1키로', grade: '하', price: 20000, date: date },
        { itemName: '게', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '랍스터', unit: '1키로', grade: '하', price: 36000, date: date },
        { itemName: '꽃게', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '꽃게', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '꽃게', unit: '1키로', grade: '중', price: 17500, date: date },
        { itemName: '꽃게', unit: '1키로', grade: '하', price: 15500, date: date },
        { itemName: '대게', unit: '1키로', grade: '특', price: 85000, date: date },
        { itemName: '대게', unit: '1키로', grade: '상', price: 75000, date: date },
        { itemName: '대게', unit: '1키로', grade: '중', price: 65000, date: date },
        { itemName: '대게', unit: '1키로', grade: '하', price: 55000, date: date },
        { itemName: '킹크랩', unit: '1키로', grade: '특', price: 95000, date: date },
        { itemName: '킹크랩', unit: '1키로', grade: '상', price: 85000, date: date },
        { itemName: '킹크랩', unit: '1키로', grade: '중', price: 75000, date: date },
        { itemName: '킹크랩', unit: '1키로', grade: '하', price: 65000, date: date },
        { itemName: '홍게', unit: '1키로', grade: '특', price: 28500, date: date },
        { itemName: '홍게', unit: '1키로', grade: '상', price: 25200, date: date },
        { itemName: '홍게', unit: '1키로', grade: '중', price: 22500, date: date },
        { itemName: '홍게', unit: '1키로', grade: '하', price: 20000, date: date },
        { itemName: '방게', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '방게', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '방게', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '방게', unit: '1키로', grade: '하', price: 8500, date: date },
        
        // 수산물 추가 - 두족류
        { itemName: '오징어', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '문어', unit: '1키로', grade: '하', price: 15500, date: date },
        { itemName: '한치', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '쭈꾸미', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '쭈꾸미', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '쭈꾸미', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '쭈꾸미', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '낙지', unit: '1키로', grade: '특', price: 22500, date: date },
        { itemName: '낙지', unit: '1키로', grade: '상', price: 19800, date: date },
        { itemName: '낙지', unit: '1키로', grade: '중', price: 17500, date: date },
        { itemName: '낙지', unit: '1키로', grade: '하', price: 15500, date: date },
        { itemName: '주꾸미', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '주꾸미', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '주꾸미', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '주꾸미', unit: '1키로', grade: '하', price: 8500, date: date },
        
        // 수산물 추가 - 조개류
        { itemName: '전복', unit: '1키로', grade: '하', price: 55000, date: date },
        { itemName: '소라', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '굴', unit: '1키로', grade: '하', price: 5500, date: date },
        { itemName: '홍합', unit: '1키로', grade: '하', price: 4200, date: date },
        { itemName: '바지락', unit: '1키로', grade: '하', price: 4000, date: date },
        { itemName: '조개', unit: '1키로', grade: '하', price: 5000, date: date },
        { itemName: '대합', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '대합', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '대합', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '대합', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '피조개', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '피조개', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '피조개', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '피조개', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '가리비', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '가리비', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '가리비', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '가리비', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '관자', unit: '1키로', grade: '특', price: 85000, date: date },
        { itemName: '관자', unit: '1키로', grade: '상', price: 75000, date: date },
        { itemName: '관자', unit: '1키로', grade: '중', price: 65000, date: date },
        { itemName: '관자', unit: '1키로', grade: '하', price: 55000, date: date },
        { itemName: '키조개', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '키조개', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '키조개', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '키조개', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '백합', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '백합', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '백합', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '백합', unit: '1키로', grade: '하', price: 12500, date: date },
        
        // 수산물 추가 - 해조류
        { itemName: '미역', unit: '1키로', grade: '하', price: 5500, date: date },
        { itemName: '다시마', unit: '1키로', grade: '하', price: 9200, date: date },
        { itemName: '김', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '톳', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '톳', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '톳', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '톳', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '청각', unit: '1키로', grade: '특', price: 18500, date: date },
        { itemName: '청각', unit: '1키로', grade: '상', price: 16200, date: date },
        { itemName: '청각', unit: '1키로', grade: '중', price: 14200, date: date },
        { itemName: '청각', unit: '1키로', grade: '하', price: 12500, date: date },
        { itemName: '매생이', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '매생이', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '매생이', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '매생이', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '곰피', unit: '1키로', grade: '특', price: 8500, date: date },
        { itemName: '곰피', unit: '1키로', grade: '상', price: 7200, date: date },
        { itemName: '곰피', unit: '1키로', grade: '중', price: 6200, date: date },
        { itemName: '곰피', unit: '1키로', grade: '하', price: 5500, date: date },
        
        // 수산물 추가 - 기타
        { itemName: '멍게', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '성게', unit: '1키로', grade: '하', price: 20000, date: date },
        { itemName: '해삼', unit: '1키로', grade: '특', price: 185000, date: date },
        { itemName: '해삼', unit: '1키로', grade: '상', price: 162000, date: date },
        { itemName: '해삼', unit: '1키로', grade: '중', price: 142000, date: date },
        { itemName: '해삼', unit: '1키로', grade: '하', price: 125000, date: date },
        { itemName: '말미잘', unit: '1키로', grade: '특', price: 12500, date: date },
        { itemName: '말미잘', unit: '1키로', grade: '상', price: 10800, date: date },
        { itemName: '말미잘', unit: '1키로', grade: '중', price: 9500, date: date },
        { itemName: '말미잘', unit: '1키로', grade: '하', price: 8500, date: date },
        { itemName: '멍게알', unit: '1키로', grade: '특', price: 35000, date: date },
        { itemName: '멍게알', unit: '1키로', grade: '상', price: 32000, date: date },
        { itemName: '멍게알', unit: '1키로', grade: '중', price: 29000, date: date },
        { itemName: '멍게알', unit: '1키로', grade: '하', price: 26000, date: date },
        { itemName: '성게알', unit: '1키로', grade: '특', price: 85000, date: date },
        { itemName: '성게알', unit: '1키로', grade: '상', price: 75000, date: date },
        { itemName: '성게알', unit: '1키로', grade: '중', price: 65000, date: date },
        { itemName: '성게알', unit: '1키로', grade: '하', price: 55000, date: date },
    ];

    let filteredItems = sampleItems;

    // 카테고리 필터링
    if (category === 'agricultural') {
        filteredItems = filteredItems.filter(function(item) {
            return !isLivestock(item.itemName) && !isSeafood(item.itemName);
        });
    } else if (category === 'livestock') {
        filteredItems = filteredItems.filter(function(item) {
            return isLivestock(item.itemName);
        });
    } else if (category === 'seafood') {
        filteredItems = filteredItems.filter(function(item) {
            return isSeafood(item.itemName);
        });
    }
    // category === 'all'이면 필터링 안함

    // 검색어가 있으면 필터링
    if (itemName) {
        filteredItems = filteredItems.filter(function(item) {
            return item.itemName.includes(itemName);
        });
    }

    return filteredItems;
}

/**
 * 유틸리티 함수들
 */

function formatDateInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}/${day}`;
}

function formatNumber(num) {
    return num.toLocaleString('ko-KR');
}

function getGradeClass(grade) {
    const gradeMap = {
        '특': 'grade-special',
        '상': 'grade-high',
        '중': 'grade-medium',
        '하': 'grade-low'
    };
    return gradeMap[grade] || 'grade-low';
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

