import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface PriceChartProps {
  data: any;
  itemName: string;
}

const PriceChart = ({ data, itemName }: PriceChartProps) => {
  if (!data || Object.keys(data).length === 0) {
    return <div className="text-center py-8 text-gray-500">데이터가 없습니다.</div>;
  }

  // 데이터 변환
  const dates = Object.keys(data).sort();
  const datasets: any[] = [];

  // 등급별로 데이터셋 생성
  const grades = ['특', '상', '중', '하'];
  const colors = {
    '특': 'rgb(147, 51, 234)',
    '상': 'rgb(59, 130, 246)',
    '중': 'rgb(34, 197, 94)',
    '하': 'rgb(107, 114, 128)',
  };

  grades.forEach((grade) => {
    const prices = dates.map((date) => {
      const dayData = data[date];
      if (!dayData) return null;
      const priceEntry = dayData.find((p: any) => p.grade === grade);
      return priceEntry ? priceEntry.price : null;
    });

    if (prices.some((p) => p !== null)) {
      datasets.push({
        label: `${grade}등급`,
        data: prices,
        borderColor: colors[grade as keyof typeof colors],
        backgroundColor: colors[grade as keyof typeof colors] + '20',
        tension: 0.1,
      });
    }
  });

  const chartData = {
    labels: dates,
    datasets,
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `${itemName} 가격 추이`,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: function(value: any) {
            return value.toLocaleString() + '원';
          },
        },
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default PriceChart;

