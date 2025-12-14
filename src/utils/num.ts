/**
 * 将数字格式化为「紧凑记法」（如 1.2K / 3.4M），最多保留 1 位小数
 */
export function fmtNum(n?: number) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "-";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}
