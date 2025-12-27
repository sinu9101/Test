import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPriceTrend } from '../services/api';
import PriceChart from '../components/PriceChart';

const ItemDetail = () => {
  const { name } = useParams<{ name: string }>();
  const [trendData, setTrendData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (name) {
      loadTrend();
    }
  }, [name, startDate, endDate]);

  const loadTrend = async () => {
    if (!name) return;
    
    setLoading(true);
    try {
      const response = await getPriceTrend({
        itemName: name,
        startDate,
        endDate,
      });
      if (response.success) {
        setTrendData(response.data);
      }
    } catch (error) {
      console.error('가격 추이 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">{name} 가격 추이</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">시작일</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">종료일</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">로딩 중...</div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6">
          <PriceChart data={trendData} itemName={name || ''} />
        </div>
      )}
    </div>
  );
};

export default ItemDetail;

