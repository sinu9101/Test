import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPopularItems, getPrices } from '../services/api';
import SearchBar from '../components/SearchBar';
import DatePicker from '../components/DatePicker';

const Home = () => {
  const navigate = useNavigate();
  const [popularItems, setPopularItems] = useState<{ name: string; count: number }[]>([]);
  const [recentPrices, setRecentPrices] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    loadPopularItems();
    loadRecentPrices();
  }, []);

  const loadPopularItems = async () => {
    try {
      const response = await getPopularItems();
      if (response.success) {
        setPopularItems(response.data);
      }
    } catch (error) {
      console.error('인기 검색어 로드 실패:', error);
    }
  };

  const loadRecentPrices = async () => {
    try {
      const response = await getPrices({ date: selectedDate });
      if (response.success) {
        setRecentPrices(response.data.slice(0, 10));
      }
    } catch (error) {
      console.error('최근 가격 로드 실패:', error);
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    loadRecentPrices();
  };

  return (
    <div className="space-y-8">
      {/* 검색 섹션 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">품목 검색</h2>
        <SearchBar onSearch={(query) => navigate(`/prices?itemName=${encodeURIComponent(query)}`)} />
      </div>

      {/* 날짜 선택 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">날짜별 가격 조회</h2>
        <DatePicker value={selectedDate} onChange={handleDateChange} />
        <button
          onClick={() => navigate(`/prices?date=${selectedDate}`)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          가격 조회하기
        </button>
      </div>

      {/* 인기 검색어 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">인기 검색어</h2>
        <div className="flex flex-wrap gap-2">
          {popularItems.map((item, index) => (
            <button
              key={index}
              onClick={() => navigate(`/prices?itemName=${encodeURIComponent(item.name)}`)}
              className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 transition"
            >
              {index + 1}. {item.name}
            </button>
          ))}
        </div>
      </div>

      {/* 최근 가격 정보 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">최근 가격 정보</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">품목명</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">단위</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">등급</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">가격</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentPrices.map((price) => (
                <tr key={price.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {price.itemName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {price.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {price.grade}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {price.price.toLocaleString()}원
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;

