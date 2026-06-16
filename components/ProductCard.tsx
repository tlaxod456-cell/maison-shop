import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatKRW } from "@/lib/format";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
        {product.image_url && (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="img-hover object-cover"
          />
        )}
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-xs uppercase tracking-widest text-muted">
          {product.brand}
        </p>
        <h3 className="font-serif text-lg leading-snug text-ink group-hover:text-accent">
          {product.name}
        </h3>
        <p className="text-sm text-ink/80">{formatKRW(product.price)}</p>
      </div>
    </Link>
  );
}
