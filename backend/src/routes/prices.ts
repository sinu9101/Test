import { Router } from 'express';
import { getPrices, getPriceTrend, exportPrices } from '../controllers/priceController';

export const priceRoutes = Router();

// 날짜별 또는 품목별 가격 조회
priceRoutes.get('/', getPrices);

// 가격 추이 조회
priceRoutes.get('/trend', getPriceTrend);

// 엑셀 다운로드
priceRoutes.get('/export', exportPrices);

