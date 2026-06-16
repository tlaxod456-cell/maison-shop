// 숫자를 "₩1,234,000" 형태로 보기 좋게 바꿔줌
export function formatKRW(value: number): string {
  return "₩" + value.toLocaleString("ko-KR");
}
