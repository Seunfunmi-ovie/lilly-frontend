import { enqueueMutation, getOfflineQueue, removeQueuedMutation } from "./offlineQueue";
import type {
  Appointment,
  BreedReference,
  CareLibraryArticle,
  CareTask,
  DashboardSummary,
  DoseLog,
  FeedingLog,
  FeedingPlan,
  FeedingSummary,
  Medication,
  Pet,
  PreventiveTreatment,
  Reminder,
  ReminderPreference,
  ScheduledDoseToday,
  TokenResponse,
  User,
  VaccinationRecord,
  VaccinationSummary,
  VaccineCatalogItem,
  VetPatientDetail,
  VetPatientPetSummary,
  WeightEntry,
  WeightTrend,
} from "../types/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
const ACCESS_KEY = "lilly_access_token";
const REFRESH_KEY = "lilly_refresh_token";

export function getStoredTokens() {
  return {
    accessToken: localStorage.getItem(ACCESS_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearStoredTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const PUBLIC_AUTH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

async function rawFetch<T>(path: string, init: RequestInit = {}, retryAuth = true): Promise<T> {
  const { accessToken, refreshToken } = getStoredTokens();
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401 && retryAuth && refreshToken && !PUBLIC_AUTH_PATHS.has(path)) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (refreshRes.ok) {
      const tokens = (await refreshRes.json()) as TokenResponse;
      setStoredTokens(tokens.access_token, tokens.refresh_token);
      return rawFetch<T>(path, init, false);
    }
    clearStoredTokens();
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const payload = await res.json();
      if (payload?.detail) detail = typeof payload.detail === "string" ? payload.detail : JSON.stringify(payload.detail);
    } catch {
      // ignore non-json errors
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function flushOfflineQueue(): Promise<number> {
  const queue = getOfflineQueue();
  if (!queue.length || !navigator.onLine) return 0;
  let synced = 0;
  for (const item of queue) {
    try {
      await rawFetch(item.path, {
        method: item.method,
        body: JSON.stringify(item.body),
      });
      removeQueuedMutation(item.id);
      synced += 1;
    } catch (err) {
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        // Drop invalid/stale mutation
        removeQueuedMutation(item.id);
      } else {
        break;
      }
    }
  }
  return synced;
}

export async function postWithOfflineQueue<T>(
  path: string,
  body: Record<string, unknown>,
  label: string
): Promise<{ queued: boolean; data?: T }> {
  if (!navigator.onLine) {
    enqueueMutation({ path, method: "POST", body, label });
    return { queued: true };
  }
  try {
    const data = await rawFetch<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { queued: false, data };
  } catch (err) {
    // Queue on network failure (TypeError from fetch)
    if (!(err instanceof ApiError)) {
      enqueueMutation({ path, method: "POST", body, label });
      return { queued: true };
    }
    throw err;
  }
}

export const api = {
  // Auth
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role?: "owner" | "vet_doctor";
    license_number?: string;
    clinic_name?: string;
    time_zone?: string;
    region?: string;
  }) =>
    rawFetch<TokenResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    rawFetch<TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  verifyEmail: (token: string) =>
    rawFetch<User>("/auth/verify-email", { method: "POST", body: JSON.stringify({ token }) }),
  forgotPassword: (email: string) =>
    rawFetch<{ message: string; dev_reset_token?: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token: string, new_password: string) =>
    rawFetch<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, new_password }),
    }),
  getMe: () => rawFetch<User>("/auth/me"),
  updateMe: (payload: Partial<User>) =>
    rawFetch<User>("/auth/me", { method: "PATCH", body: JSON.stringify(payload) }),
  exportData: () => rawFetch<Record<string, unknown>>("/auth/export"),
  deleteAccount: () => rawFetch<void>("/auth/me", { method: "DELETE" }),

  // Reference
  listBreeds: (species?: string) =>
    rawFetch<BreedReference[]>(`/reference/breeds${species ? `?species=${species}` : ""}`),
  listVaccineCatalog: (species?: string) =>
    rawFetch<VaccineCatalogItem[]>(`/reference/vaccines${species ? `?species=${species}` : ""}`),
  getCareLibrary: (species?: string) =>
    rawFetch<CareLibraryArticle[]>(`/reference/care-library${species ? `?species=${species}` : ""}`),

  // Dashboard
  getDashboard: () => rawFetch<DashboardSummary>("/dashboard"),

  // Pets
  listPets: (includeArchived = false) => rawFetch<Pet[]>(`/pets?include_archived=${includeArchived}`),
  getPet: (petId: number) => rawFetch<Pet>(`/pets/${petId}`),
  createPet: (payload: Record<string, unknown>) =>
    rawFetch<Pet>("/pets", { method: "POST", body: JSON.stringify(payload) }),
  updatePet: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<Pet>(`/pets/${petId}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deletePet: (petId: number) => rawFetch<void>(`/pets/${petId}`, { method: "DELETE" }),

  // Feeding
  getFeedingSummary: (petId: number) => rawFetch<FeedingSummary>(`/pets/${petId}/feeding`),
  updateFeedingPlan: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<FeedingPlan>(`/pets/${petId}/feeding/plan`, { method: "PUT", body: JSON.stringify(payload) }),
  logFeeding: (petId: number, payload: Record<string, unknown>, label: string) =>
    postWithOfflineQueue<FeedingLog>(`/pets/${petId}/feeding/logs`, payload, label),

  // Medications
  listMedications: (petId: number) => rawFetch<Medication[]>(`/pets/${petId}/medications`),
  createMedication: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<Medication>(`/pets/${petId}/medications`, { method: "POST", body: JSON.stringify(payload) }),
  getTodayDoses: (petId: number) => rawFetch<ScheduledDoseToday[]>(`/pets/${petId}/medications/today`),
  logDose: (petId: number, medId: number, payload: Record<string, unknown>, label: string) =>
    postWithOfflineQueue<DoseLog>(`/pets/${petId}/medications/${medId}/doses`, payload, label),
  listDoseHistory: (petId: number) => rawFetch<DoseLog[]>(`/pets/${petId}/medications/history`),

  // Health
  listAppointments: (petId: number) => rawFetch<Appointment[]>(`/pets/${petId}/appointments`),
  createAppointment: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<Appointment>(`/pets/${petId}/appointments`, { method: "POST", body: JSON.stringify(payload) }),
  updateAppointment: (petId: number, apptId: number, payload: Record<string, unknown>) =>
    rawFetch<Appointment>(`/pets/${petId}/appointments/${apptId}`, { method: "PATCH", body: JSON.stringify(payload) }),
  listVaccinations: (petId: number) => rawFetch<VaccinationSummary>(`/pets/${petId}/vaccinations`),
  createVaccination: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<VaccinationRecord>(`/pets/${petId}/vaccinations`, { method: "POST", body: JSON.stringify(payload) }),
  listPreventives: (petId: number) => rawFetch<PreventiveTreatment[]>(`/pets/${petId}/preventives`),
  createPreventive: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<PreventiveTreatment>(`/pets/${petId}/preventives`, { method: "POST", body: JSON.stringify(payload) }),
  getWeights: (petId: number) => rawFetch<WeightTrend>(`/pets/${petId}/weights`),
  createWeight: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<WeightEntry>(`/pets/${petId}/weights`, { method: "POST", body: JSON.stringify(payload) }),

  // Care tasks
  listCareTasks: (petId: number) => rawFetch<CareTask[]>(`/pets/${petId}/care-tasks`),
  createCareTask: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<CareTask>(`/pets/${petId}/care-tasks`, { method: "POST", body: JSON.stringify(payload) }),
  completeCareTask: (petId: number, taskId: number, payload: Record<string, unknown>) =>
    rawFetch<CareTask>(`/pets/${petId}/care-tasks/${taskId}/complete`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Reminders
  listReminders: () => rawFetch<Reminder[]>("/reminders"),
  evaluateReminders: () => rawFetch<{ dispatched: number }>("/reminders/evaluate", { method: "POST" }),
  actOnReminder: (reminderId: number, action: string, snooze_minutes = 60) =>
    rawFetch<Reminder>(`/reminders/${reminderId}/action`, {
      method: "POST",
      body: JSON.stringify({ action, snooze_minutes }),
    }),
  listReminderPreferences: () => rawFetch<ReminderPreference[]>("/reminders/preferences"),
  updateReminderPreference: (payload: { pet_id: number | null; reminder_type: string; is_muted: boolean }) =>
    rawFetch<ReminderPreference>("/reminders/preferences", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  // Vet Doctor Portal
  vetListPatients: (q?: string, species?: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (species) params.set("species", species);
    const qs = params.toString();
    return rawFetch<VetPatientPetSummary[]>(`/vet/patients${qs ? `?${qs}` : ""}`);
  },
  vetGetPatient: (petId: number) => rawFetch<VetPatientDetail>(`/vet/patients/${petId}`),
  vetPrescribeMedication: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<Medication>(`/vet/patients/${petId}/medications`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  vetUpdateMedication: (petId: number, medicationId: number, payload: Record<string, unknown>) =>
    rawFetch<Medication>(`/vet/patients/${petId}/medications/${medicationId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  vetRecordVaccination: (petId: number, payload: Record<string, unknown>) =>
    rawFetch<VaccinationRecord>(`/vet/patients/${petId}/vaccinations`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
