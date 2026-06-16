import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AddToCartButton from "@/components/AddToCartButton";
import { formatKRW } from "@/lib/format";
import type { Product } from "@/lib/types";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) notFound();
  const product = data as Product;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/products" className="text-sm text-muted hover:text-accent">
        ← 컬렉션으로
      </Link>

      <div className="mt-6 grid gap-12 md:grid-cols-2">
        {/* 이미지 */}
        <div className="relative aspect-[4/5] overflow-hidden bg-paper">
          {product.image_url && (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          )}
        </div>

        {/* 정보 */}
        <div className="flex flex-col">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">
            {product.brand}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink">
            {product.name}
          </h1>
          <p className="mt-6 text-2xl text-ink">{formatKRW(product.price)}</p>

          <p className="mt-8 leading-relaxed text-muted">
            {product.description}
          </p>

          <p className="mt-4 text-sm text-muted">
            재고: {product.stock > 0 ? `${product.stock}점 남음` : "품절"}
          </p>

          <div className="mt-10">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
