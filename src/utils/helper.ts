import dayjs from "dayjs";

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

/**
 * 计算 ln(1 + x)，并处理 x 为负数的情况
 */
export function ln1p(x: number) {
  return Math.log1p(Math.max(0, x));
}

/**
 * 比较两个数字，1 表示升序，-1 表示降序
 */
export function compareNum(a: number, b: number, direction: 1 | -1 = 1) {
  return (a - b) * direction;
}

/**
 * 比较两个 ISO 字符串时间戳，1 表示升序，-1 表示降序
 */
export function compareIsoString(a: string, b: string, direction: 1 | -1 = 1) {
  return (dayjs(a).unix() - dayjs(b).unix()) * direction;
}

export function compareText(a: string, b: string) {
  return a.localeCompare(b, "en", { sensitivity: "base" });
}
