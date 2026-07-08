export function maskUpiId(upiId) {
  const [handle, provider] = upiId.split("@");

  if (!handle || !provider) {
    return upiId;
  }

  if (handle.length <= 2) {
    return `${handle[0] || ""}***@${provider}`;
  }

  if (handle.length <= 6) {
    return `${handle.slice(0, 2)}***${handle.slice(-1)}@${provider}`;
  }

  return `${handle.slice(0, 3)}***${handle.slice(-3)}@${provider}`;
}

export function buildUpiUri(upiId, amount) {
  const formattedAmount = Number(amount).toFixed(2);
  return `upi://pay?pa=${upiId}&pn=Shop&am=${formattedAmount}&cu=INR`;
}
