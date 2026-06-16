"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  loadTossPayments,
  ANONYMOUS,
} from "@tosspayments/tosspayments-sdk";
import { useCart } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";
import { formatKRW } from "@/lib/format";

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total } = useCart();
  const supabase = createClient();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 로그인 확인 (비로그인 시 로그인 페이지로)
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/login?next=/checkout");
      } else {
        setEmail(data.user.email ?? "");
        setChecking(false);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePay() {
    if (items.length === 0) {
      setError("장바구니가 비어 있습니다.");
      return;
    }
    setPaying(true);
    setError(null);

    try {
      // 1) 서버에 주문(대기) 생성 — 금액은 서버가 다시 계산함
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
          customerName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "주문 생성 실패");

      // 2) 토스 결제창 띄우기
      const tossPayments = await loadTossPayments(CLIENT_KEY);
      const payment = tossPayments.payment({ customerKey: ANONYMOUS });

      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: data.amount },
        orderId: data.orderId,
        orderName: data.orderName,
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout/fail`,
        customerEmail: email || undefined,
        customerName: customerName || undefined,
        card: {
          useEscrow: false,
          flowMode: "DEFAULT",
          useCardPoint: false,
          useAppCardOnly: false,
        },
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "결제를 시작하지 못했습니다.";
      // 사용자가 결제창을 닫은 경우는 조용히 넘어감
      if (!msg.includes("취소")) setError(msg);
      setPaying(false);
    }
  }

  if (checking) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center text-muted">
        확인 중...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <p className="font-serif text-2xl text-ink">장바구니가 비어 있어요</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-serif text-4xl text-ink">주문 / 결제</h1>

      {/* 주문자 정보 */}
      <section className="mt-10">
        <h2 className="font-serif text-xl text-ink">주문자 정보</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="text-sm text-ink/80">이름</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-2 w-full border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-accent"
              placeholder="홍길동"
            />
          </div>
          <div>
            <label className="text-sm text-ink/80">이메일</label>
            <input
              value={email}
              readOnly
              className="mt-2 w-full border border-line bg-cream px-4 py-3 text-sm text-muted"
            />
          </div>
        </div>
      </section>

      {/* 주문 상품 */}
      <section className="mt-10">
        <h2 className="font-serif text-xl text-ink">주문 상품</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex justify-between py-4 text-sm text-ink/80"
            >
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatKRW(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-between text-base">
          <span className="text-ink">총 결제금액</span>
          <span className="font-semibold text-accent">{formatKRW(total)}</span>
        </div>
      </section>

      {error && <p className="mt-6 text-sm text-accent">{error}</p>}

      <button
        onClick={handlePay}
        disabled={paying}
        className="mt-8 w-full bg-accent py-4 text-sm tracking-widest text-white hover:bg-accent-dark disabled:opacity-50"
      >
        {paying ? "결제창을 여는 중..." : `${formatKRW(total)} 결제하기`}
      </button>

      <p className="mt-4 text-center text-xs text-muted">
        토스페이먼츠 테스트 모드입니다. 실제로 돈이 빠져나가지 않아요.
      </p>
    </div>
  );
}
