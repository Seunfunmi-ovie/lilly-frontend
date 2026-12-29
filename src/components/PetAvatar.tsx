import React from "react";
import type { CareStatusType, SpeciesType } from "../types/api";

interface PetAvatarProps {
  species: SpeciesType;
  mood?: CareStatusType;
  size?: "sm" | "md" | "lg";
}

export const PetAvatar: React.FC<PetAvatarProps> = ({
  species,
  mood = "up_to_date",
  size = "md",
}) => {
  const dims =
    size === "lg" ? "h-20 w-20" : size === "sm" ? "h-10 w-10" : "h-14 w-14";

  const bg =
    mood === "overdue"
      ? "bg-rose-100 ring-rose-200"
      : mood === "due_soon"
        ? "bg-amber-100 ring-amber-200"
        : "bg-orange-100 ring-orange-200";

  if (species === "dog") {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-2xl ring-2 ${bg} ${dims} ${
          mood === "up_to_date" ? "animate-wiggle" : ""
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 80 80" className="h-[85%] w-[85%]">
          {/* Floppy ears */}
          <ellipse cx="16" cy="40" rx="10" ry="18" transform="rotate(14 16 40)" fill="#B45309" />
          <ellipse cx="64" cy="40" rx="10" ry="18" transform="rotate(-14 64 40)" fill="#B45309" />
          {/* Head */}
          <circle cx="40" cy="42" r="24" fill="#FBBF24" />
          {/* Snout */}
          <ellipse cx="40" cy="50" rx="13" ry="10" fill="#FEF3C7" />
          {/* Eyes based on mood */}
          {mood === "up_to_date" ? (
            <>
              <path d="M27 36 q4 -5 8 0" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M45 36 q4 -5 8 0" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="31" cy="36" r="3.6" fill="#451A03" />
              <circle cx="49" cy="36" r="3.6" fill="#451A03" />
              <circle cx="32" cy="34.8" r="1.3" fill="#FFF" />
              <circle cx="50" cy="34.8" r="1.3" fill="#FFF" />
            </>
          )}
          {/* Nose */}
          <ellipse cx="40" cy="46" rx="4.5" ry="3.2" fill="#451A03" />
          {/* Mouth */}
          {mood === "overdue" ? (
            <path d="M35 54 q5 -4 10 0" stroke="#78350F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <path d="M33 52 q7 6 14 0" stroke="#78350F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              {/* Happy tongue */}
              <path d="M38 54 v4 a2 2 0 0 0 4 0 v-4z" fill="#FB7185" />
            </>
          )}
          {/* Status Sparkle */}
          {mood === "up_to_date" && (
            <path d="M64 14 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F97316" />
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-2xl ring-2 ${bg} ${dims} ${
        mood === "up_to_date" ? "animate-wiggle" : ""
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" className="h-[85%] w-[85%]">
        {/* Pointy cat ears */}
        <polygon points="16,38 22,12 36,26" fill="#6366F1" />
        <polygon points="64,38 58,12 44,26" fill="#6366F1" />
        <polygon points="20,34 24,18 33,27" fill="#FBCFE8" />
        <polygon points="60,34 56,18 47,27" fill="#FBCFE8" />
        {/* Head */}
        <ellipse cx="40" cy="44" rx="24" ry="21" fill="#818CF8" />
        {/* Cheeks */}
        <circle cx="24" cy="48" r="4" fill="#FBCFE8" opacity="0.7" />
        <circle cx="56" cy="48" r="4" fill="#FBCFE8" opacity="0.7" />
        {/* Eyes */}
        {mood === "up_to_date" ? (
          <>
            <path d="M26 39 q4 -4 8 0" stroke="#1E1B4B" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M46 39 q4 -4 8 0" stroke="#1E1B4B" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="30" cy="39" r="4" fill="#FEF08A" />
            <circle cx="50" cy="39" r="4" fill="#FEF08A" />
            <ellipse cx="30" cy="39" rx="1.7" ry="3.2" fill="#1E1B4B" />
            <ellipse cx="50" cy="39" rx="1.7" ry="3.2" fill="#1E1B4B" />
          </>
        )}
        {/* Nose & Whiskers */}
        <polygon points="37,46 43,46 40,49" fill="#F472B6" />
        <path
          d={mood === "overdue" ? "M35 54 q5 -3 10 0" : "M34 52 q3 3 6 0 q3 3 6 0"}
          stroke="#1E1B4B"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M12 44 l11 2 M12 50 l11 0 M68 44 l-11 2 M68 50 l-11 0" stroke="#E0E7FF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
};
