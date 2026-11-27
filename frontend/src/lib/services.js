import api from "./api";

export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

export const leadsAPI = {
  list: (params) => api.get("/leads", { params }),
  create: (data) => api.post("/leads", data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  remove: (id) => api.delete(`/leads/${id}`),
  bulkDelete: (ids) => api.post("/leads/bulk-delete", { ids }),
  reorder: (updates) => api.patch("/leads/reorder", { updates }),
};

export const contactsAPI = {
  list: (params) => api.get("/contacts", { params }),
  create: (data) => api.post("/contacts", data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  remove: (id) => api.delete(`/contacts/${id}`),
};

export const notesAPI = {
  list: (params) => api.get("/notes", { params }),
  create: (data) => api.post("/notes", data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  remove: (id) => api.delete(`/notes/${id}`),
};

export const tasksAPI = {
  list: (params) => api.get("/tasks", { params }),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const aiAPI = {
  status: () => api.get("/ai/status"),
  leadSummary: (leadId) => api.post("/ai/lead-summary", { leadId }),
  generateEmail: (payload) => api.post("/ai/generate-email", payload),
  salesInsights: (stats) => api.post("/ai/sales-insights", { stats }),
};

export const analyticsAPI = {
  overview: () => api.get("/analytics/overview"),
};
