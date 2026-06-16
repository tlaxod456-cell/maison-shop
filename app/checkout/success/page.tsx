import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatKRW } from "@/lib/format";
import ClearCartOnMount from "@/components/ClearCartOnMount";

type SearchParams = Promise<{
  paymentKey?: string;
  orderId?: string;
  amount?: string;
}>;

async function confirmWithToss(
  paymentKey: string,
  orderId: string,
  amount: number,
) {
  const secretKey = process.env.TOSS_SECRET_KEY!;
  const auth = Buffer.from(`${secretKey}:`).toString("base64");

  const res = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });

  const data = await res.json();
  return { ok: res.ok, data };
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { paymentKey, orderId, amount } = await searchParams;

  // 필수 값 확인
  if (!paymentKey || !orderId || !amount) {
    return <Result ok={false} message="결제 정보가 올바르지 않습니다." />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return <Result ok={false} message="로그인이 만료되었습니다." />;
  }

  // 서버에 저장된 대기 주문 조회 (본인 것만 RLS로 조회됨)
  const { data: order } = await supabase
    .from("orders")
    .select("id, amount, status")
    .eq("order_id", orderId)
    .single();

  if (!order) {
    return <Result ok={false} message="주문을 찾을 수 없습니다." />;
  }

  // 이미 결제 완료된 주문이면 성공 화면만 (중복 confirm 방지)
  if (order.status === "paid") {
    return (
      <Result ok message="결제가 완료되었습니다." amount={order.amount} />
    );
  }

  // 금액 위변조 검증: 서버가 저장한 금액과 일치해야 함
  const paidAmount = Number(amount);
  if (order.amount !== paidAmount) {
    await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", order.id);
    return <Result ok={false} message="결제 금액이 일치하지 않습니다." />;
  }

  // 토스에 최종 승인 요청
  const { ok, data } = await confirmWithToss(paymentKey, orderId, paidAmount);

  if (!ok) {
    await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", order.id);
    return (
      <Result
        ok={false}
        message={data?.message || "결제 승인에 실패했습니다."}
      />
    );
  }

  // 주문 확정
  await supabase
    .from("orders")
    .update({ status: "paid" })
    .eq("id", order.id);

  return (
    <>
      <ClearCartOnMount />
      <Result ok message="결제가 완료되었습니다." amount={paidAmount} />
    </>
  );
}

function Result({
  ok,
  message,
  amount,
}: {
  ok: boolean;
  message: string;
  amount?: number;
}) {
  return (
    <div className="mx-auto max-w-md px-6 py-28 text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-2xl ${
          ok ? "bg-accent text-white" : "bg-line text-ink"
        }`}
      >
        {ok ? "✓" : "!"}
      </div>
      <h1 className="mt-8 font-serif text-3xl text-ink">
        {ok ? "주문이 완료되었습니다" : "결제에 실패했습니다"}
      </h1>
      <p className="mt-4 text-muted">{message}</p>
      {amount != null && (
        <p className="mt-2 text-lg text-accent">{formatKRW(amount)}</p>
      )}

      <div className="mt-10 flex justify-center gap-4">
        <Link
          href="/orders"
          className="bg-accent px-6 py-3 text-sm tracking-widest text-white hover:bg-accent-dark"
        >
          주문내역 보기
        </Link>
        <Link
          href="/products"
          className="border border-ink px-6 py-3 text-sm tracking-widest text-ink hover:bg-ink hover:text-cream"
        >
          쇼핑 계속하기
        </Link>
      </div>
    </div>
  );
}
