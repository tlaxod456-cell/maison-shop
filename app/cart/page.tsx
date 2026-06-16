"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatKRW } from "@/lib/format";

export default function CartPage() {
  const { items, setQuantity, remove, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <h1 className="font-serif text-3xl text-ink">장바구니가 비어 있어요</h1>
        <p className="mt-4 text-muted">마음에 드는 명품을 담아보세요.</p>
        <Link
          href="/products"
          className="mt-8 inline-block bg-accent px-8 py-3 text-sm tracking-widest text-white hover:bg-accent-dark"
        >
          컬렉션 보기
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="font-serif text-4xl text-ink">장바구니</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_320px]">
        {/* 품목 목록 */}
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.id} className="flex gap-5 py-6">
              <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-paper">
                {item.image_url && (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col">
                <p className="text-xs uppercase tracking-widest text-muted">
                  {item.brand}
                </p>
                <p className="font-serif text-lg text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-ink/80">
                  {formatKRW(item.price)}
                </p>

                <div className="mt-auto flex items-center gap-4 pt-3">
                  <div className="flex items-center border border-line">
                    <button
                      onClick={() => setQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 text-ink hover:text-accent"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 text-ink hover:text-accent"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(item.id)}
                    className="text-sm text-muted hover:text-accent"
                  >
                    삭제
                  </button>
                </div>
              </div>

              <p className="self-center text-sm font-medium text-ink">
                {formatKRW(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        {/* 합계 / 결제 */}
        <aside className="h-fit border border-line bg-paper p-6">
          <h2 className="font-serif text-xl text-ink">주문 요약</h2>
          <div className="mt-5 flex justify-between text-sm text-muted">
            <span>상품 합계</span>
            <span className="text-ink">{formatKRW(total)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>배송비</span>
            <span className="text-ink">무료</span>
          </div>
          <div className="mt-5 flex justify-between border-t border-line pt-5 text-base">
            <span className="text-ink">총 결제금액</span>
            <span className="font-semibold text-accent">
              {formatKRW(total)}
            </span>
          </div>
          <Link
            href="/checkout"
            className="mt-6 block bg-accent py-4 text-center text-sm tracking-widest text-white hover:bg-accent-dark"
          >
            주문하기
          </Link>
        </aside>
      </div>
    </div>
  );
}
