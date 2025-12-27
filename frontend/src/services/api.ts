import axios from 'axios';
import { Price, Item, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 가격 조회
export const getPrices = async (params?: {
  date?: string;
  itemName?: string;
  grade?: string;
}): Promise<ApiResponse<Price[]>> => {
  const response = await api.get('/api/prices', { params });
  return response.data;
};

// 가격 추이
export const getPriceTrend = async (params: {
  itemName: string;
  startDate: string;
  endDate: string;
  grade?: string;
  unit?: string;
}): Promise<ApiResponse<any>> => {
  const response = await api.get('/api/prices/trend', { params });
  return response.data;
};

// 품목 목록
export const getItems = async (): Promise<ApiResponse<Item[]>> => {
  const response = await api.get('/api/items');
  return response.data;
};

// 품목 검색
export const searchItems = async (query: string): Promise<ApiResponse<Item[]>> => {
  const response = await api.get('/api/items/search', { params: { q: query } });
  return response.data;
};

// 인기 검색어
export const getPopularItems = async (): Promise<ApiResponse<{ name: string; count: number }[]>> => {
  const response = await api.get('/api/items/popular');
  return response.data;
};

// 엑셀 다운로드
export const exportPrices = async (params?: {
  date?: string;
  itemName?: string;
  startDate?: string;
  endDate?: string;
}): Promise<Blob> => {
  const response = await api.get('/api/prices/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

