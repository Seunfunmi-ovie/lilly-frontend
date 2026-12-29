import React from "react";
import { AlertCircle, Clock, Heart } from "lucide-react";
import { getMoodLabel } from "../lib/petVoice";
import type { CareStatusType, SpeciesType } from "../types/api";

const CONFIG: Record<
  CareStatusType,
  { fallbackLabel: string; shortLabel: string; classes: string; Icon: React.FC<{ className?: string }> }
> = {
  up_to_date: {
    fallbackLabel: "Happy & caught up",
    shortLabel: "Happy",
    classes: "bg-sage-50 text-sage-700 border-emerald-200",
    Icon: Heart,
  },
  due_soon: {
    fallbackLabel: "Due soon",
    shortLabel: "Soon",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Clock,
  },
  overdue: {
    fallbackLabel: "Needs you now!",
    shortLabel: "Overdue",
    classes: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: AlertCircle,
  },
};

export const StatusBadge: React.FC<{
  status: CareStatusType;
  species?: SpeciesType;
  compact?: boolean;
}> = ({ status, species, compact = false }) => {
  const { fallbackLabel, shortLabel, classes, Icon } = CONFIG[status] ?? CONFIG.up_to_date;
  const label = compact ? shortLabel : species ? getMoodLabel(status, species) : fallbackLabel;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
