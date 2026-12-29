import React, { useCallback, useEffect, useState } from "react";
import { Pill, Search, ShieldCheck, Stethoscope, User } from "lucide-react";
import { PetAvatar } from "../components/PetAvatar";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { VaccineCatalogItem, VetPatientDetail, VetPatientPetSummary } from "../types/api";

export const VetPortalPage: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<VetPatientPetSummary[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<VetPatientDetail | null>(null);
  const [catalog, setCatalog] = useState<VaccineCatalogItem[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Prescribe medication form (with duration_days!)
  const [medName, setMedName] = useState("");
  const [medDose, setMedDose] = useState("");
  const [medRoute, setMedRoute] = useState("oral");
  const [medDurationDays, setMedDurationDays] = useState("7");
  const [medTime, setMedTime] = useState("09:00");
  const [medStartDate, setMedStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [medOngoing, setMedOngoing] = useState(false);
  const [medInstructions, setMedInstructions] = useState("");

  // Record vaccination form
  const [vaxCode, setVaxCode] = useState("");
  const [vaxDate, setVaxDate] = useState(new Date().toISOString().slice(0, 10));
  const [vaxBatch, setVaxBatch] = useState("");

  const loadPatients = useCallback(async () => {
    try {
      setErrorMsg(null);
      const list = await api.vetListPatients(query || undefined);
      setPatients(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load patient pets.");
    }
  }, [query]);

  useEffect(() => {
    void loadPatients();
  }, [loadPatients]);

  const openPatient = async (petId: number) => {
    try {
      setErrorMsg(null);
      setVaxCode("");
      const detail = await api.vetGetPatient(petId);
      setSelected(detail);
      setCatalog(await api.listVaccineCatalog(detail.pet.species));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not open patient chart.");
    }
  };

  const notify = (msg: string) => {
    setErrorMsg(null);
    setBanner(msg);
    window.setTimeout(() => setBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-teal-200 bg-gradient-to-r from-teal-50 via-emerald-50/40 to-white p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-sm">
            <Stethoscope className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-stone-900">
              Dr. {user?.name} — Veterinary Clinic Portal
            </h1>
            <p className="text-sm text-stone-600">
              {user?.vet_profile?.clinic_name || "Lilly Veterinary Clinic"} · License{" "}
              <span className="font-mono font-bold">{user?.vet_profile?.license_number}</span> · Authorized across all pet owners
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pet, breed, or owner..."
            className="w-full rounded-2xl border border-teal-200 bg-white py-2.5 pl-10 pr-4 text-sm"
          />
        </div>
      </div>

      {banner && (
        <div role="status" className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900">
          {banner}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: All Owners & Pets Directory */}
        <section className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-stone-900">
            All Patient Pets ({patients.length})
          </h2>
          {patients.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
              No matching pets found across owners yet.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {patients.map((p) => {
                const active = selected?.pet.id === p.pet_id;
                return (
                  <li key={p.pet_id}>
                    <button
                      type="button"
                      onClick={() => void openPatient(p.pet_id)}
                      className={`w-full rounded-3xl border p-4 text-left transition ${
                        active
                          ? "border-teal-500 bg-teal-50/70 shadow-sm"
                          : "border-orange-100 bg-white hover:border-teal-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <PetAvatar species={p.species} mood={p.vaccination_status} size="sm" />
                          <div>
                            <div className="font-display text-base font-bold text-stone-900">
                              {p.name}{" "}
                              <span className="text-xs font-semibold text-stone-500">
                                ({p.species} · {p.life_stage_label})
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-stone-500">
                              <User className="h-3 w-3" aria-hidden="true" />
                              Owner: <strong>{p.owner_name}</strong> ({p.owner_email})
                            </div>
                          </div>
                        </div>
                        <StatusBadge status={p.vaccination_status} compact />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Selected Patient Clinical Workspace */}
        <section className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-3xl border-2 border-dashed border-teal-200 bg-white p-10 text-center text-sm text-stone-500">
              Select any pet on the left to prescribe medications (with duration days) or log verified vaccinations.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-3xl border border-teal-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3.5">
                  <PetAvatar species={selected.pet.species} mood={selected.vaccinations.overall_status} size="md" />
                  <div>
                    <h2 className="font-display text-xl font-bold text-stone-900">
                      {selected.pet.name} — Clinical Chart
                    </h2>
                    <p className="text-xs text-stone-600">
                      Owner: <strong>{selected.owner_name}</strong> ({selected.owner_email}) ·{" "}
                      {selected.pet.breed || selected.pet.species} · {selected.pet.life_stage.label}
                    </p>
                    {selected.pet.allergies && (
                      <p className="mt-1 text-xs font-bold text-rose-700">
                        Allergies: {selected.pet.allergies}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Prescribe Medication with Days */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api.vetPrescribeMedication(selected.pet.id, {
                      name: medName,
                      dose_text: medDose,
                      route: medRoute,
                      frequency_per_day: 1,
                      schedule_times: [medTime],
                      duration_days: medOngoing ? null : Number(medDurationDays),
                      start_date: medStartDate,
                      is_ongoing: medOngoing,
                      instructions: medInstructions || null,
                    });
                    setMedName("");
                    setMedDose("");
                    setMedInstructions("");
                    notify(`Prescribed medication for ${selected.pet.name}! Reflected immediately on ${selected.owner_name}'s page.`);
                    await openPatient(selected.pet.id);
                    await loadPatients();
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : "Could not save prescription.");
                  }
                }}
                className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3"
              >
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-stone-900">
                  <Pill className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  Prescribe Medication (Syncs to Owner Dashboard)
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    required
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    placeholder="Medication name (e.g. Amoxicillin)"
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                  <input
                    required
                    value={medDose}
                    onChange={(e) => setMedDose(e.target.value)}
                    placeholder="Dose (e.g. 250mg, 1 tab)"
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                  <select
                    value={medRoute}
                    onChange={(e) => setMedRoute(e.target.value)}
                    className="rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="oral">Oral</option>
                    <option value="topical">Topical</option>
                    <option value="injection">Injection</option>
                    <option value="drops">Drops</option>
                    <option value="other">Other</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      disabled={medOngoing}
                      value={medDurationDays}
                      onChange={(e) => setMedDurationDays(e.target.value)}
                      placeholder="Days"
                      className="w-24 rounded-2xl border border-stone-200 px-3 py-2 text-sm disabled:opacity-50"
                    />
                    <span className="text-xs font-bold text-stone-600">days</span>
                    <label className="ml-auto flex items-center gap-1.5 text-xs font-bold text-stone-600">
                      <input
                        type="checkbox"
                        checked={medOngoing}
                        onChange={(e) => setMedOngoing(e.target.checked)}
                      />
                      Ongoing
                    </label>
                  </div>
                  <input
                    type="date"
                    required
                    value={medStartDate}
                    onChange={(e) => setMedStartDate(e.target.value)}
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="time"
                    value={medTime}
                    onChange={(e) => setMedTime(e.target.value)}
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <input
                  value={medInstructions}
                  onChange={(e) => setMedInstructions(e.target.value)}
                  placeholder="Instructions for pet owner (e.g. Give with meal)"
                  className="w-full rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-teal-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-teal-700"
                >
                  Send Prescription to {selected.owner_name}&apos;s Pet Hub
                </button>

                {selected.medications.length > 0 && (
                  <ul className="space-y-1.5 pt-2 text-xs text-stone-600">
                    {selected.medications.map((m) => (
                      <li key={m.id} className="rounded-xl bg-stone-50 px-3 py-2">
                        <strong>{m.name}</strong> ({m.dose_text}) ·{" "}
                        {m.duration_days ? `${m.duration_days} days` : "Ongoing"} ·{" "}
                        {m.start_date} {m.end_date ? `→ ${m.end_date}` : ""}
                      </li>
                    ))}
                  </ul>
                )}
              </form>

              {/* Record Vaccination */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const chosen = catalog.find((v) => v.code === vaxCode);
                    await api.vetRecordVaccination(selected.pet.id, {
                      catalog_code: vaxCode || null,
                      vaccine_name: chosen ? chosen.name : "Custom Vaccine",
                      date_given: vaxDate,
                      batch_number: vaxBatch || null,
                    });
                    setVaxBatch("");
                    setVaxCode("");
                    notify(`Recorded verified vaccination for ${selected.pet.name}!`);
                    await openPatient(selected.pet.id);
                    await loadPatients();
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : "Could not record vaccination.");
                  }
                }}
                className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm space-y-3"
              >
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-stone-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Record Verified Vaccination
                </h3>
                <select
                  required
                  value={vaxCode}
                  onChange={(e) => setVaxCode(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-sm"
                >
                  <option value="">Select {selected.pet.species} vaccine...</option>
                  {catalog.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.name} ({v.is_core ? "Core" : "Non-core"})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    required
                    value={vaxDate}
                    onChange={(e) => setVaxDate(e.target.value)}
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                  <input
                    value={vaxBatch}
                    onChange={(e) => setVaxBatch(e.target.value)}
                    placeholder="Lot / Batch #"
                    className="rounded-2xl border border-stone-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700"
                >
                  Record Verified Vaccine
                </button>

                {selected.vaccinations.records.length > 0 && (
                  <ul className="space-y-1.5 pt-2 text-xs text-stone-600">
                    {selected.vaccinations.records.map((r) => (
                      <li key={r.id} className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2">
                        <span>
                          <strong>{r.vaccine_name}</strong> · {r.date_given}
                          {r.next_due_date ? ` (Next: ${r.next_due_date})` : ""}
                        </span>
                        <StatusBadge status={r.status} compact />
                      </li>
                    ))}
                  </ul>
                )}
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
