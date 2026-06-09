import { describe, it, expect } from "vitest";
import { reformatResponse } from "./responseMapper";

describe("reformatResponse", () => {
  it("returns an empty result set for invalid input", () => {
    expect(reformatResponse(null)).toEqual({ results: [] });
    expect(reformatResponse(undefined)).toEqual({ results: [] });
    expect(reformatResponse({})).toEqual({ results: [] });
    expect(reformatResponse({ data: "nope" })).toEqual({ results: [] });
  });

  it("maps a single-array response into normalised records", () => {
    const { results } = reformatResponse({
      data: [
        {
          name: "Blue Cafe",
          full_address: "1 King St, Sydney",
          phone: "+61 2 1234 5678",
          site: "https://bluecafe.example",
          latitude: -33.86,
          longitude: 151.2,
        },
      ],
    });

    expect(results).toHaveLength(1);
    expect(results[0]["Business Name"]).toBe("Blue Cafe");
    expect(results[0]["Business Address"]).toBe("1 King St, Sydney");
    expect(results[0]["Website URL"]).toBe("https://bluecafe.example");
    expect(results[0]["Latitude"]).toBe(-33.86);
    expect(results[0]["Longitude"]).toBe(151.2);
  });

  it("flattens a nested (multi-query) response", () => {
    const { results } = reformatResponse({
      data: [[{ name: "A" }], [{ name: "B" }, { name: "C" }]],
    });
    expect(results.map((r) => r["Business Name"])).toEqual(["A", "B", "C"]);
  });

  it("falls back to N/A for missing scalar fields", () => {
    const { results } = reformatResponse({ data: [{}] });
    const r = results[0];
    expect(r["Business Name"]).toBe("N/A");
    expect(r["Business Phone"]).toBe("N/A");
    expect(r["Business Email"]).toBe("N/A");
    expect(r["Latitude"]).toBe(0);
    expect(r["Longitude"]).toBe(0);
    expect(r["Verified"]).toBe(false);
  });

  it("derives working hours from popular_times", () => {
    const { results } = reformatResponse({
      data: [
        {
          name: "Shop",
          popular_times: [
            {
              day_text: "Monday",
              popular_times: [
                { time: "8AM", percentage: 0 },
                { time: "9AM", percentage: 50 },
                { time: "5PM", percentage: 30 },
              ],
            },
            { day_text: "Tuesday", popular_times: [] },
          ],
        },
      ],
    });
    expect(results[0]["Hours"]).toEqual({
      Monday: "9AM-5PM",
      Tuesday: "Closed",
    });
    // Hours and Operating Hours are the same mapping.
    expect(results[0]["Operating Hours"]).toEqual(results[0]["Hours"]);
  });

  it("collects and filters brand images, dropping N/A and non-strings", () => {
    const { results } = reformatResponse({
      data: [
        {
          name: "Shop",
          logo: "logo.png",
          photo: "N/A",
          street_view: null,
          photos: ["p1.png", 42, "p2.png"],
        },
      ],
    });
    expect(results[0]["Brand Images"]).toEqual(["logo.png", "p1.png", "p2.png"]);
  });

  it("returns [N/A] when there are no usable images", () => {
    const { results } = reformatResponse({ data: [{ name: "Shop" }] });
    expect(results[0]["Brand Images"]).toEqual(["N/A"]);
  });

  it("prefers an explicit description and derives the tagline from it", () => {
    const { results } = reformatResponse({
      data: [{ name: "Shop", description: "Best beans in town. Since 1999." }],
    });
    expect(results[0]["Business Description"]).toBe(
      "Best beans in town. Since 1999.",
    );
    expect(results[0]["Tagline"]).toBe("Best beans in town");
  });

  it("falls back to reviews_tags for the description", () => {
    const { results } = reformatResponse({
      data: [{ name: "Shop", reviews_tags: ["cozy", "friendly"] }],
    });
    expect(results[0]["Business Description"]).toBe("cozy, friendly");
  });

  it("aggregates social media links from site and owner_link", () => {
    const { results } = reformatResponse({
      data: [
        { name: "Shop", site: "https://site.example", owner_link: "https://owner.example" },
      ],
    });
    expect(results[0]["Social Media Links"]).toEqual([
      "https://site.example",
      "https://owner.example",
    ]);
  });

  it("coerces the verified flag to a boolean", () => {
    const { results } = reformatResponse({
      data: [{ name: "Shop", verified: 1 }],
    });
    expect(results[0]["Verified"]).toBe(true);
  });
});
