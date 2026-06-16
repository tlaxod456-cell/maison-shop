import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

const CATEGORIES = [
  { key: "", label: "전체" },
  { key: "bag", label: "가방" },
  { key: "watch", label: "시계" },
  { key: "scarf", label: "스카프" },
  { key: "wallet", label: "지갑" },
  { key: "jewelry", label: "주얼리" },
  { key: "shoes", label: "슈즈" },
  { key: "perfume", label: "향수" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("products").select("*").order("created_at");
  if (category) query = query.eq("category", category);

  const { data } = await query;
  const products = (data ?? []) as Product[];

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-serif text-4xl text-ink">컬렉션</h1>

      {/* 카테고리 필터 */}
      <div className="mt-8 flex flex-wrap gap-3">
        {CATEGORIES.map((c) => {
          const active = (category ?? "") === c.key;
          return (
            <Link
              key={c.key}
              href={c.key ? `/products?category=${c.key}` : "/products"}
              className={`border px-5 py-2 text-sm tracking-wide transition-colors ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-line text-ink/70 hover:border-accent hover:text-accent"
              }`}
            >
              {c.label}
            </Link>
          );
        })}
      </div>

      {/* 상품 그리드 */}
      {products.length === 0 ? (
        <p className="mt-16 text-muted">해당 카테고리에 상품이 없습니다.</p>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
