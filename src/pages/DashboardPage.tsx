import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  CalendarHeart,
  Check,
  Heart,
  Pill,
  Plus,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { PetAvatar } from "../components/PetAvatar";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import {
  getCareScorePercent,
  getFeedCelebration,
  getPetSpeechBubble,
  getTimeGreeting,
} from "../lib/petVoice";
import type { DashboardSummary, TodayTaskItem } from "../types/api";

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Waiting for first meal";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 2) return "Just now!";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const DashboardPage: React.FC = () => {
  const { user, syncOfflineNow } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch {
      // keep cached view if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3800);
  };

  const handleQuickFed = async (petId: number, petName: string, species: "dog" | "cat") => {
    try {
      const res = await api.logFeeding(
        petId,
        { appetite: "ate_well" },
        `Fed ${petName}`
      );
      if (res.queued) {
        showToast(`Signal's shy, so we tucked "${petName} was fed!" in your pocket to sync soon.`);
      } else {
        showToast(getFeedCelebration(petName, species));
        await loadDashboard();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not log feeding.");
    }
  };

  const handleQuickDoseGiven = async (item: TodayTaskItem) => {
    if (!item.target_id || !item.due_at) return;
    try {
      const res = await api.logDose(
        item.pet_id,
        item.target_id,
        { scheduled_for: item.due_at, status: "given" },
        `Given ${item.title} for ${item.pet_name}`
      );
      if (res.queued) {
        showToast(`Queued "${item.title}" for ${item.pet_name} — we'll sync when online.`);
      } else {
        showToast(`Hero human! ${item.pet_name} took ${item.title}! ✨`);
        await syncOfflineNow();
        await loadDashboard();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not log medication dose.");
    }
  };

  const handleCompleteCareTask = async (item: TodayTaskItem) => {
    if (!item.target_id) return;
    try {
      await api.completeCareTask(item.pet_id, item.target_id, {});
      showToast(`High-paw! Finished "${item.title}" for ${item.pet_name}! 🐾`);
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not complete care task.");
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-sm font-semibold text-stone-500">
        Waking up the pack... 🐾
      </div>
    );
  }

  const happyCount = dashboard?.pets.filter((p) => p.overall_status === "up_to_date").length ?? 0;
  const urgentCount = dashboard?.pets.filter((p) => p.overall_status === "overdue").length ?? 0;

  return (
    <div className="space-y-6">
      {/* Warm human-first greeting header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50/90 via-amber-50/60 to-white p-5 shadow-sm">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">
            {getTimeGreeting()}, {user?.name ?? "friend"}! 🐾
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            {dashboard && dashboard.pets.length > 0
              ? urgentCount > 0
                ? `${urgentCount} furry friend${urgentCount > 1 ? "s need" : " needs"} a quick hand right now.`
                : `${happyCount} of ${dashboard.pets.length} pet${dashboard.pets.length > 1 ? "s are" : " is"} purring & wagging right on schedule!`
              : "Let's welcome your dog or cat and give them a voice."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/reminders"
            className="inline-flex items-center gap-2 rounded-2xl border border-orange-200 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-orange-50"
          >
            <Bell className="h-4 w-4 text-orange-600" aria-hidden="true" />
            Nudges ({dashboard?.unread_reminders_count ?? 0})
          </Link>
          <Link
            to="/pets"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow-sm hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Welcome a Pet
          </Link>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="animate-pop flex items-center gap-2.5 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-900 shadow-sm"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-orange-600" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {!dashboard || dashboard.pets.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-orange-200 bg-white p-10 text-center">
          <div className="mb-4 flex justify-center gap-3">
            <PetAvatar species="dog" mood="up_to_date" size="lg" />
            <PetAvatar species="cat" mood="up_to_date" size="lg" />
          </div>
          <h2 className="font-display text-xl font-bold text-stone-900">
            Your pack is waiting to move in!
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-600">
            Add your dog or cat and Lilly will set up their meals, life stage, vaccine tracker, and playful daily check-ins automatically.
          </p>
          <Link
            to="/pets"
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-orange-500/20 hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add my first pet
          </Link>
        </div>
      ) : (
        <>
          <section aria-labelledby="pets-heading" className="grid gap-5 md:grid-cols-2">
            <h2 id="pets-heading" className="sr-only">
              Your pets
            </h2>
            {dashboard.pets.map((pet) => {
              const careScore = getCareScorePercent(pet);
              const quote = getPetSpeechBubble(pet);

              return (
                <article
                  key={pet.pet_id}
                  className="flex flex-col justify-between rounded-3xl border border-orange-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    {/* Pet Header + Reactive Avatar */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <PetAvatar species={pet.species} mood={pet.overall_status} size="md" />
                        <div>
                          <Link
                            to={`/pets/${pet.pet_id}`}
                            className="font-display text-xl font-bold text-stone-900 hover:text-orange-600"
                          >
                            {pet.name}
                          </Link>
                          <div className="text-xs font-semibold text-stone-500">
                            {pet.species === "dog" ? "Doggo" : "Kitty"}
                            {pet.breed ? ` · ${pet.breed}` : ""} · {pet.life_stage_label}
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={pet.overall_status} species={pet.species} />
                    </div>

                    {/* Pet Personified Speech Bubble */}
                    <div className="relative mt-4 rounded-2xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-sm font-semibold text-stone-800">
                      <span className="text-orange-600">&ldquo;</span>
                      {quote}
                      <span className="text-orange-600">&rdquo;</span>
                    </div>

                    {/* Happy Care Meter */}
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3 w-3 text-rose-500" aria-hidden="true" />
                          {pet.name}&apos;s Happy Meter
                        </span>
                        <span>{careScore}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pet.overall_status === "overdue"
                              ? "bg-rose-400"
                              : pet.overall_status === "due_soon"
                                ? "bg-amber-400"
                                : "bg-gradient-to-r from-emerald-400 to-emerald-500"
                          }`}
                          style={{ width: `${careScore}%` }}
                        />
                      </div>
                    </div>

                    {pet.alerts.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {pet.alerts.map((alert, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900"
                          >
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{alert}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Care Snapshot */}
                    <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-2xl bg-stone-50/90 p-3">
                        <dt className="flex items-center gap-1 font-bold text-stone-500">
                          <Utensils className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" /> Tummy Check
                        </dt>
                        <dd className="mt-1 font-extrabold text-stone-900">
                          {formatRelativeTime(pet.last_fed_at)}
                        </dd>
                        {pet.last_fed_by && (
                          <dd className="text-[11px] font-semibold text-stone-500">
                            fed by {pet.last_fed_by}
                          </dd>
                        )}
                      </div>

                      <div className="rounded-2xl bg-stone-50/90 p-3">
                        <dt className="flex items-center gap-1 font-bold text-stone-500">
                          <Pill className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" /> Meds
                        </dt>
                        <dd className="mt-1 font-extrabold text-stone-900">
                          {pet.next_medication_dose ?? "None due today"}
                        </dd>
                        <dd className="mt-1">
                          <StatusBadge status={pet.medication_status} compact />
                        </dd>
                      </div>

                      <div className="rounded-2xl bg-stone-50/90 p-3">
                        <dt className="flex items-center gap-1 font-bold text-stone-500">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> Health Shield
                        </dt>
                        <dd className="mt-1.5 flex flex-wrap gap-1">
                          <StatusBadge status={pet.vaccination_status} compact />
                          <StatusBadge status={pet.parasite_status} compact />
                        </dd>
                      </div>

                      <div className="rounded-2xl bg-stone-50/90 p-3">
                        <dt className="flex items-center gap-1 font-bold text-stone-500">
                          <CalendarHeart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" /> Next Vet Date
                        </dt>
                        <dd className="mt-1 font-extrabold text-stone-900">
                          {pet.next_appointment_reason
                            ? `${pet.next_appointment_reason} (${new Date(pet.next_appointment_at!).toLocaleDateString()})`
                            : "All clear!"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Tactile 1-Tap Action Row */}
                  <div className="mt-4 flex items-center gap-2.5 border-t border-orange-50 pt-3.5">
                    <button
                      type="button"
                      onClick={() => void handleQuickFed(pet.pet_id, pet.name, pet.species)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                    >
                      <Utensils className="h-4 w-4" aria-hidden="true" />
                      I Fed {pet.name}! 🍲
                    </button>
                    <Link
                      to={`/pets/${pet.pet_id}`}
                      className="rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
                    >
                      Visit {pet.name}&apos;s Room &rarr;
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Today's Quests */}
          <section
            aria-labelledby="today-heading"
            className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm"
          >
            <h2 id="today-heading" className="font-display text-lg font-bold text-stone-900">
              Today&apos;s Care Quests 🗓️
            </h2>
            {dashboard.today_items.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-sage-50 px-4 py-3 text-sm font-bold text-sage-700">
                Zero pending quests! Your pets owe you extra cuddles today.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-orange-50">
                {dashboard.today_items.map((item) => (
                  <li key={item.item_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-800">
                          {item.pet_name}
                        </span>
                        <StatusBadge status={item.status} compact />
                      </div>
                      <div className="mt-1 text-sm font-bold text-stone-900">{item.title}</div>
                      {item.subtitle && <div className="text-xs text-stone-500">{item.subtitle}</div>}
                    </div>
                    <div>
                      {item.category === "feeding" && (
                        <button
                          type="button"
                          onClick={() => void handleQuickFed(item.pet_id, item.pet_name, item.species)}
                          className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Fed!
                        </button>
                      )}
                      {item.category === "medication" && (
                        <button
                          type="button"
                          onClick={() => void handleQuickDoseGiven(item)}
                          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Gave it!
                        </button>
                      )}
                      {item.category === "care_task" && (
                        <button
                          type="button"
                          onClick={() => void handleCompleteCareTask(item)}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-orange-50"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> All done!
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
};
