export function isBankTransferPayment(method?: string | null): boolean {
  const normalized = method?.toUpperCase();
  return normalized === 'VIETQR' || normalized === 'BANK_TRANSFER';
}
