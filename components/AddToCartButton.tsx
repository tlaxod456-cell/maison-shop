"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/types";

export default function AddToCartButton({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;

  function handleAdd() {
    add(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        onClick={handleAdd}
        disabled={soldOut}
        className="flex-1 border border-ink px-8 py-4 text-sm tracking-widest text-ink transition-colors hover:bg-ink hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
      >
        {soldOut ? "품절" : added ? "담겼습니다 ✓" : "장바구니 담기"}
      </button>
      <button
        onClick={() => {
          add(product, 1);
          router.push("/cart");
        }}
        disabled={soldOut}
        className="flex-1 bg-accent px-8 py-4 text-sm tracking-widest text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
      >
        바로 구매
      </button>
    </div>
  );
}
