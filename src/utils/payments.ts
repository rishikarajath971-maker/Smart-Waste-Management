export const DEMO_PARTNER_UPI_ID = 'demo.partner@upi.invalid';

export function createUpiPaymentUri(
  upiId: string,
  payeeName: string,
  amount?: number,
  note?: string
): string {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    cu: 'INR',
  });

  if (amount !== undefined) params.set('am', amount.toFixed(2));
  if (note) params.set('tn', note);

  return `upi://pay?${params.toString()}`;
}
