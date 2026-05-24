import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Android emulator: 10.0.2.2 = your PC's localhost
 * Physical phone: set EXPO_PUBLIC_API_URL to http://YOUR_PC_IP:8000/api
 */
function getApiBaseUrl() {
  const fromEnv =
    process.env.EXPO_PUBLIC_API_URL ||
    Constants.expoConfig?.extra?.apiUrl;

  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }

  const host = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
  return `http://${host}:8000/api`;
}

export const API_BASE_URL = getApiBaseUrl();

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      (data?.errors ? JSON.stringify(data.errors) : `Request failed (${response.status})`);
    throw new Error(message);
  }

  return data;
}

export const travelApi = {
  health: () => request("/health"),
  getPlans: () => request("/travel-plans"),
  createPlan: (body) =>
    request("/travel-plans", { method: "POST", body: JSON.stringify(body) }),
  updatePlan: (id, body) =>
    request(`/travel-plans/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deletePlan: (id) => request(`/travel-plans/${id}`, { method: "DELETE" }),
  addExpense: (planId, body) =>
    request(`/travel-plans/${planId}/expenses`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
