/**
 * 품목 상세 페이지 (item.html) JavaScript
 */

let priceChart;

$(document).ready(function() {
    // URL 파라미터에서 품목명 가져오기
    const itemName = getUrlParameter('name');
    
    if (!itemName) {
        $('#chartContainer').html(createEmptyState('품목명이 지정되지 않았습니다.'));
        return;
    }
    
    // 제목 업데이트
    $('#itemTitle').html(`
        <i class="fas fa-chart-line me-2 text-primary"></i>${itemName} 가격 추이
    `);
    
    // 날짜 초기화 (최근 30일)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    
    $('#startDate').val(formatDateInput(startDate));
    $('#endDate').val(formatDateInput(endDate));
    
    // 폼 제출
    $('#periodForm').on('submit', function(e) {
        e.preventDefault();
        loadPriceTrend(itemName);
    });
    
    // 초기 로드
    loadPriceTrend(itemName);
});

/**
 * 가격 추이 로드 및 차트 그리기
 */
function loadPriceTrend(itemName) {
    const startDate = $('#startDate').val();
    const endDate = $('#endDate').val();
    
    if (!startDate || !endDate) {
        showError('시작일과 종료일을 모두 선택해주세요.');
        return;
    }
    
    const $container = $('#chartContainer');
    toggleLoading($container, true);
    
    getPriceTrend({
        itemName: itemName,
        startDate: startDate,
        endDate: endDate
    })
        .done(function(response) {
            if (response.success && response.data) {
                renderChart(response.data, itemName);
            } else {
                $container.html(createEmptyState('가격 추이 데이터가 없습니다.'));
            }
        })
        .fail(function(xhr) {
            console.error('가격 추이 로드 실패:', xhr);
            $container.html('<p class="text-danger text-center py-4">가격 추이를 불러오는 중 오류가 발생했습니다.</p>');
        });
}

/**
 * 차트 렌더링
 */
function renderChart(trendData, itemName) {
    const $container = $('#chartContainer');
    $container.html('<canvas id="priceChart"></canvas>');
    
    // 날짜 정렬
    const dates = Object.keys(trendData).sort();
    
    // 등급별 데이터셋 생성
    const grades = ['특', '상', '중', '하'];
    const colors = {
        '특': 'rgb(147, 51, 234)',
        '상': 'rgb(59, 130, 246)',
        '중': 'rgb(34, 197, 94)',
        '하': 'rgb(107, 114, 128)'
    };
    
    const datasets = [];
    
    grades.forEach(function(grade) {
        const data = dates.map(function(date) {
            const dayData = trendData[date];
            if (!dayData || !Array.isArray(dayData)) return null;
            
            const priceEntry = dayData.find(function(p) {
                return p.grade === grade;
            });
            
            return priceEntry ? priceEntry.price : null;
        });
        
        // 데이터가 하나라도 있으면 추가
        if (data.some(function(d) { return d !== null; })) {
            datasets.push({
                label: grade + '등급',
                data: data,
                borderColor: colors[grade],
                backgroundColor: colors[grade].replace('rgb', 'rgba').replace(')', ', 0.2)'),
                tension: 0.1,
                fill: false
            });
        }
    });
    
    // 기존 차트 제거
    if (priceChart) {
        priceChart.destroy();
    }
    
    // 새 차트 생성
    const ctx = document.getElementById('priceChart').getContext('2d');
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: itemName + ' 가격 추이',
                    font: {
                        size: 18,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatNumber(context.parsed.y) + '원';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: function(value) {
                            return formatNumber(value) + '원';
                        }
                    }
                }
            }
        }
    });
    
    // 컨테이너 높이 설정
    $container.css('min-height', '400px');
}

