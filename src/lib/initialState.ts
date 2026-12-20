import type { AppState, Settings } from "@/types";
import { generateApiKey } from "./format";

/**
 * A brand-new studio: no students, no lessons, no payments.
 *
 * Lingua ships empty on purpose. Every number on the dashboard is computed from
 * what you have actually entered, so a fresh install opens on zeroes with the
 * create flows waiting rather than on invented data you would have to delete.
 * Only settings carry a value, and only the ones needed for the very first save:
 * a generated API key the entrance-test app can authenticate with, and a
 * placeholder rate that the Settings page asks you to confirm.
 */
export const DEFAULT_SETTINGS: Settings = {
  tutorName: "",
  tutorRole: "",
  studioName: "",
  email: "",
  currency: "USD",
  defaultHourlyRate: 30,
  weeklyTargetHours: 20,
  monthlyHoursTarget: 80,
  monthlyRevenueTarget: 0,
  studentCapacity: 10,
  apiKey: "",
  keyCreatedAt: "",
};

/** The exact state a first-time visitor starts from. */
export function createEmptyState(now: Date = new Date()): AppState {
  return {
    version: 1,
    students: [],
    sessions: [],
    payments: [],
    trials: [],
    materials: [],
    plans: [],
    examResults: [],
    settings: {
      ...DEFAULT_SETTINGS,
      apiKey: generateApiKey(),
      keyCreatedAt: now.toISOString(),
    },
  };
}
