import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getPrices, exportPrices } from '../services/api';
import { Price } from '../types';
import PriceTable from '../components/PriceTable';
import DatePicker from '../components/DatePicker';

const PriceList = () => {
  const [searchParams] = useSearchParams();
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(searchParams.get('date') || new Date().toISOString().split('T')[0]);
  const [itemName, setItemName] = useState(searchParams.get('itemName') || '');
  const [grade, setGrade] = useState('');

  useEffect(() => {
    loadPrices();
  }, [date, itemName, grade]);

  const loadPrices = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (date) params.date = date;
      if (itemName) params.itemName = itemName;
      if (grade) params.grade = grade;

      const response = await getPrices(params);
      if (response.success) {
        setPrices(response.data);
      }
    } catch (error) {
      console.error('가격 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const params: any = {};
      if (date) params.date = date;
      if (itemName) params.itemName = itemName;

      const blob = await exportPrices(params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `가락시장_가격정보_${date || '전체'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('엑셀 다운로드 실패:', error);
      alert('엑셀 다운로드 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">가격 조회</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">날짜</label>
            <DatePicker value={date} onChange={setDate} />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">품목명</label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="품목명 입력"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">등급</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">전체</option>
              <option value="특">특</option>
              <option value="상">상</option>
              <option value="중">중</option>
              <option value="하">하</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadPrices}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            조회
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            엑셀 다운로드
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">로딩 중...</div>
      ) : (
        <PriceTable prices={prices} />
      )}
    </div>
  );
};

export default PriceList;

