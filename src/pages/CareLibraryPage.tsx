import React, { useEffect, useState } from "react";
import { BookOpen, Cat, Dog, Info } from "lucide-react";
import { api } from "../lib/api";
import type { CareLibraryArticle, SpeciesType } from "../types/api";

export const CareLibraryPage: React.FC = () => {
  const [species, setSpecies] = useState<SpeciesType>("dog");
  const [articles, setArticles] = useState<CareLibraryArticle[]>([]);

  useEffect(() => {
    void api.getCareLibrary(species).then(setArticles);
  }, [species]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Vet Wisdom &amp; Pet Truths 📚</h1>
          <p className="text-sm text-stone-600">
            Friendly, evidence-backed guidance from WSAVA, AAHA, AAFP, and CAPC.
          </p>
        </div>
        <div className="flex rounded-2xl border border-orange-100 bg-white p-1">
          {(["dog", "cat"] as const).map((sp) => {
            const Icon = sp === "dog" ? Dog : Cat;
            return (
              <button
                key={sp}
                type="button"
                onClick={() => setSpecies(sp)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition ${
                  species === sp ? "bg-orange-500 text-white" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {sp === "dog" ? "Dogs 🐶" : "Cats 🐱"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <strong>Friendly reminder — not veterinary advice:</strong> Lilly helps you stay organized and never replaces your veterinarian. Always check with your vet for medical decisions!
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article) => (
          <article key={article.id} className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-orange-700">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {article.category}
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-stone-900">{article.title}</h2>
            <p className="mt-2 text-sm text-stone-700">{article.summary}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-stone-700">
              {article.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <div className="mt-4 border-t border-orange-50 pt-3 text-xs text-stone-500">
              <div>
                <strong>Source:</strong> {article.source}
              </div>
              <div className="mt-0.5 italic">{article.disclaimer}</div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
