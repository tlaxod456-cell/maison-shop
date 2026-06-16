import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 장바구니에서 넘어온 항목
type IncomingItem = { id: string; quantity: number };

// 주문(대기)을 만든다.
// 핵심: 가격을 클라이언트가 보낸 값이 아니라 DB의 실제 가격으로 다시 계산해
// 금액 위변조를 막는다.
export async function POST(request: Request) {
  const supabase = await createClient();

  // 1) 로그인 확인
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 2) 요청 본문 파싱
  const body = (await request.json()) as {
    items: IncomingItem[];
    customerName?: string;
  };
  const items = body.items ?? [];
  if (items.length === 0) {
    return NextResponse.json({ error: "장바구니가 비었습니다." }, { status: 400 });
  }

  // 3) DB에서 진짜 상품 정보 조회
  const ids = items.map((i) => i.id);
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price")
    .in("id", ids);

  if (prodErr || !products || products.length === 0) {
    return NextResponse.json(
      { error: "상품 정보를 불러오지 못했습니다." },
      { status: 400 },
    );
  }

  // 4) 서버에서 금액 재계산
  let amount = 0;
  const orderItems = items.map((item) => {
    const product = products.find((p) => p.id === item.id);
    if (!product) throw new Error("존재하지 않는 상품입니다.");
    const qty = Math.max(1, Math.floor(item.quantity));
    amount += product.price * qty;
    return {
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
    };
  });

  // 5) 주문번호 만들기 (토스 orderId 규칙: 6~64자)
  const orderId = `MAISON-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const orderName =
    orderItems.length === 1
      ? orderItems[0].name
      : `${orderItems[0].name} 외 ${orderItems.length - 1}건`;

  // 6) 주문(대기) 저장
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      order_id: orderId,
      amount,
      status: "pending",
      customer_name: body.customerName ?? null,
      customer_email: user.email ?? null,
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: "주문 생성에 실패했습니다." },
      { status: 500 },
    );
  }

  // 7) 주문 품목 저장
  const { error: itemsErr } = await supabase.from("order_items").insert(
    orderItems.map((it) => ({ ...it, order_id: order.id })),
  );
  if (itemsErr) {
    return NextResponse.json(
      { error: "주문 품목 저장에 실패했습니다." },
      { status: 500 },
    );
  }

  // 8) 결제창에 넘길 정보 반환
  return NextResponse.json({ orderId, amount, orderName });
}
