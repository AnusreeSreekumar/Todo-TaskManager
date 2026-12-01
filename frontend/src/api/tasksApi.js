import { API_URL } from "@/api/config";

const API_BASE = `${API_URL}/tasks`;

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function getTasks(filters = {}, signal) {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.category) params.set("category", filters.category);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const query = params.toString();
  return request(`/alltasks${query ? `?${query}` : ""}`, {
    method: "GET",
    signal,
  });
}

export function getTaskStats(signal) {
  return request("/stats", { method: "GET", signal });
}

export function createTask(payload) {
  return request("/addtasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTask(id, payload) {
  return request(`/updatetasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTask(id) {
  return request(`/deletetask/${id}`, {
    method: "DELETE",
  });
}
