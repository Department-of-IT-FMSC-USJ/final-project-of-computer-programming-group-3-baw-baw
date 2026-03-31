const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1"
).replace(/\/$/, "");

const BACKEND_BASE_URL = API_BASE_URL.replace(/\/api\/v\d+$/, "");

function getAuthToken() {
  return localStorage.getItem("bawbaw_token");
}

function formatApiError(payload, status) {
  const detail = payload?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item?.msg && Array.isArray(item?.loc)) {
          const field = item.loc[item.loc.length - 1];
          return `${field}: ${item.msg}`;
        }
        if (item?.msg) return item.msg;
        return JSON.stringify(item);
      })
      .join(", ");
  }

  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  if (detail && typeof detail === "object") {
    if (typeof detail.message === "string" && detail.message.trim()) {
      return detail.message;
    }
    return JSON.stringify(detail);
  }

  return `Request failed with ${status}`;
}

async function request(path, options = {}) {
  const { auth = false, body, headers, ...rest } = options;
  const finalHeaders = new Headers(headers || {});

  if (body instanceof FormData) {
    // Let the browser set multipart boundary.
  } else if (body !== undefined) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      finalHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const rawText = await response.text();
  let payload = null;
  if (rawText && rawText.trim()) {
    try {
      payload = JSON.parse(rawText);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new Error(formatApiError(payload, response.status));
  }

  return payload;
}

export function toPublicImageUrl(path) {
  if (!path) return "/assets/dog_splash.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BACKEND_BASE_URL}${path}`;
}

export const api = {
  signup: (data) => request("/auth/signup", { method: "POST", body: data }),
  login: (data) => request("/auth/login", { method: "POST", body: data }),
  me: () => request("/auth/me", { method: "GET", auth: true }),
  updateMe: (data) => request("/auth/me", { method: "PATCH", body: data, auth: true }),

  listDogs: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, value);
      }
    });
    return request(`/dogs${search.toString() ? `?${search.toString()}` : ""}`);
  },
  listDogDistricts: () => request("/dogs/districts"),
  myDogs: () => request("/dogs/my-listings", { auth: true }),
  createDog: (data) => request("/dogs", { method: "POST", body: data, auth: true }),
  updateDog: (id, data) => request(`/dogs/${id}`, { method: "PATCH", body: data, auth: true }),
  deleteDog: (id) => request(`/dogs/${id}`, { method: "DELETE", auth: true }),
  uploadDogImages: (dogId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return request(`/dogs/${dogId}/images`, {
      method: "POST",
      body: formData,
      auth: true,
    });
  },

  createAdoptionRequest: (data) =>
    request("/adoptions", { method: "POST", body: data, auth: true }),
  myAdoptionRequests: () => request("/adoptions/me", { auth: true }),
  ownerAdoptionInbox: () => request("/adoptions/owner/inbox", { auth: true }),
  updateAdoptionStatus: (requestId, status) =>
    request(`/adoptions/${requestId}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    }),

  listLostFound: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, value);
      }
    });
    return request(`/lost-found${search.toString() ? `?${search.toString()}` : ""}`);
  },
  listLostFoundDistricts: () => request("/lost-found/districts"),
  myLostFound: () => request("/lost-found/my-alerts", { auth: true }),
  createLostFound: (data) =>
    request("/lost-found", { method: "POST", body: data, auth: true }),
  updateLostFound: (id, data) =>
    request(`/lost-found/${id}`, { method: "PATCH", body: data, auth: true }),
  deleteLostFound: (id) => request(`/lost-found/${id}`, { method: "DELETE", auth: true }),
  
  // Admin Endpoints
  adminGetStats: () => request("/admin/stats", { auth: true }),
  adminListUsers: () => request("/admin/users", { auth: true }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: "DELETE", auth: true }),
  adminListDogs: () => request("/admin/dogs", { auth: true }),
  adminDeleteDog: (id) => request(`/admin/dogs/${id}`, { method: "DELETE", auth: true }),
  adminListLostFound: () => request("/admin/lost-found", { auth: true }),
  adminDeleteLostFound: (id) => request(`/admin/lost-found/${id}`, { method: "DELETE", auth: true }),
  adminCreateUser: (data, isAdmin = false) =>
    request(`/admin/users?is_admin=${isAdmin}`, {
      method: "POST",
      body: data,
      auth: true,
    }),
};
