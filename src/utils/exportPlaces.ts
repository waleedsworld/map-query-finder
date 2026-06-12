import type { Place } from "@/types/place";

// Columns exported to CSV, in display order. Keeping this list explicit (rather
// than dumping every Place key) means the download stays lead-list friendly and
// avoids leaking large nested fields like raw hours maps or image arrays.
const CSV_COLUMNS: Array<{ header: string; get: (p: Place) => string }> = [
  { header: "Business Name", get: (p) => p["Business Name"] ?? "" },
  { header: "Category", get: (p) => p["Category"] ?? "" },
  { header: "Address", get: (p) => p["Business Address"] ?? "" },
  { header: "Phone", get: (p) => p["Business Phone"] ?? "" },
  { header: "Email", get: (p) => p["Business Email"] ?? "" },
  { header: "Website", get: (p) => p["Website URL"] ?? "" },
  { header: "Open State", get: (p) => p["Open State"] ?? "" },
  { header: "Latitude", get: (p) => (p["Latitude"] != null ? String(p["Latitude"]) : "") },
  { header: "Longitude", get: (p) => (p["Longitude"] != null ? String(p["Longitude"]) : "") },
];

// Wrap a value in quotes when it contains a character that would otherwise
// break CSV parsing (comma, quote or newline), doubling any embedded quotes as
// the RFC 4180 spec requires. "N/A" placeholders coming back from the API are
// normalised to an empty cell so spreadsheets stay clean.
const escapeCell = (value: string): string => {
  const clean = value === "N/A" ? "" : value.trim();
  if (/[",\n]/.test(clean)) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
};

/** Turn a list of places into an RFC 4180 CSV string. */
export const placesToCsv = (places: Place[]): string => {
  const header = CSV_COLUMNS.map((c) => c.header).join(",");
  const rows = places.map((place) =>
    CSV_COLUMNS.map((c) => escapeCell(c.get(place))).join(",")
  );
  return [header, ...rows].join("\r\n");
};

/**
 * Trigger a client-side CSV download of the given places. Runs entirely in the
 * browser via an object URL, so no server round-trip or extra dependency is
 * needed. The filename is derived from the search terms when provided.
 */
export const downloadPlacesCsv = (places: Place[], filenameHint?: string): void => {
  const csv = placesToCsv(places);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const slug = (filenameHint ?? "places")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug || "places"}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
