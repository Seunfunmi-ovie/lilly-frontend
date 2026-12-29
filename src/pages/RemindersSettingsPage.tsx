import React, { useCallback, useEffect, useState } from "react";
import { Bell, Check, Clock, Download, RefreshCw, Trash2, VolumeX } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { Pet, Reminder, ReminderPreference } from "../types/api";

const REMINDER_TYPES = [
  { key: "feeding", label: "Meal nudges" },
  { key: "medication", label: "Medicine doses" },
  { key: "appointment", label: "Vet visits" },
  { key: "vaccination", label: "Shots & boosters" },
  { key: "preventive", label: "Parasite shield" },
  { key: "care_task", label: "Walks, litter & grooming" },
];

export const RemindersPage: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setReminders(await api.listReminders());
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleEvaluate = async () => {
    const res = await api.evaluateReminders();
    setStatusMsg(`Sniffed around for due items — ${res.dispatched} new nudge(s) added!`);
    await load();
  };

  const handleAction = async (id: number, action: string) => {
    await api.actOnReminder(id, action, 120);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Gentle Nudges 🔔</h1>
          <p className="text-sm text-stone-600">
            Lilly nudges you once per due item — never spamming, always respecting quiet nap hours.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleEvaluate()}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow-sm"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Check What&apos;s Due
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-900">
          {statusMsg}
        </div>
      )}

      {reminders.length === 0 ? (
        <div className="rounded-3xl border border-orange-100 bg-white p-8 text-center text-sm text-stone-500">
          All quiet on the paw front! Tap &ldquo;Check What&apos;s Due&rdquo; anytime.
        </div>
      ) : (
        <ul className="space-y-3">
          {reminders.map((rem) => (
            <li
              key={rem.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-orange-600" aria-hidden="true" />
                  <span className="font-bold text-stone-900">{rem.title}</span>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-800">
                    {rem.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-600">{rem.message}</p>
                <div className="mt-1 text-xs text-stone-400">
                  Due: {new Date(rem.due_at).toLocaleString()}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleAction(rem.id, "done")}
                  className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Done!
                </button>
                <button
                  type="button"
                  onClick={() => void handleAction(rem.id, "snooze")}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-orange-50"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Nap 2h
                </button>
                <button
                  type="button"
                  onClick={() => void handleAction(rem.id, "remind_tomorrow")}
                  className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-orange-50"
                >
                  Tomorrow
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [timeZone, setTimeZone] = useState(user?.time_zone ?? "UTC");
  const [region, setRegion] = useState(user?.region ?? "US");
  const [quietStart, setQuietStart] = useState(user?.quiet_hours_start ?? "");
  const [quietEnd, setQuietEnd] = useState(user?.quiet_hours_end ?? "");
  const [emailEnabled, setEmailEnabled] = useState(
    user?.notification_preferences?.email_enabled ?? true
  );
  const [pets, setPets] = useState<Pet[]>([]);
  const [prefs, setPrefs] = useState<ReminderPreference[]>([]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setTimeZone(user.time_zone);
      setRegion(user.region);
      setQuietStart(user.quiet_hours_start ?? "");
      setQuietEnd(user.quiet_hours_end ?? "");
      setEmailEnabled(user.notification_preferences?.email_enabled ?? true);
    }
  }, [user]);

  const loadPrefs = useCallback(async () => {
    const [petList, prefList] = await Promise.all([
      user?.role === "vet_doctor" ? Promise.resolve([]) : api.listPets(),
      api.listReminderPreferences(),
    ]);
    setPets(petList);
    setPrefs(prefList);
  }, [user?.role]);

  useEffect(() => {
    void loadPrefs();
  }, [loadPrefs]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateMe({
      name,
      time_zone: timeZone,
      region,
      quiet_hours_start: quietStart || null,
      quiet_hours_end: quietEnd || null,
      notification_preferences: { email_enabled: emailEnabled, in_app_enabled: true },
    });
    await refreshUser();
    setSavedMsg("Preferences saved! 🐾");
    window.setTimeout(() => setSavedMsg(null), 3000);
  };

  const isMuted = (petId: number | null, reminderType: string) =>
    prefs.some((p) => p.pet_id === petId && p.reminder_type === reminderType && p.is_muted);

  const toggleMute = async (petId: number | null, reminderType: string) => {
    await api.updateReminderPreference({
      pet_id: petId,
      reminder_type: reminderType,
      is_muted: !isMuted(petId, reminderType),
    });
    await loadPrefs();
  };

  const handleExport = async () => {
    const data = await api.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lilly-pet-tracker-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Permanently delete your account and all records? This cannot be undone.")) {
      return;
    }
    await api.deleteAccount();
    logout();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-stone-900">Preferences, Nap Hours &amp; Privacy</h1>

      {savedMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm space-y-4">
        <h2 className="font-display text-lg font-bold text-stone-900">Your Profile &amp; Quiet Nap Hours</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-700">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-700">Time Zone</label>
            <input
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-700">Region</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-sm"
            >
              <option value="US">US</option>
              <option value="UK">UK</option>
              <option value="NG">Nigeria</option>
              <option value="EU">EU</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-bold text-stone-700">
              <input
                type="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
              />
              Send email nudges
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-700">Quiet Nap Start</label>
            <input
              type="time"
              value={quietStart}
              onChange={(e) => setQuietStart(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-700">Quiet Nap End</label>
            <input
              type="time"
              value={quietEnd}
              onChange={(e) => setQuietEnd(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2 text-sm font-extrabold text-white"
        >
          Save Preferences
        </button>
      </form>

      {user?.role !== "vet_doctor" && (
        <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-stone-900">
            <VolumeX className="h-5 w-5 text-stone-600" aria-hidden="true" />
            Mute Nudges by Type &amp; Pet
          </h2>
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">
                All Pets (Global)
              </div>
              <div className="flex flex-wrap gap-2">
                {REMINDER_TYPES.map((rt) => {
                  const muted = isMuted(null, rt.key);
                  return (
                    <button
                      key={rt.key}
                      type="button"
                      onClick={() => void toggleMute(null, rt.key)}
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${
                        muted
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-orange-100 bg-orange-50/60 text-stone-700"
                      }`}
                    >
                      {rt.label}: {muted ? "Muted" : "Active"}
                    </button>
                  );
                })}
              </div>
            </div>

            {pets.map((pet) => (
              <div key={pet.id} className="border-t border-orange-50 pt-3">
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">
                  {pet.name}
                </div>
                <div className="flex flex-wrap gap-2">
                  {REMINDER_TYPES.map((rt) => {
                    const muted = isMuted(pet.id, rt.key);
                    return (
                      <button
                        key={rt.key}
                        type="button"
                        onClick={() => void toggleMute(pet.id, rt.key)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${
                          muted
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-stone-200 bg-white text-stone-700"
                        }`}
                      >
                        {rt.label}: {muted ? "Muted" : "Active"}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-stone-900">Your Data &amp; Privacy</h2>
        <p className="mt-1 text-sm text-stone-600">
          Download a copy of your pet care records anytime or permanently close your account.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 px-4 py-2 text-sm font-bold text-stone-700 hover:bg-orange-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Data (JSON)
          </button>
          <button
            type="button"
            onClick={() => void handleDeleteAccount()}
            className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete Account
          </button>
        </div>
      </section>
    </div>
  );
};
