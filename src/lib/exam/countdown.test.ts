import { describe, expect, it } from "vitest";
import { formatClock, remainingSeconds, timerTone } from "./useCountdown";

describe("formatClock", () => {
  it("never pads the minutes", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(59)).toBe("0:59");
    expect(formatClock(60)).toBe("1:00");
    expect(formatClock(1200)).toBe("20:00");
  });

  it("clamps negative input to zero", () => {
    expect(formatClock(-1)).toBe("0:00");
    expect(formatClock(-900)).toBe("0:00");
  });
});

describe("remainingSeconds", () => {
  it("rounds down to whole seconds", () => {
    expect(remainingSeconds(1_000, 0)).toBe(1);
    expect(remainingSeconds(1_999, 0)).toBe(1);
    expect(remainingSeconds(2_000, 0)).toBe(2);
  });

  it("clamps at zero once the deadline has passed", () => {
    expect(remainingSeconds(1_000, 1_000)).toBe(0);
    expect(remainingSeconds(1_000, 5_000)).toBe(0);
    expect(remainingSeconds(1_000, 5_000)).not.toBeLessThan(0);
  });
});

describe("timerTone", () => {
  it("stays calm until five minutes are left", () => {
    expect(timerTone(1200)).toBe("calm");
    expect(timerTone(300)).toBe("warn");
  });

  it("warns under five minutes", () => {
    expect(timerTone(299)).toBe("warn");
  });

  it("turns urgent in the final minute", () => {
    expect(timerTone(60)).toBe("urgent");
    expect(timerTone(59)).toBe("urgent");
    expect(timerTone(0)).toBe("urgent");
  });
});
