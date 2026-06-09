import { describe, it, expect } from "vitest";
import { processPopularTimes, buildApiParams } from "./placeUtils";

describe("processPopularTimes", () => {
  it("returns an empty object for no input", () => {
    expect(processPopularTimes()).toEqual({});
    expect(processPopularTimes([])).toEqual({});
  });

  it("marks a day with no popular_times as Closed", () => {
    const result = processPopularTimes([
      { day_text: "Monday", popular_times: [] },
    ]);
    expect(result).toEqual({ monday: "Closed" });
  });

  it("builds an open-hours range from the first and last open slots", () => {
    const result = processPopularTimes([
      {
        day_text: "Tuesday",
        popular_times: [
          { time: "8AM", percentage: 0 },
          { time: "9AM", percentage: 40 },
          { time: "5PM", percentage: 60 },
          { time: "9PM", percentage: 0 },
        ],
      },
    ]);
    expect(result).toEqual({ tuesday: "9AM-5PM" });
  });

  it("marks a day Closed when every slot has zero percentage", () => {
    const result = processPopularTimes([
      {
        day_text: "Wednesday",
        popular_times: [
          { time: "8AM", percentage: 0 },
          { time: "9AM", percentage: 0 },
        ],
      },
    ]);
    expect(result).toEqual({ wednesday: "Closed" });
  });

  it("lower-cases the day text and skips entries without a day", () => {
    const result = processPopularTimes([
      { day_text: "FRIDAY", popular_times: [{ time: "10AM", percentage: 30 }] },
      { day_text: "", popular_times: [{ time: "10AM", percentage: 30 }] },
    ]);
    expect(result).toEqual({ friday: "10AM-10AM" });
  });

  it("does not throw on malformed entries", () => {
    // day_text present but popular_times missing entirely -> defaults to []
    expect(() =>
      processPopularTimes([{ day_text: "Sunday" } as unknown as never]),
    ).not.toThrow();
    expect(processPopularTimes([{ day_text: "Sunday" } as never])).toEqual({
      sunday: "Closed",
    });
  });
});

describe("buildApiParams", () => {
  it("carries the query through unchanged", () => {
    expect(buildApiParams("coffee sydney").query).toBe("coffee sydney");
  });

  it("sets the expected fixed defaults", () => {
    const params = buildApiParams("x");
    expect(params).toMatchObject({
      limit: "10",
      language: "en",
      region: "AU",
      async: "false",
      dropDuplicates: "true",
    });
    expect(params.fields).toContain("popular_times");
    expect(params.fields).toContain("business_hours");
  });
});
