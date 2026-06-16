"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    // 이메일 인증이 꺼져 있으면 바로 로그인됨 → 홈으로
    if (data.session) {
      router.push("/");
      router.refresh();
    } else {
      // 이메일 인증이 켜져 있으면 메일 확인 안내
      setMessage(
        "가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해주세요.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <h1 className="text-center font-serif text-3xl text-ink">회원가입</h1>
      <p className="mt-3 text-center text-sm text-muted">
        몇 초면 가입이 끝납니다.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <div>
          <label className="text-sm text-ink/80">이메일</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-accent"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="text-sm text-ink/80">비밀번호 (6자 이상)</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-accent"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-sm text-accent">{error}</p>}
        {message && <p className="text-sm text-ink">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent py-4 text-sm tracking-widest text-white hover:bg-accent-dark disabled:opacity-50"
        >
          {loading ? "가입 중..." : "회원가입"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="text-accent hover:underline">
          로그인
        </Link>
      </p>
    </div>
  );
}
