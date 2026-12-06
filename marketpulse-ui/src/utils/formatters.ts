export function formatINR(val: number | null | undefined, includeSymbol: boolean = true): string {
  if (val == null || isNaN(val)) return includeSymbol ? '₹--' : '--';
  const prefix = includeSymbol ? '₹' : '';
  return prefix + Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatPercent(val: number | null | undefined, includeSign: boolean = true): string {
  if (val == null || isNaN(val)) return '0.00%';
  const n = Number(val);
  const sign = includeSign && n > 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
