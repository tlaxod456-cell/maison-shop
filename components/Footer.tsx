export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-6 py-12 text-sm text-muted">
        <p className="font-serif text-xl tracking-[0.2em] text-ink">MAISON</p>
        <p className="mt-3">장인정신이 깃든 명품 셀렉션 · 연습용 데모 쇼핑몰</p>
        <p className="mt-6 text-xs">
          © {new Date().getFullYear()} MAISON. 결제는 토스페이먼츠 테스트
          모드로만 동작합니다.
        </p>
      </div>
    </footer>
  );
}
