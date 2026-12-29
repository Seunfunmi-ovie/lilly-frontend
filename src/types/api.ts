export type SpeciesType = "dog" | "cat";
export type CareStatusType = "up_to_date" | "due_soon" | "overdue";
export type AppetiteType = "ate_well" | "ate_less" | "refused";

export interface VetDoctorProfile {
  id: number;
  license_number: string;
  clinic_name: string | null;
  specialization: string | null;
  phone: string | null;
  is_active_license: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "owner" | "vet_doctor";
  time_zone: string;
  region: string;
  is_verified: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
  notification_preferences: Record<string, boolean>;
  vet_profile?: VetDoctorProfile | null;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
  dev_verification_token?: string | null;
}

export interface LifeStageInfo {
  stage: string;
  label: string;
  age_months: number;
  is_senior: boolean;
  default_meals_per_day: number;
  recommended_wellness_months: number;
  daily_exercise_target_minutes: number | null;
  guidance_note: string;
  stage_changed: boolean;
  stage_change_prompt: string | null;
}

export interface Pet {
  id: number;
  owner_id: number;
  name: string;
  species: SpeciesType;
  breed: string | null;
  size_category: string | null;
  sex: string | null;
  neutered_spayed: boolean;
  birth_date: string | null;
  estimated_age_months: number | null;
  indoor_outdoor: string | null;
  photo_url: string | null;
  microchip_number: string | null;
  colour: string | null;
  allergies: string | null;
  chronic_conditions: string | null;
  regular_vet_name: string | null;
  regular_vet_clinic: string | null;
  regular_vet_phone: string | null;
  emergency_contact: string | null;
  notes: string | null;
  is_archived: boolean;
  life_stage: LifeStageInfo;
  created_at: string;
  updated_at: string;
}

export interface BreedReference {
  id: number;
  species: SpeciesType;
  breed_name: string;
  size_category: string;
  typical_min_weight_kg: number | null;
  typical_max_weight_kg: number | null;
}

export interface VaccineCatalogItem {
  id: number;
  species: SpeciesType;
  code: string;
  name: string;
  is_core: boolean;
  series_start_weeks: number | null;
  series_end_weeks: number | null;
  booster_interval_months: number;
  region_notes: string | null;
  source: string | null;
}

export interface FeedingPlan {
  id: number;
  pet_id: number;
  meals_per_day: number;
  meal_times: string[];
  food_type: "dry" | "wet" | "raw" | "mixed";
  brand: string | null;
  portion_size: string | null;
  daily_treat_allowance: string | null;
  notes: string | null;
  updated_at: string;
}

export interface FeedingLog {
  id: number;
  pet_id: number;
  logged_by_user_id: number | null;
  logged_by_name: string;
  fed_at: string;
  amount: string | null;
  is_treat: boolean;
  appetite: AppetiteType;
  water_notes: string | null;
  notes: string | null;
}

export interface FeedingSummary {
  plan: FeedingPlan;
  logs: FeedingLog[];
  last_fed_at: string | null;
  last_fed_by: string | null;
  minutes_since_last_fed: number | null;
  meals_logged_today: number;
  treats_logged_today: number;
  overdue_meal: boolean;
  appetite_alert: boolean;
  appetite_alert_message: string | null;
}

export interface Medication {
  id: number;
  pet_id: number;
  prescribed_by_vet_id?: number | null;
  name: string;
  dose_text: string;
  route: string;
  frequency_per_day: number;
  schedule_times: string[];
  duration_days?: number | null;
  start_date: string;
  end_date: string | null;
  is_ongoing: boolean;
  prescribing_vet: string | null;
  instructions: string | null;
  allergy_interaction_notes: string | null;
  is_active: boolean;
}

export interface ScheduledDoseToday {
  medication_id: number;
  medication_name: string;
  dose_text: string;
  route: string;
  scheduled_for: string;
  time_label: string;
  status: "pending" | "given" | "skipped" | "missed";
  instructions: string | null;
  logged_by_name: string | null;
  acted_at: string | null;
}

export interface DoseLog {
  id: number;
  medication_id: number;
  pet_id: number;
  logged_by_name: string;
  scheduled_for: string;
  status: "given" | "skipped" | "missed";
  acted_at: string;
  notes: string | null;
}

export interface Appointment {
  id: number;
  pet_id: number;
  scheduled_at: string;
  clinic: string | null;
  vet_name: string | null;
  reason: string;
  appointment_type: string;
  status: "scheduled" | "completed" | "cancelled";
  notes: string | null;
  findings: string | null;
  weight_kg: number | null;
  treatments: string | null;
  cost: number | null;
  follow_up_date: string | null;
  suggested_next_wellness_date: string | null;
}

