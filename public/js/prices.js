/**
 * 가격 조회 페이지 (prices.html) JavaScript
 */

let priceTable;

$(document).ready(function() {
    // URL 파라미터에서 필터 값 가져오기
    const urlDate = getUrlParameter('date');
    const urlItemName = getUrlParameter('itemName');
    
    if (urlDate) {
        $('#filterDate').val(urlDate);
    } else {
        // 오늘 날짜로 초기화
        $('#filterDate').val(getTodayDate());
    }
    
    if (urlItemName) {
        $('#filterItemName').val(urlItemName);
    }

    // 필터 폼 제출
    $('#filterForm').on('submit', function(e) {
        e.preventDefault();
        loadPrices();
    });

    // 엑셀 다운로드 버튼
    $('#exportBtn').on('click', function() {
        const params = getFilterParams();
        exportPrices(params);
    });

    // 초기 로드
    loadPrices();
});

/**
 * 필터 파라미터 가져오기
 */
function getFilterParams() {
    const params = {};
    
    const date = $('#filterDate').val();
    if (date) params.date = date;
    
    const itemName = $('#filterItemName').val().trim();
    if (itemName) params.itemName = itemName;
    
    const grade = $('#filterGrade').val();
    if (grade) params.grade = grade;
    
    return params;
}

/**
 * 가격 데이터 로드 및 테이블 업데이트
 */
function loadPrices() {
    const params = getFilterParams();
    const $tbody = $('#priceTable tbody');
    
    // 로딩 표시
    toggleLoading($tbody, true);
    
    getPrices(params)
        .done(function(response) {
            if (response.success && response.data.length > 0) {
                renderPriceTable(response.data);
            } else {
                $tbody.html(`
                    <tr>
                        <td colspan="5" class="text-center py-4">
                            ${createEmptyState('조회된 가격 정보가 없습니다.')}
                        </td>
                    </tr>
                `);
            }
        })
        .fail(function(xhr) {
            console.error('가격 로드 실패:', xhr);
            $tbody.html(`
                <tr>
                    <td colspan="5" class="text-center py-4 text-danger">
                        가격 정보를 불러오는 중 오류가 발생했습니다.
                    </td>
                </tr>
            `);
        });
}

/**
 * 가격 테이블 렌더링
 */
function renderPriceTable(prices) {
    const $tbody = $('#priceTable tbody');
    $tbody.empty();
    
    prices.forEach(function(price) {
        const row = `
            <tr onclick="window.location.href='item.html?name=${encodeURIComponent(price.itemName)}'">
                <td>${price.itemName}</td>
                <td>${price.unit}</td>
                <td>${createGradeBadge(price.grade)}</td>
                <td class="price">${formatNumber(price.price)}원</td>
                <td>${formatDate(price.date)}</td>
            </tr>
        `;
        $tbody.append(row);
    });
    
    // DataTables 초기화 (이미 초기화된 경우 제거 후 재초기화)
    if (priceTable) {
        priceTable.destroy();
    }
    
    priceTable = $('#priceTable').DataTable({
        language: {
            url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/ko.json'
        },
        order: [[4, 'desc']], // 날짜 내림차순
        pageLength: 25,
        lengthMenu: [[10, 25, 50, 100, -1], [10, 25, 50, 100, '전체']],
        columnDefs: [
            { orderable: true, targets: [0, 1, 2, 3, 4] }
        ]
    });
}

