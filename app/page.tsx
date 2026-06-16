import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export default async function Home() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("price", { ascending: false })
    .limit(8);

  const featured = (products ?? []) as Product[];

  return (
    <div>
      {/* 히어로 */}
      <section className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-6 py-28 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">
            The Maison Collection
          </p>
          <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-tight text-ink md:text-6xl">
            시간이 증명하는 아름다움
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
            한 점 한 점 장인의 손끝에서 완성된 명품을 만나보세요. 평생 곁에 둘
            단 하나의 오브제.
          </p>
          <Link
            href="/products"
            className="mt-10 bg-accent px-10 py-4 text-sm tracking-widest text-white transition-colors hover:bg-accent-dark"
          >
            컬렉션 둘러보기
          </Link>
        </div>
      </section>

      {/* 추천 상품 */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-3xl text-ink">시그니처 셀렉션</h2>
          <Link
            href="/products"
            className="text-sm tracking-wide text-muted hover:text-accent"
          >
            전체 보기 →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
