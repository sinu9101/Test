export interface Price {
  id: number;
  itemName: string;
  unit: string;
  grade: string;
  price: number;
  date: string;
  item: {
    id: number;
    name: string;
    category: string | null;
  };
}

export interface Item {
  id: number;
  name: string;
  category: string | null;
  _count: {
    prices: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  error?: string;
}

