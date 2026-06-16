"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

// 결제 성공 화면이 뜨면 장바구니를 비운다.
export default function ClearCartOnMount() {
  const { clear } = useCart();
  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
