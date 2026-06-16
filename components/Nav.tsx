"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Nav() {
  const { count } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    // 현재 로그인 사용자 확인
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    // 로그인/로그아웃 시 자동 반영
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="font-serif text-2xl tracking-[0.2em] text-ink"
        >
          MAISON
        </Link>

        <div className="hidden gap-8 text-sm tracking-wide text-ink/80 md:flex">
          <Link href="/products" className="hover:text-accent">
            전체
          </Link>
          <Link href="/products?category=bag" className="hover:text-accent">
            가방
          </Link>
          <Link href="/products?category=watch" className="hover:text-accent">
            시계
          </Link>
          <Link href="/products?category=scarf" className="hover:text-accent">
            스카프
          </Link>
        </div>

        <div className="flex items-center gap-5 text-sm">
          {user ? (
            <>
              <Link href="/orders" className="hover:text-accent">
                주문내역
              </Link>
              <button onClick={signOut} className="text-muted hover:text-accent">
                로그아웃
              </button>
            </>
          ) : (
            <Link href="/login" className="hover:text-accent">
              로그인
            </Link>
          )}
          <Link href="/cart" className="relative hover:text-accent">
            장바구니
            {count > 0 && (
              <span className="absolute -right-4 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
}
