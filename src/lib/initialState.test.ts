import { describe, expect, it } from "vitest";
import { createEmptyState, DEFAULT_SETTINGS } from "./initialState";

const NOW = new Date("2026-06-15T10:00:00");

describe("createEmptyState", () => {
  it("starts every collection empty", () => {
    const state = createEmptyState(NOW);
    expect(state.version).toBe(1);
    expect(state.students).toEqual([]);
    expect(state.sessions).toEqual([]);
    expect(state.payments).toEqual([]);
    expect(state.trials).toEqual([]);
    expect(state.materials).toEqual([]);
    expect(state.plans).toEqual([]);
  });

  it("issues an API key so the entrance-test app can authenticate on day one", () => {
    const state = createEmptyState(NOW);
    expect(state.settings.apiKey).toMatch(/^lng_/);
    expect(state.settings.apiKey.length).toBeGreaterThan(12);
    expect(state.settings.keyCreatedAt).toBe(NOW.toISOString());
  });

  it("leaves identifying settings blank for the user to fill in", () => {
    const state = createEmptyState(NOW);
    expect(state.settings.tutorName).toBe("");
    expect(state.settings.studioName).toBe("");
    expect(state.settings.email).toBe("");
  });

  it("carries usable rate and capacity defaults", () => {
    const state = createEmptyState(NOW);
    expect(state.settings.currency).toBe("USD");
    expect(state.settings.defaultHourlyRate).toBeGreaterThan(0);
    expect(state.settings.studentCapacity).toBeGreaterThan(0);
  });

  it("does not mutate the shared default object between calls", () => {
    const a = createEmptyState(NOW);
    a.settings.tutorName = "Mahmoud";
    a.students.push({
      id: "stu_1",
      name: "Nour",
      email: "",
      programme: "General English",
      startLevel: "A2",
      currentLevel: "A2",
      targetLevel: "B1",
      status: "on_track",
      hourlyRate: 30,
      weeklyHours: 2,
      startDate: "2026-06-01",
      goals: "",
      notes: "",
      weakPoints: [],
      strongPoints: [],
      color: "#d398e7",
      progress: 0,
      createdAt: NOW.toISOString(),
    });

    const b = createEmptyState(NOW);
    expect(b.students).toEqual([]);
    expect(DEFAULT_SETTINGS.tutorName).toBe("");
    expect(b.settings.tutorName).toBe("");
  });
});
