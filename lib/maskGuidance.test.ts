import { describe, expect, it } from "vitest";
import {
  FIT_TIP,
  GAS_MASK_MESSAGE,
  LEVEL_MESSAGES,
  YOUNG_CHILDREN_TIP,
  getAdvice,
} from "./maskGuidance";

describe("getAdvice when particles are the cause", () => {
  it("good air: no mask, no tips", () => {
    const advice = getAdvice(30, "pm2_5");
    expect(advice.headline).toBe("Air quality is good. Have a nice day!");
    expect(advice.mask).toBe("No mask needed.");
    expect(advice.tips).toEqual([]);
  });

  it("moderate air: no mask, no tips", () => {
    const advice = getAdvice(80, "pm2_5");
    expect(advice.mask).toBe(LEVEL_MESSAGES.moderate.mask);
    expect(advice.tips).toEqual([]);
  });

  it("unhealthy for sensitive groups: mask for sensitive groups, children tip, no fit tip yet", () => {
    const advice = getAdvice(120, "pm2_5");
    expect(advice.mask).toBe(LEVEL_MESSAGES.usg.mask);
    expect(advice.tips).toEqual([YOUNG_CHILDREN_TIP]);
  });

  it("unhealthy: N95 for everyone, fit tip and children tip", () => {
    const advice = getAdvice(170, "pm10");
    expect(advice.mask).toBe(LEVEL_MESSAGES.unhealthy.mask);
    expect(advice.tips).toEqual([FIT_TIP, YOUNG_CHILDREN_TIP]);
  });

  it("hazardous: stay indoors", () => {
    const advice = getAdvice(400, "pm2_5");
    expect(advice.headline).toBe("Stay indoors if you can.");
    expect(advice.mask).toBe(LEVEL_MESSAGES.hazardous.mask);
  });
});

describe("getAdvice when a gas is the cause", () => {
  it.each(["ozone", "nitrogen_dioxide", "sulphur_dioxide", "carbon_monoxide"] as const)(
    "%s at Unhealthy: says masks help less, and gives no fit tip",
    (gas) => {
      const advice = getAdvice(170, gas);
      expect(advice.mask).toBe(GAS_MASK_MESSAGE);
      expect(advice.tips).not.toContain(FIT_TIP);
      expect(advice.tips).toContain(YOUNG_CHILDREN_TIP);
    },
  );

  it("ozone on a good day: still just 'No mask needed'", () => {
    expect(getAdvice(40, "ozone").mask).toBe("No mask needed.");
  });

  it("ozone at Unhealthy for Sensitive Groups: masks help less", () => {
    expect(getAdvice(120, "ozone").mask).toBe(GAS_MASK_MESSAGE);
  });
});
