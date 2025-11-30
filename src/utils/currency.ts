export function formatCurrency(amount: number | string | null | undefined, includeDecimals: boolean = true): string {
  if (amount === null || amount === undefined) {
    return 'Rs. 0.00';
  }
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return 'Rs. 0.00';
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(num);
  return `Rs. ${formatted}`;
}


