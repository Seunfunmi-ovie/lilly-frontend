import type { CareStatusType, PetCareCard, SpeciesType } from "../types/api";

export function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

export function getMoodLabel(status: CareStatusType, species: SpeciesType): string {
  if (status === "up_to_date") {
    return species === "dog" ? "Tail wagging!" : "Purring & happy";
  }
  if (status === "due_soon") {
    return species === "dog" ? "Perked ears — due soon" : "Watching the clock";
  }
  return species === "dog" ? "Puppy eyes! Needs you" : "Excuse me, human!";
}

export function getPetSpeechBubble(pet: PetCareCard): string {
  const isDog = pet.species === "dog";

  if (pet.alerts.length > 0) {
    return isDog
      ? `Hey human, could we double-check something for me? (${pet.alerts[0]})`
      : `Psst... keep an eye on me today: ${pet.alerts[0]}`;
  }

  if (pet.feeding_status === "overdue") {
    return isDog
      ? "My bowl is echoing! Is it dinner o'clock yet? 🦴"
      : "I can see the bottom of my bowl. This is a crisis. 🐟";
  }

  if (pet.medication_status === "overdue") {
    return isDog
      ? "I think I missed my medicine... maybe wrap it in a treat?"
      : "Human! My scheduled dose is waiting. Make it quick!";
  }

  if (pet.parasite_status === "overdue" || pet.vaccination_status === "overdue") {
    return isDog
      ? "Time to keep my invisible shield strong — let's check my shots & preventives!"
      : "A little overdue on my shield & vaccines — let's get me protected!";
  }

  if (pet.overall_status === "due_soon") {
    return isDog
      ? "Almost time for my next check-in! Ready when you are!"
      : "Something's coming up soon on my schedule. Don't forget me!";
  }

  if (pet.last_fed_by) {
    return isDog
      ? `Belly happy thanks to ${pet.last_fed_by}! Living my best ${pet.life_stage_label.toLowerCase()} life!`
      : `Tummy full courtesy of ${pet.last_fed_by}. Ready for a cozy ${pet.life_stage_label.toLowerCase()} nap.`;
  }

  return isDog
    ? `Feeling pawsome today! Tap 'I Fed ${pet.name}' once my bowl is full.`
    : `Chilling in ${pet.life_stage_label.toLowerCase()} mode. Tap when you feed me!`;
}

export function getPetDetailQuote(species: SpeciesType, name: string, mood: CareStatusType): string {
  if (mood === "overdue") {
    return species === "dog"
      ? `"I'm giving you my best puppy eyes until we catch up on today's care!" — ${name}`
      : `"I'm knocking a pen off the desk until my overdue item is handled." — ${name}`;
  }
  if (mood === "due_soon") {
    return species === "dog"
      ? `"Wait, wait — something is coming up soon! Let's check my plan." — ${name}`
      : `"Just a gentle meow to remind you I have something due soon." — ${name}`;
  }
  return species === "dog"
    ? `"Best day ever! All my meals, meds & checkups are right on track." — ${name}`
    : `"Everything is purr-fectly in order. Carry on, loyal human." — ${name}`;
}

export function getCareScorePercent(pet: PetCareCard): number {
  const checks = [
    pet.feeding_status,
    pet.medication_status,
    pet.vaccination_status,
    pet.parasite_status,
  ];
  const score = checks.reduce((acc, st) => {
    if (st === "up_to_date") return acc + 25;
    if (st === "due_soon") return acc + 15;
    return acc + 0;
  }, 0);
  return Math.max(15, score);
}

export function getFeedCelebration(name: string, species: SpeciesType): string {
  if (species === "dog") {
    return `Yum! ${name} is doing happy tippy-taps! 🐾`;
  }
  return `Purr-fect! ${name} approved the meal! 🐾`;
}
