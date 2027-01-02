/** A count rounded down to its first two digits, as it is written: 65,000+. */
export function roughly(count: number) {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(count)) - 1);
  return `${(Math.floor(count / step) * step).toLocaleString("en")}+`;
}
