import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, Cat, Dog, Plus } from "lucide-react";
import { PetAvatar } from "../components/PetAvatar";
import { api } from "../lib/api";
import type { BreedReference, Pet, SpeciesType } from "../types/api";

export const PetsPage: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [breeds, setBreeds] = useState<BreedReference[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [species, setSpecies] = useState<SpeciesType>("dog");
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [sizeCategory, setSizeCategory] = useState("medium");
  const [sex, setSex] = useState("unknown");
  const [neuteredSpayed, setNeuteredSpayed] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [indoorOutdoor, setIndoorOutdoor] = useState("indoor");
  const [microchip, setMicrochip] = useState("");
  const [allergies, setAllergies] = useState("");
  const [vetName, setVetName] = useState("");
  const [vetClinic, setVetClinic] = useState("");
  const [vetPhone, setVetPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [petList, breedList] = await Promise.all([
      api.listPets(showArchived),
      api.listBreeds(),
    ]);
    setPets(petList);
    setBreeds(breedList);
  }, [showArchived]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const speciesBreeds = breeds.filter((b) => b.species === species);

  const handleSpeciesChange = (next: SpeciesType) => {
    setSpecies(next);
    setBreed("");
    setSizeCategory(next === "dog" ? "medium" : "standard");
  };

  const handleBreedChange = (breedName: string) => {
    setBreed(breedName);
    const match = speciesBreeds.find((b) => b.breed_name === breedName);
    if (match) setSizeCategory(match.size_category);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createPet({
        name,
        species,
        breed: breed || null,
        size_category: sizeCategory,
        sex,
        neutered_spayed: neuteredSpayed,
        birth_date: birthDate || null,
        indoor_outdoor: species === "cat" ? indoorOutdoor : null,
        microchip_number: microchip || null,
        allergies: allergies || null,
        regular_vet_name: vetName || null,
        regular_vet_clinic: vetClinic || null,
        regular_vet_phone: vetPhone || null,
      });
      setName("");
      setBreed("");
      setBirthDate("");
      setMicrochip("");
      setAllergies("");
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add pet");
    }
  };

  const toggleArchive = async (pet: Pet) => {
    await api.updatePet(pet.id, { is_archived: !pet.is_archived });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Meet Your Pack 🐾</h1>
          <p className="text-sm text-stone-600">
            Dogs and cats each get their own tailored meals, life-stage wisdom, and care checklist.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-stone-600">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="rounded border-stone-300"
            />
            Show archived
          </label>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow-sm hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showForm ? "Maybe later" : "Welcome a New Friend"}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm space-y-5">
          <h2 className="font-display text-xl font-bold text-stone-900">Tell us about your best friend!</h2>
          {error && (
            <div role="alert" className="rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div>
            <span className="mb-2 block text-sm font-bold text-stone-700">1. Doggo or Kitty?</span>
            <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
              {(["dog", "cat"] as const).map((sp) => {
                const Icon = sp === "dog" ? Dog : Cat;
                const active = species === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => handleSpeciesChange(sp)}
                    className={`flex items-center justify-center gap-2 rounded-2xl border p-3.5 text-sm font-extrabold transition ${
                      active
                        ? "border-orange-500 bg-orange-50 text-orange-800 shadow-sm"
                        : "border-stone-200 text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {sp === "dog" ? "Doggo 🐶" : "Kitty 🐱"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="petName" className="mb-1 block text-sm font-bold text-stone-700">
                What&apos;s their name? *
              </label>
              <input
                id="petName"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={species === "dog" ? "e.g. Biscuit" : "e.g. Mochi"}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="petBreed" className="mb-1 block text-sm font-bold text-stone-700">
                Breed
              </label>
              <select
                id="petBreed"
                value={breed}
                onChange={(e) => handleBreedChange(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              >
                <option value="">Select breed (optional)</option>
                {speciesBreeds.map((b) => (
                  <option key={b.id} value={b.breed_name}>
                    {b.breed_name} ({b.size_category})
                  </option>
                ))}
              </select>
            </div>

            {species === "dog" ? (
              <div>
                <label htmlFor="sizeCat" className="mb-1 block text-sm font-bold text-stone-700">
                  Size Category (adjusts senior age &amp; meals)
                </label>
                <select
                  id="sizeCat"
                  value={sizeCategory}
                  onChange={(e) => setSizeCategory(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
                >
                  <option value="toy">Toy (&lt;4 kg)</option>
                  <option value="small">Small (4–11 kg)</option>
                  <option value="medium">Medium (11–25 kg)</option>
                  <option value="large">Large (25–42 kg)</option>
                  <option value="giant">Giant (42+ kg)</option>
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="indoorOutdoor" className="mb-1 block text-sm font-bold text-stone-700">
                  Indoor or Explorer?
                </label>
                <select
                  id="indoorOutdoor"
                  value={indoorOutdoor}
                  onChange={(e) => setIndoorOutdoor(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
                >
                  <option value="indoor">Cozy Indoor Kitty</option>
                  <option value="outdoor">Outdoor Explorer</option>
                  <option value="both">Indoor &amp; Outdoor</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="dob" className="mb-1 block text-sm font-bold text-stone-700">
                Birthday (or Gotcha Day estimate)
              </label>
              <input
                id="dob"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sex" className="mb-1 block text-sm font-bold text-stone-700">
                Sex &amp; Spay/Neuter
              </label>
              <div className="flex items-center gap-3">
                <select
                  id="sex"
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  className="flex-1 rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
                >
                  <option value="female">Girl</option>
                  <option value="male">Boy</option>
                  <option value="unknown">Surprise / Unknown</option>
                </select>
                <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700">
                  <input
                    type="checkbox"
                    checked={neuteredSpayed}
                    onChange={(e) => setNeuteredSpayed(e.target.checked)}
                  />
                  Spayed / Neutered
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="microchip" className="mb-1 block text-sm font-bold text-stone-700">
                Microchip Number
              </label>
              <input
                id="microchip"
                value={microchip}
                onChange={(e) => setMicrochip(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="allergies" className="mb-1 block text-sm font-bold text-stone-700">
                Any tummy sensitivities or allergies?
              </label>
              <input
                id="allergies"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="vetClinic" className="mb-1 block text-sm font-bold text-stone-700">
                Regular Vet Clinic &amp; Doctor
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="vetClinic"
                  value={vetClinic}
                  onChange={(e) => setVetClinic(e.target.value)}
                  placeholder="Clinic"
                  className="rounded-2xl border border-stone-200 bg-stone-50/60 px-3 py-2 text-sm"
                />
                <input
                  value={vetName}
                  onChange={(e) => setVetName(e.target.value)}
                  placeholder="Dr. Lilly"
                  className="rounded-2xl border border-stone-200 bg-stone-50/60 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vetPhone" className="mb-1 block text-sm font-bold text-stone-700">
                Vet Phone
              </label>
              <input
                id="vetPhone"
                value={vetPhone}
                onChange={(e) => setVetPhone(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:brightness-105"
          >
            Welcome {name || "Friend"} to the Pack! 🎉
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pets.map((pet) => (
          <div
            key={pet.id}
            className={`rounded-3xl border border-orange-100 bg-white p-5 shadow-sm transition hover:shadow-md ${
              pet.is_archived ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <PetAvatar species={pet.species} mood="up_to_date" size="sm" />
                <div>
                  <Link to={`/pets/${pet.id}`} className="font-display text-lg font-bold text-stone-900 hover:text-orange-600">
                    {pet.name}
                  </Link>
                  <div className="text-xs font-semibold text-stone-500">
                    {pet.breed || (pet.species === "dog" ? "Doggo" : "Kitty")} · {pet.life_stage.label}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void toggleArchive(pet)}
                title={pet.is_archived ? "Restore pet" : "Archive pet"}
                className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-xs text-stone-600">{pet.life_stage.guidance_note}</p>
            <div className="mt-4 flex items-center justify-between border-t border-orange-50 pt-3 text-xs">
              <span className="font-semibold text-stone-500">
                Meals/day: <strong>{pet.life_stage.default_meals_per_day}</strong>
              </span>
              <Link to={`/pets/${pet.id}`} className="font-extrabold text-orange-600 hover:underline">
                Visit {pet.name}&apos;s Room &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
