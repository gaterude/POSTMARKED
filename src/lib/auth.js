import { api } from "./api";

export const authService = {
  register: (details) => api.post("/auth/register", details),

  login: (credentials) => api.post("/auth/login", credentials),

  logout: () => api.post("/auth/logout"),

  me: () => api.get("/auth/me"),

  verifyEmail: (token) => api.post("/auth/verify-email", { token }),
};
