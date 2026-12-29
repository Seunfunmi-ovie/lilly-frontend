import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  FileText,
  Lock,
  Pill,
  Scale,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { PetAvatar } from "../components/PetAvatar";
import { StatusBadge } from "../components/StatusBadge";
import { api } from "../lib/api";
import { getPetDetailQuote } from "../lib/petVoice";
import type {
  Appointment,
  CareTask,
  DoseLog,
  FeedingSummary,
  Medication,
  Pet,
  PreventiveTreatment,
  ScheduledDoseToday,
  VaccinationSummary,
  WeightTrend,
} from "../types/api";

type TabId = "overview" | "feeding" | "medications" | "appointments" | "vaccines" | "weight_care";

const WeightChart: React.FC<{ trend: WeightTrend }> = ({ trend }) => {
  if (trend.entries.length === 0) {
    return <p className="text-sm text-stone-500">No weigh-ins yet — step on the scale together!</p>;
  }
  if (trend.entries.length === 1) {
    return (
      <p className="text-sm text-stone-700">
        Latest weigh-in: <strong>{trend.entries[0].weight_kg} kg</strong> on {trend.entries[0].recorded_date}. Add one more to see the trend line!
      </p>
    );
  }
  const weights = trend.entries.map((e) => e.weight_kg);
  const minW = Math.min(...weights) * 0.95;
  const maxW = Math.max(...weights) * 1.05;
  const span = Math.max(0.5, maxW - minW);
  const width = 480;
  const height = 140;
  const pad = 18;
  const points = trend.entries
    .map((e, i) => {
      const x = pad + (i / (trend.entries.length - 1)) * (width - pad * 2);
      const y = height - pad - ((e.weight_kg - minW) / span) * (height - pad * 2);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xl rounded-2xl border border-orange-100 bg-orange-50/30 p-2">
      <polyline fill="none" stroke="#ea580c" strokeWidth="3" points={points} />
      {trend.entries.map((e, i) => {
        const x = pad + (i / (trend.entries.length - 1)) * (width - pad * 2);
        const y = height - pad - ((e.weight_kg - minW) / span) * (height - pad * 2);
        return (
          <g key={e.id}>
            <circle cx={x} cy={y} r="4.5" fill="#ea580c" />
            <text x={x} y={y - 8} textAnchor="middle" fontSize="10" fill="#44403c">
              {e.weight_kg}kg
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const PetDetailPage: React.FC = () => {
  const { id } = useParams();
  const petId = Number(id);
  const [tab, setTab] = useState<TabId>("overview");
  const [pet, setPet] = useState<Pet | null>(null);
  const [feeding, setFeeding] = useState<FeedingSummary | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [todayDoses, setTodayDoses] = useState<ScheduledDoseToday[]>([]);
  const [doseHistory, setDoseHistory] = useState<DoseLog[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [vaxSummary, setVaxSummary] = useState<VaccinationSummary | null>(null);
  const [preventives, setPreventives] = useState<PreventiveTreatment[]>([]);
  const [weights, setWeights] = useState<WeightTrend | null>(null);
  const [careTasks, setCareTasks] = useState<CareTask[]>([]);
  const [showCert, setShowCert] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [feedAmount, setFeedAmount] = useState("");
  const [feedAppetite, setFeedAppetite] = useState<"ate_well" | "ate_less" | "refused">("ate_well");
  const [feedIsTreat, setFeedIsTreat] = useState(false);
  const [feedWaterNotes, setFeedWaterNotes] = useState("");

  const [apptDt, setApptDt] = useState("");
  const [apptReason, setApptReason] = useState("");
  const [apptClinic, setApptClinic] = useState("");

  const [prevType, setPrevType] = useState("heartworm");
  const [prevProduct, setPrevProduct] = useState("");
  const [prevDate, setPrevDate] = useState(new Date().toISOString().slice(0, 10));

  const [weightKg, setWeightKg] = useState("");
  const [bcs, setBcs] = useState("");

  const loadAll = useCallback(async () => {
    try {
      setLoadError(null);
      const petData = await api.getPet(petId);
      setPet(petData);
      const [feedData, medList, dosesToday, doseHist, apptList, vaxData, prevList, weightData, tasks] =
        await Promise.all([
          api.getFeedingSummary(petId),
          api.listMedications(petId),
          api.getTodayDoses(petId),
          api.listDoseHistory(petId),
          api.listAppointments(petId),
          api.listVaccinations(petId),
          api.listPreventives(petId),
          api.getWeights(petId),
          api.listCareTasks(petId),
        ]);
      setFeeding(feedData);
      setMeds(medList);
      setTodayDoses(dosesToday);
      setDoseHistory(doseHist);
      setAppointments(apptList);
      setVaxSummary(vaxData);
      setPreventives(prevList);
      setWeights(weightData);
      setCareTasks(tasks);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load pet care hub.");
    }
  }, [petId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const notify = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner(null), 3500);
  };

  if (loadError) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
        <div className="font-display text-lg font-bold text-rose-900">Couldn&apos;t open this pet&apos;s room</div>
        <p className="text-sm text-rose-800">{loadError}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-extrabold text-rose-800 border border-rose-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    );
  }

  if (!pet) {
    return <div className="py-12 text-center text-sm font-semibold text-stone-500">Opening room... 🐾</div>;
  }

  const statuses = [
    feeding?.overdue_meal ? "overdue" : "up_to_date",
    vaxSummary?.overall_status ?? "up_to_date",
    ...preventives.map((p) => p.status),
  ];
  const mood = statuses.includes("overdue")
    ? "overdue"
    : statuses.includes("due_soon")
      ? "due_soon"
      : "up_to_date";

  return (
    <div className="space-y-6">
      {/* Expressive Pet Hero Banner */}
      <div className="rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50/80 via-amber-50/50 to-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/" className="rounded-2xl border border-orange-200 bg-white p-2.5 text-stone-600 hover:bg-orange-50">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <PetAvatar species={pet.species} mood={mood} size="lg" />
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold text-stone-900">{pet.name}&apos;s Room</h1>
            <p className="text-sm font-semibold text-stone-600">
              {pet.species === "dog" ? "Doggo" : "Kitty"}
              {pet.breed ? ` · ${pet.breed}` : ""}
              {pet.size_category ? ` (${pet.size_category})` : ""} ·{" "}
              <span className="text-orange-700">{pet.life_stage.label}</span> ({pet.life_stage.age_months.toFixed(1)} mo)
            </p>
            <p className="mt-1.5 text-sm italic text-stone-700">
              {getPetDetailQuote(pet.species, pet.name, mood)}
            </p>
          </div>
        </div>
      </div>

      {pet.life_stage.stage_changed && pet.life_stage.stage_change_prompt && (
        <div className="flex items-start gap-2 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm font-semibold text-orange-900">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pet.life_stage.stage_change_prompt}</span>
        </div>
      )}

      {banner && (
        <div role="status" className="animate-pop rounded-2xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-900">
          {banner}
        </div>
      )}

      <div role="tablist" className="flex flex-wrap gap-1.5 rounded-2xl border border-orange-100 bg-white p-1.5">
        {(
          [
            { id: "overview", label: "Vibe & Stage", icon: FileText },
            { id: "feeding", label: "Tummy & Meals", icon: Utensils },
            { id: "medications", label: "Vet Meds", icon: Pill },
            { id: "appointments", label: "Vet Visits", icon: Calendar },
            { id: "vaccines", label: "Shots & Shield", icon: ShieldCheck },
            { id: "weight_care", label: "Scale & Play", icon: Scale },
          ] as const
        ).map(({ id: tid, label, icon: Icon }) => (
          <button
            key={tid}
            type="button"
            role="tab"
            aria-selected={tab === tid}
            onClick={() => setTab(tid)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              tab === tid ? "bg-orange-500 text-white shadow-sm" : "text-stone-600 hover:bg-orange-50"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-2">
            <h2 className="font-display text-base font-bold text-stone-900">Life Stage &amp; Daily Rhythm</h2>
            <p className="text-sm text-stone-700">{pet.life_stage.guidance_note}</p>
            <dl className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
              <div className="rounded-2xl bg-stone-50 p-3">
                <dt className="text-stone-500">Default Meals / Day</dt>
                <dd className="font-extrabold text-stone-900">{pet.life_stage.default_meals_per_day}</dd>
              </div>
              <div className="rounded-2xl bg-stone-50 p-3">
                <dt className="text-stone-500">Wellness Exam Cycle</dt>
                <dd className="font-extrabold text-stone-900">Every {pet.life_stage.recommended_wellness_months} months</dd>
              </div>
              {pet.species === "dog" && pet.life_stage.daily_exercise_target_minutes && (
                <div className="rounded-2xl bg-stone-50 p-3">
                  <dt className="text-stone-500">Walk / Zoomies Goal</dt>
                  <dd className="font-extrabold text-stone-900">~{pet.life_stage.daily_exercise_target_minutes} mins/day</dd>
                </div>
              )}
              {pet.species === "cat" && (
                <div className="rounded-2xl bg-stone-50 p-3">
                  <dt className="text-stone-500">Lifestyle</dt>
                  <dd className="font-extrabold capitalize text-stone-900">{pet.indoor_outdoor || "indoor"}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-2 text-sm">
            <h2 className="font-display text-base font-bold text-stone-900">Health Passport</h2>
            <div><strong>Microchip:</strong> {pet.microchip_number || "Not recorded yet"}</div>
            <div><strong>Allergies:</strong> {pet.allergies || "None listed"}</div>
            <div><strong>Chronic Conditions:</strong> {pet.chronic_conditions || "None listed"}</div>
            <div><strong>Regular Vet:</strong> {pet.regular_vet_clinic || "Lilly Veterinary Clinic"} {pet.regular_vet_name ? `(${pet.regular_vet_name})` : ""}</div>
            <div><strong>Vet Phone:</strong> {pet.regular_vet_phone || "Not set"}</div>
            <p className="pt-2 text-xs italic text-stone-500">
              Medications and vaccinations are verified &amp; entered directly by your Vet Doctor (Dr. Lilly).
            </p>
          </section>
        </div>
      )}

      {tab === "feeding" && feeding && (
        <div className="space-y-4">
          {feeding.appetite_alert && feeding.appetite_alert_message && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{feeding.appetite_alert_message}</span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await api.logFeeding(
                  petId,
                  {
                    amount: feedAmount || feeding.plan.portion_size || null,
                    is_treat: feedIsTreat,
                    appetite: feedAppetite,
                    water_notes: feedWaterNotes || null,
                  },
                  `Fed ${pet.name}`
                );
                notify(res.queued ? "Queued offline — we'll sync soon!" : `Yum! Logged for ${pet.name}! 🐾`);
                setFeedAmount("");
                setFeedWaterNotes("");
                if (!res.queued) await loadAll();
              }}
              className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="font-display text-base font-bold text-stone-900">Serve a Meal or Treat 🍲</h2>
              <div className="text-xs text-stone-500">
                Plan: <strong>{feeding.plan.meals_per_day} meals/day</strong> ({feeding.plan.meal_times.join(", ")})
              </div>
              <input
                value={feedAmount}
                onChange={(e) => setFeedAmount(e.target.value)}
                placeholder={`Amount (default: ${feeding.plan.portion_size || "1 cup / 1 pouch"})`}
                className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={feedAppetite}
                  onChange={(e) => setFeedAppetite(e.target.value as "ate_well" | "ate_less" | "refused")}
                  className="rounded-2xl border border-stone-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="ate_well">Gobbled it up!</option>
                  <option value="ate_less">Ate a little less</option>
                  <option value="refused">Turned nose up</option>
                </select>
                <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={feedIsTreat}
                    onChange={(e) => setFeedIsTreat(e.target.checked)}
                  />
                  Count as treat
                </label>
              </div>
              <input
                value={feedWaterNotes}
                onChange={(e) => setFeedWaterNotes(e.target.value)}
                placeholder="Water / hydration notes (optional)"
                className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-extrabold text-white"
              >
                Log {pet.name}&apos;s Meal
              </button>
            </form>

            <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-bold text-stone-900">Tummy History</h2>
              <p className="mt-1 text-xs text-stone-500">
                Today: {feeding.meals_logged_today} meal(s), {feeding.treats_logged_today} treat(s)
              </p>
              <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto text-sm">
                {feeding.logs.map((log) => (
                  <li key={log.id} className="rounded-2xl bg-stone-50 px-3.5 py-2.5">
                    <div className="flex justify-between text-xs text-stone-500">
                      <span>by {log.logged_by_name}</span>
                      <span>{new Date(log.fed_at).toLocaleString()}</span>
                    </div>
                    <div className="font-bold text-stone-800">
                      {log.is_treat ? "Treat" : "Meal"} · {log.appetite.replace("_", " ")}
                      {log.amount ? ` (${log.amount})` : ""}
                    </div>
                    {log.water_notes && <div className="text-xs text-stone-600">Water: {log.water_notes}</div>}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {tab === "medications" && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              <strong>Vet-Verified Prescriptions Only:</strong> Medication courses and duration days are entered directly by your Vet Doctor (Dr. Lilly). Tap <strong>Given</strong> or <strong>Skipped</strong> as you administer each scheduled dose.
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
              <h2 className="font-display text-base font-bold text-stone-900">Today&apos;s Scheduled Doses</h2>
              {todayDoses.length === 0 ? (
                <p className="text-sm text-stone-500">No active medication doses due today!</p>
              ) : (
                <ul className="space-y-2.5">
                  {todayDoses.map((dose) => (
                    <li
                      key={`${dose.medication_id}-${dose.time_label}`}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-stone-100 bg-stone-50 p-3.5"
                    >
                      <div>
                        <div className="font-bold text-stone-900">
                          {dose.medication_name} ({dose.dose_text})
                        </div>
                        <div className="text-xs text-stone-500">
                          {dose.time_label} · {dose.route} · Status: <strong>{dose.status}</strong>
                        </div>
                      </div>
                      {dose.status === "pending" || dose.status === "missed" ? (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.logDose(
                                petId,
                                dose.medication_id,
                                { scheduled_for: dose.scheduled_for, status: "given" },
                                `Given ${dose.medication_name}`
                              );
                              notify(`Yay! Marked ${dose.medication_name} as given!`);
                              await loadAll();
                            }}
                            className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white"
                          >
                            Given
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.logDose(
                                petId,
                                dose.medication_id,
                                { scheduled_for: dose.scheduled_for, status: "skipped" },
                                `Skipped ${dose.medication_name}`
                              );
                              notify("Marked skipped.");
                              await loadAll();
                            }}
                            className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-bold text-stone-700"
                          >
                            Skipped
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> {dose.status}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
              <h2 className="font-display text-base font-bold text-stone-900">
                Prescribed Courses ({meds.length})
              </h2>
              {meds.length === 0 ? (
                <p className="text-sm text-stone-500">
                  No prescriptions on file yet. Once Dr. Lilly prescribes a course, it will appear right here!
                </p>
              ) : (
                <ul className="space-y-2.5 text-sm">
                  {meds.map((m) => (
                    <li key={m.id} className="rounded-2xl bg-stone-50 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{m.name}</span>
                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                          {m.prescribing_vet || "Vet Prescribed"}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-stone-600">
                        {m.dose_text} · {m.route} · Times: {m.schedule_times.join(", ")}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-stone-500">
                        {m.duration_days ? `${m.duration_days} day course` : m.is_ongoing ? "Ongoing" : "Scheduled"}{" "}
                        ({m.start_date} {m.end_date ? `→ ${m.end_date}` : ""})
                      </div>
                      {m.instructions && <div className="mt-1 text-xs italic text-stone-500">{m.instructions}</div>}
                    </li>
                  ))}
                </ul>
              )}
              {doseHistory.length > 0 && (
                <div className="pt-2 text-xs text-stone-500">
                  Logged doses on record: {doseHistory.length}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {tab === "appointments" && (
        <div className="grid gap-4 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.createAppointment(petId, {
                scheduled_at: new Date(apptDt).toISOString(),
                reason: apptReason,
                clinic: apptClinic || null,
              });
              setApptDt("");
              setApptReason("");
              notify("Vet visit added to the calendar!");
              await loadAll();
            }}
            className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3"
          >
            <h2 className="font-display text-base font-bold text-stone-900">Book / Track a Vet Visit</h2>
            <input
              type="datetime-local"
              required
              value={apptDt}
              onChange={(e) => setApptDt(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
            <input
              required
              value={apptReason}
              onChange={(e) => setApptReason(e.target.value)}
              placeholder="Reason (e.g. Annual wellness & booster)"
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
            <input
              value={apptClinic}
              onChange={(e) => setApptClinic(e.target.value)}
              placeholder="Clinic name"
              className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-extrabold text-white"
            >
              Save Visit
            </button>
          </form>

          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900">Visits &amp; Outcomes</h2>
            {appointments.length === 0 ? (
              <p className="text-sm text-stone-500">No vet visits logged yet.</p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {appointments.map((a) => (
                  <li key={a.id} className="rounded-2xl bg-stone-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{a.reason}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-stone-600">
                        {a.status}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500">
                      {new Date(a.scheduled_at).toLocaleString()} {a.clinic ? `· ${a.clinic}` : ""}
                    </div>
                    {a.suggested_next_wellness_date && (
                      <div className="mt-1 text-xs font-bold text-orange-700">
                        Suggested next wellness exam: {a.suggested_next_wellness_date}
                      </div>
                    )}
                    {a.status === "scheduled" && (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.updateAppointment(petId, a.id, {
                            status: "completed",
                            findings: "Routine exam completed",
                          });
                          notify("Visit marked completed!");
                          await loadAll();
                        }}
                        className="mt-2 rounded-xl border border-stone-300 bg-white px-3 py-1 text-xs font-bold text-stone-700 hover:bg-orange-50"
                      >
                        Mark Completed
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "vaccines" && vaxSummary && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              <strong>Vet-Verified Immunizations:</strong> Vaccination records are entered directly by your Vet Doctor (Dr. Lilly) so your boarding/travel certificate stays clinic-verified.
            </span>
          </div>

          {vaxSummary.incomplete_young_series && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <strong>Incomplete puppy/kitten core vaccine series:</strong>{" "}
                {vaxSummary.missing_core_vaccines.join(", ")}
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-stone-900">Vaccinations</h2>
                <div className="flex items-center gap-2">
                  <StatusBadge status={vaxSummary.overall_status} compact />
                  <button
                    type="button"
                    onClick={() => setShowCert((v) => !v)}
                    className="rounded-xl border border-stone-200 px-2.5 py-1 text-xs font-bold text-stone-700 hover:bg-orange-50"
                  >
                    {showCert ? "Hide Certificate" : "Certificate View"}
                  </button>
                </div>
              </div>

              {showCert && (
                <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 text-xs space-y-1">
                  <div className="font-bold text-stone-900">
                    VACCINATION CERTIFICATE — {vaxSummary.certificate_summary.pet_name}
                  </div>
                  <div>
                    Species: {vaxSummary.certificate_summary.species} · Breed:{" "}
                    {vaxSummary.certificate_summary.breed || "N/A"} · Microchip:{" "}
                    {vaxSummary.certificate_summary.microchip_number || "N/A"}
                  </div>
                  <div>Generated: {vaxSummary.certificate_summary.generated_on}</div>
                </div>
              )}

              {vaxSummary.records.length === 0 ? (
                <p className="text-sm text-stone-500">
                  No vaccinations recorded yet. Ask Dr. Lilly to log {pet.name}&apos;s shots!
                </p>
              ) : (
                <ul className="space-y-2 pt-1 text-sm">
                  {vaxSummary.records.map((r) => (
                    <li key={r.id} className="flex items-center justify-between rounded-2xl bg-stone-50 px-3.5 py-2.5">
                      <div>
                        <div className="font-bold text-stone-900">{r.vaccine_name}</div>
                        <div className="text-xs text-stone-500">
                          Given {r.date_given} {r.next_due_date ? `· Next due ${r.next_due_date}` : ""} ·{" "}
                          <span className="font-semibold text-teal-700">{r.vet_name || "Vet Verified"}</span>
                        </div>
                      </div>
                      <StatusBadge status={r.status} compact />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
              <h2 className="font-display text-base font-bold text-stone-900">Parasite Shield (Year-Round CAPC)</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.createPreventive(petId, {
                    treatment_type: prevType,
                    product_name: prevProduct,
                    date_given: prevDate,
                  });
                  setPrevProduct("");
                  notify("Parasite shield logged!");
                  await loadAll();
                }}
                className="space-y-2"
              >
                <select
                  value={prevType}
                  onChange={(e) => setPrevType(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-sm"
                >
                  <option value="heartworm">Heartworm Preventive (Monthly)</option>
                  <option value="flea_tick">Flea &amp; Tick Control (Monthly)</option>
                  <option value="dewormer">Dewormer</option>
                  <option value="heartworm_test">
                    Heartworm Test ({pet.species === "dog" ? "Annual" : "Per Vet Advice"})
                  </option>
                  <option value="intestinal_exam">Intestinal Parasite Exam</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={prevProduct}
                    onChange={(e) => setPrevProduct(e.target.value)}
                    placeholder="Product / Lab"
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="date"
                    required
                    value={prevDate}
                    onChange={(e) => setPrevDate(e.target.value)}
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-extrabold text-white"
                >
                  Log Preventive
                </button>
              </form>

              <ul className="space-y-2 pt-2 text-sm">
                {preventives.map((p) => (
                  <li key={p.id} className="flex items-center justify-between rounded-2xl bg-stone-50 px-3.5 py-2.5">
                    <div>
                      <div className="font-bold text-stone-900">
                        {p.product_name} ({p.treatment_type.replace("_", " ")})
                      </div>
                      <div className="text-xs text-stone-500">
                        Given {p.date_given} · Next due {p.next_due_date}
                      </div>
                    </div>
                    <StatusBadge status={p.status} compact />
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {tab === "weight_care" && weights && (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900">Weight &amp; Body Condition</h2>
            {weights.sudden_change_alert && weights.alert_message && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{weights.alert_message}</span>
              </div>
            )}
            <WeightChart trend={weights} />
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.createWeight(petId, {
                  recorded_date: new Date().toISOString().slice(0, 10),
                  weight_kg: Number(weightKg),
                  body_condition_score: bcs ? Number(bcs) : null,
                });
                setWeightKg("");
                setBcs("");
                notify("Weigh-in recorded!");
                await loadAll();
              }}
              className="grid grid-cols-3 gap-2 pt-2"
            >
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Weight (kg)"
                className="rounded-2xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="1"
                max="9"
                value={bcs}
                onChange={(e) => setBcs(e.target.value)}
                placeholder="BCS (1-9)"
                className="rounded-2xl border border-stone-200 px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-2xl bg-orange-500 px-3 py-2 text-sm font-extrabold text-white">
                Save
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900">
              {pet.species === "dog" ? "Walks, Grooming & Dental" : "Litter Box, Play, Grooming & Dental"}
            </h2>
            <ul className="space-y-2 text-sm">
              {careTasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-2 rounded-2xl bg-stone-50 p-3">
                  <div>
                    <div className="font-bold text-stone-900">{task.title}</div>
                    <div className="text-xs text-stone-500">
                      Every {task.recurrence_days}d · Next due {new Date(task.next_due_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={task.status} compact />
                    <button
                      type="button"
                      onClick={async () => {
                        await api.completeCareTask(petId, task.id, {
                          habit_status: task.task_type === "litter_box_clean" ? "normal" : null,
                        });
                        notify(`High-paw! Completed ${task.title}!`);
                        await loadAll();
                      }}
                      className="rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white"
                    >
                      Done!
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};
