const isLocalDev = import.meta.env.DEV;
const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").trim();
const API_BASE_URL = isLocalDev
  ? ""
  : rawApiBaseUrl === "/"
    ? ""
    : rawApiBaseUrl.replace(/\/$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
}

export const authApi = {
  setupOrLogin(data) {
    return request("/api/auth/setup", {
      method: "POST",
      body: data,
    });
  },
  me(token) {
    return request("/api/auth/me", {
      token,
    });
  },
};
