import { Router } from 'express';
import { getItems, searchItems, getPopularItems } from '../controllers/itemController';

export const itemRoutes = Router();

// 모든 품목 목록
itemRoutes.get('/', getItems);

// 품목 검색
itemRoutes.get('/search', searchItems);

// 인기 검색어
itemRoutes.get('/popular', getPopularItems);

