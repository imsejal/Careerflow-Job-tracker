const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Request failed");
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  me: () => request("/api/auth/me"),
  login: (payload) => request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/api/auth/logout", { method: "POST" }),

  listApplications: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/applications${suffix}`);
  },
  getStats: () => request("/api/applications/stats"),
  createApplication: (payload) => request("/api/applications", { method: "POST", body: JSON.stringify(payload) }),
  updateApplication: (id, payload) => request(`/api/applications/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteApplication: (id) => request(`/api/applications/${id}`, { method: "DELETE" }),
};

export { API_BASE };
