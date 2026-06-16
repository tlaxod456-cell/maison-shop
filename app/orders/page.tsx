import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatKRW } from "@/lib/format";

type OrderItem = { id: string; name: string; price: number; quantity: number };
type Order = {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
};

const STATUS_LABEL: Record<string, string> = {
  paid: "결제완료",
  pending: "결제대기",
  failed: "결제실패",
};

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/orders");

  const { data } = await supabase
    .from("orders")
    .select("id, order_id, amount, status, created_at, order_items(*)")
    .order("created_at", { ascending: false });

  const orders = (data ?? []) as Order[];

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="font-serif text-4xl text-ink">주문내역</h1>

      {orders.length === 0 ? (
        <div className="mt-12 text-muted">
          <p>아직 주문이 없어요.</p>
          <Link
            href="/products"
            className="mt-4 inline-block text-accent hover:underline"
          >
            쇼핑하러 가기 →
          </Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-6">
          {orders.map((order) => (
            <li key={order.id} className="border border-line bg-paper p-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div>
                  <p className="text-sm text-muted">
                    주문번호 {order.order_id}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(order.created_at).toLocaleString("ko-KR")}
                  </p>
                </div>
                <span
                  className={`text-sm ${
                    order.status === "paid" ? "text-accent" : "text-muted"
                  }`}
                >
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
              </div>

              <ul className="mt-4 space-y-2">
                {order.order_items.map((it) => (
                  <li
                    key={it.id}
                    className="flex justify-between text-sm text-ink/80"
                  >
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span>{formatKRW(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex justify-between border-t border-line pt-4">
                <span className="text-ink">합계</span>
                <span className="font-semibold text-ink">
                  {formatKRW(order.amount)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
