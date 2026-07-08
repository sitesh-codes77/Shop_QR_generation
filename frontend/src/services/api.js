const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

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

export const transactionApi = {
  create(token, amount) {
    return request("/api/transactions", {
      method: "POST",
      token,
      body: { amount },
    });
  },
  total(token, startDate, endDate) {
    const params = new URLSearchParams({
      startDate,
      endDate,
    });

    return request(`/api/transactions/total?${params.toString()}`, {
      token,
    });
  },
};