export interface VaccinationRecord {
  id: number;
  pet_id: number;
  administered_by_vet_id?: number | null;
  catalog_code: string | null;
  vaccine_name: string;
  date_given: string;
  batch_number: string | null;
  vet_name: string | null;
  clinic: string | null;
  next_due_date: string | null;
  status: CareStatusType;
  notes: string | null;
}

export interface VaccinationSummary {
  overall_status: CareStatusType;
  incomplete_young_series: boolean;
  missing_core_vaccines: string[];
  records: VaccinationRecord[];
  certificate_summary: {
    pet_name: string;
    species: string;
    breed: string | null;
    microchip_number: string | null;
    birth_date: string | null;
    regular_vet: string | null;
    generated_on: string;
    vaccines: Array<{
      vaccine_name: string;
      date_given: string;
      batch_number: string | null;
      vet_name: string | null;
      next_due_date: string | null;
      status: string;
    }>;
  };
}

export interface PreventiveTreatment {
  id: number;
  pet_id: number;
  treatment_type: "heartworm" | "flea_tick" | "dewormer" | "heartworm_test" | "intestinal_exam";
  product_name: string;
  date_given: string;
  interval_days: number;
  next_due_date: string;
  status: CareStatusType;
  notes: string | null;
}

export interface WeightEntry {
  id: number;
  pet_id: number;
  recorded_date: string;
  weight_kg: number;
  body_condition_score: number | null;
  notes: string | null;
}

export interface WeightTrend {
  entries: WeightEntry[];
  latest_weight_kg: number | null;
  change_percent: number | null;
  sudden_change_alert: boolean;
  alert_message: string | null;
}

export interface CareTaskLog {
  id: number;
  care_task_id: number;
  pet_id: number;
  logged_by_name: string;
  completed_at: string;
  duration_minutes: number | null;
  habit_status: string | null;
  notes: string | null;
}

export interface CareTask {
  id: number;
  pet_id: number;
  task_type: string;
  title: string;
  recurrence_days: number;
  last_done_at: string | null;
  next_due_at: string;
  status: CareStatusType;
  notes: string | null;
  is_active: boolean;
  recent_logs: CareTaskLog[];
}

export interface Reminder {
  id: number;
  user_id: number;
  pet_id: number | null;
  reminder_type: string;
  target_id: number;
  title: string;
  message: string;
  channel: string;
  due_at: string;
  status: "pending" | "sent" | "done" | "snoozed" | "dismissed";
  snoozed_until: string | null;
  sent_at: string | null;
}

export interface ReminderPreference {
  id: number;
  user_id: number;
  pet_id: number | null;
  reminder_type: string;
  is_muted: boolean;
}

export interface PetCareCard {
  pet_id: number;
  name: string;
  species: SpeciesType;
  breed: string | null;
  life_stage: string;
  life_stage_label: string;
  overall_status: CareStatusType;
  last_fed_at: string | null;
  last_fed_by: string | null;
  feeding_status: CareStatusType;
  next_medication_dose: string | null;
  next_medication_at: string | null;
  medication_status: CareStatusType;
  next_appointment_reason: string | null;
  next_appointment_at: string | null;
  vaccination_status: CareStatusType;
  parasite_status: CareStatusType;
  alerts: string[];
}

export interface TodayTaskItem {
  item_id: string;
  pet_id: number;
  pet_name: string;
  species: SpeciesType;
  category: "feeding" | "medication" | "appointment" | "vaccination" | "preventive" | "care_task";
  title: string;
  subtitle: string | null;
  status: CareStatusType;
  due_at: string | null;
  target_id: number | null;
}

export interface DashboardSummary {
  pets: PetCareCard[];
  today_items: TodayTaskItem[];
  unread_reminders_count: number;
}

export interface CareLibraryArticle {
  id: string;
  species: SpeciesType;
  category: string;
  title: string;
  summary: string;
  points: string[];
  source: string;
  disclaimer: string;
}

export interface VetPatientPetSummary {
  pet_id: number;
  name: string;
  species: SpeciesType;
  breed: string | null;
  size_category: string | null;
  life_stage_label: string;
  owner_id: number;
  owner_name: string;
  owner_email: string;
  active_medications_count: number;
  vaccination_status: CareStatusType;
}

export interface VetPatientDetail {
  pet: Pet;
  owner_id: number;
  owner_name: string;
  owner_email: string;
  medications: Medication[];
  vaccinations: VaccinationSummary;
  appointments: Appointment[];
  weights: WeightTrend;
}
