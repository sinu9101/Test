/**
 * 메인 페이지 (index.html) JavaScript
 */

$(document).ready(function() {
    // 오늘 날짜로 초기화
    const today = getTodayDate();
    $('#datePicker').val(today);

    // 검색 폼 제출
    $('#searchForm').on('submit', function(e) {
        e.preventDefault();
        const query = $('#searchInput').val().trim();
        if (query) {
            window.location.href = `prices.html?itemName=${encodeURIComponent(query)}`;
        }
    });

    // 가격 조회 버튼 클릭
    $('#viewPricesBtn').on('click', function() {
        const date = $('#datePicker').val();
        if (date) {
            window.location.href = `prices.html?date=${date}`;
        }
    });

    // 인기 검색어 로드
    loadPopularItems();

    // 최근 가격 정보 로드
    loadRecentPrices();
});

/**
 * 인기 검색어 로드
 */
function loadPopularItems() {
    getPopularItems()
        .done(function(response) {
            if (response.success && response.data.length > 0) {
                const $container = $('#popularItems');
                $container.empty();
                
                response.data.forEach(function(item, index) {
                    const $btn = $('<button>')
                        .addClass('btn btn-outline-primary popular-item')
                        .text(`${index + 1}. ${item.name}`)
                        .on('click', function() {
                            window.location.href = `prices.html?itemName=${encodeURIComponent(item.name)}`;
                        });
                    $container.append($btn);
                });
            } else {
                $('#popularItems').html(createEmptyState('인기 검색어가 없습니다.'));
            }
        })
        .fail(function(xhr) {
            console.error('인기 검색어 로드 실패:', xhr);
            $('#popularItems').html('<p class="text-muted">인기 검색어를 불러올 수 없습니다.</p>');
        });
}

/**
 * 최근 가격 정보 로드
 */
function loadRecentPrices() {
    const date = $('#datePicker').val();
    
    getPrices({ date: date })
        .done(function(response) {
            const $container = $('#recentPrices');
            
            if (response.success && response.data.length > 0) {
                const prices = response.data.slice(0, 10); // 최대 10개
                let html = `
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead class="table-light">
                                <tr>
                                    <th>품목명</th>
                                    <th>단위</th>
                                    <th>등급</th>
                                    <th>가격</th>
                                </tr>
                            </thead>
                            <tbody>
                `;
                
                prices.forEach(function(price) {
                    html += `
                        <tr onclick="window.location.href='item.html?name=${encodeURIComponent(price.itemName)}'">
                            <td>${price.itemName}</td>
                            <td>${price.unit}</td>
                            <td>${createGradeBadge(price.grade)}</td>
                            <td class="price">${formatNumber(price.price)}원</td>
                        </tr>
                    `;
                });
                
                html += `
                            </tbody>
                        </table>
                    </div>
                `;
                
                $container.html(html).addClass('fade-in');
            } else {
                $container.html(createEmptyState('조회된 가격 정보가 없습니다.'));
            }
        })
        .fail(function(xhr) {
            console.error('가격 정보 로드 실패:', xhr);
            $('#recentPrices').html('<p class="text-muted">가격 정보를 불러올 수 없습니다.</p>');
        });
}

