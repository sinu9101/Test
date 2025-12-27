export interface PriceData {
  itemName: string;
  unit: string;
  grade: string;
  price: number;
  date: string;
}

export interface ScrapedPrice {
  itemName: string;
  unit: string;
  grade: '특' | '상' | '중' | '하';
  price: number;
  date: Date;
}

export interface PriceQuery {
  date?: string;
  itemName?: string;
  grade?: string;
  startDate?: string;
  endDate?: string;
}

