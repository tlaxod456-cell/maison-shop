import Link from "next/link";

export default async function FailPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; code?: string }>;
}) {
  const { message, code } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-6 py-28 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-line text-2xl text-ink">
        !
      </div>
      <h1 className="mt-8 font-serif text-3xl text-ink">결제가 취소되었어요</h1>
      <p className="mt-4 text-muted">
        {message || "결제가 완료되지 않았습니다. 다시 시도해주세요."}
      </p>
      {code && <p className="mt-1 text-xs text-muted">오류코드: {code}</p>}

      <div className="mt-10 flex justify-center gap-4">
        <Link
          href="/checkout"
          className="bg-accent px-6 py-3 text-sm tracking-widest text-white hover:bg-accent-dark"
        >
          다시 결제하기
        </Link>
        <Link
          href="/cart"
          className="border border-ink px-6 py-3 text-sm tracking-widest text-ink hover:bg-ink hover:text-cream"
        >
          장바구니로
        </Link>
      </div>
    </div>
  );
}
