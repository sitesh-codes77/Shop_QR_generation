const TOKEN_KEY = "upiShopToken";
const UPI_ID_KEY = "upiShopUpiId";
const SHOP_NAME_KEY = "upiShopName";

function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = atob(padded);

    return JSON.parse(decoded);
  } catch (_err) {
    return null;
  }
}

export function isTokenValid(token) {
  const payload = decodeJwtPayload(token);

  if (!payload?.exp) {
    return false;
  }

  return payload.exp * 1000 > Date.now();
}

export function getStoredSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const upiId = localStorage.getItem(UPI_ID_KEY);
  const shopName = localStorage.getItem(SHOP_NAME_KEY) || "";

  if (!token || !upiId || !isTokenValid(token)) {
    clearStoredSession();
    return null;
  }

  return { token, upiId, shopName };
}

export function saveStoredSession({ token, upiId, shopName }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(UPI_ID_KEY, upiId);
  localStorage.setItem(SHOP_NAME_KEY, shopName || "");
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(UPI_ID_KEY);
  localStorage.removeItem(SHOP_NAME_KEY);
}
