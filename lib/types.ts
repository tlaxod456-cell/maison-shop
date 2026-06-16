// 상품 한 개의 데이터 모양
export type Product = {
  id: string;
  name: string;
  brand: string;
  description: string | null;
  price: number; // 원(KRW)
  image_url: string | null;
  category: string;
  stock: number;
  created_at: string;
};

// 장바구니에 담긴 한 줄(상품 + 수량)
export type CartItem = {
  id: string; // product id
  name: string;
  brand: string;
  price: number;
  image_url: string | null;
  quantity: number;
};
