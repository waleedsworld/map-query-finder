import { useEffect, useState } from "react";
import { Search, MapPin, MessageSquare, Sparkles, Clock, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import PlaceCard from "@/components/PlaceCard";
import ThemeToggle from "@/components/ThemeToggle";
import { searchPlaces, type Place } from "@/services/placesApi";
import { downloadPlacesCsv } from "@/utils/exportPlaces";
import { useExperiment } from "@/hooks/use-experiment";
import { CTA_COPY_EXPERIMENT } from "@/experiments/registry";

const SUGGESTIONS: Array<{ brand: string; location: string }> = [
  { brand: "Coffee", location: "Melbourne" },
  { brand: "Halal restaurant", location: "Sydney" },
  { brand: "Pharmacy", location: "Brisbane" },
  { brand: "Bookstore", location: "Perth" },
];

const RECENTS_KEY = "mqf_recent_searches";

interface RecentSearch {
  brand: string;
  location: string;
}

const Index = () => {
  const [brand, setBrand] = useState("");
  const [location, setLocation] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [recents, setRecents] = useState<RecentSearch[]>([]);
  // Terms behind the currently displayed results — kept separate from the live
  // input state so a meaningful CSV filename survives edits made after a search.
  const [lastSearch, setLastSearch] = useState<RecentSearch | null>(null);

  // A/B test: primary CTA copy. "action" leans into intent; "control" is neutral.
  const cta = useExperiment(CTA_COPY_EXPERIMENT);
  const searchCtaLabel = cta.isControl ? "Search places" : "Find places now";

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENTS_KEY);
      if (stored) setRecents(JSON.parse(stored));
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  const rememberSearch = (b: string, l: string) => {
    const next = [
      { brand: b, location: l },
      ...recents.filter((r) => !(r.brand === b && r.location === l)),
    ].slice(0, 5);
    setRecents(next);
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable */
    }
  };

  const runSearch = async (b: string, l: string) => {
    if (isLoading) return;
    if (!b.trim() || !l.trim()) {
      toast.error("Enter both a brand and a location to search.");
      return;
    }

    setIsLoading(true);
    setIsOpen(true);
    setPlaces([]);
    setLastSearch({ brand: b.trim(), location: l.trim() });
    rememberSearch(b.trim(), l.trim());

    // Conversion signal for the CTA-copy experiment.
    cta.track("search_submitted", { brand: b.trim(), location: l.trim() });

    // Keep the original embed contract: notify a host frame if we're in one.
    window.parent.postMessage(
      { type: "MODAL_OPEN", data: { brand: b, location: l } },
      "*"
    );

    try {
      const results = await searchPlaces({ brand: b, location: l });
      setPlaces(results);
      if (results.length === 0) {
        toast.info("No places matched that search. Try another brand or city.");
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to fetch results. Please try again.");
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(brand, location);
  };

  const handleSelect = (place: Place) => {
    try {
      window.parent.postMessage({ type: "PLACE_SELECTED", data: place }, "*");
      cta.track("place_selected", { name: place["Business Name"] });
      toast.success("Location details sent successfully!");
      setIsOpen(false);
    } catch (error) {
      console.error("Error sending data to parent:", error);
      toast.error("Failed to send location details");
    }
  };

  const handleDialogChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) window.parent.postMessage({ type: "MODAL_CLOSE" }, "*");
  };

  const clearRecents = () => {
    setRecents([]);
    localStorage.removeItem(RECENTS_KEY);
  };

  // Export the currently displayed results as a CSV lead list. The filename is
  // derived from the search terms so multiple exports stay distinguishable.
  const handleExport = () => {
    if (places.length === 0) return;
    const hint = lastSearch
      ? `${lastSearch.brand}-${lastSearch.location}`
      : "places";
    downloadPlacesCsv(places, hint);
    toast.success(`Exported ${places.length} result${places.length === 1 ? "" : "s"} to CSV.`);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-background via-background to-muted">
      {/* decorative glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <MapPin className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">Map Query Finder</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-4 pb-20 pt-8 text-center sm:px-6 sm:pt-16">
        <Badge variant="secondary" className="mb-4 gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Real places, real details
        </Badge>

        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">
          Find any business,
          <br className="hidden sm:block" /> anywhere on the map
        </h1>
        <p className="mt-4 max-w-lg text-pretty text-muted-foreground sm:text-lg">
          Search by brand and location to pull rich place cards — hours, contact
          details, photos and more — or ask the AI assistant to look them up for you.
        </p>

        {/* Search form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 w-full rounded-2xl border bg-card p-3 shadow-lg sm:p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="What are you looking for?"
                className="h-12 pl-10"
                aria-label="Brand or category"
              />
            </div>
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Where? (city or area)"
                className="h-12 pl-10"
                aria-label="Location"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button
              type="submit"
              size="lg"
              className="h-12 flex-1"
              disabled={isLoading}
            >
              <Search className="mr-2 h-4 w-4" />
              {isLoading ? "Searching…" : searchCtaLabel}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="h-12"
              onClick={() => (window.location.href = "/admin/together")}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Ask the AI
            </Button>
          </div>
        </form>

        {/* Suggestion chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-muted-foreground">Try:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={`${s.brand}-${s.location}`}
              type="button"
              onClick={() => {
                setBrand(s.brand);
                setLocation(s.location);
                runSearch(s.brand, s.location);
              }}
              className="rounded-full border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {s.brand} in {s.location}
            </button>
          ))}
        </div>

        {/* Recent searches */}
        {recents.length > 0 && (
          <div className="mt-8 w-full max-w-md">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Recent searches
              </span>
              <button
                onClick={clearRecents}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            </div>
            <div className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card text-left">
              {recents.map((r) => (
                <button
                  key={`${r.brand}-${r.location}`}
                  onClick={() => {
                    setBrand(r.brand);
                    setLocation(r.location);
                    runSearch(r.brand, r.location);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-accent"
                >
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium">{r.brand}</span>
                  <span className="text-muted-foreground">· {r.location}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Results Dialog */}
      <Dialog open={isOpen} onOpenChange={handleDialogChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Search Results</DialogTitle>
            <DialogDescription>
              {brand && location
                ? `Places matching “${brand}” in ${location}.`
                : "Places matching your search."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Search Results</h2>
              {!isLoading && places.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  className="gap-1.5"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
              )}
            </div>
            {isLoading && (
              <div
                className="flex flex-col items-center justify-center gap-3 py-12"
                role="status"
                aria-live="polite"
              >
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
                <p className="text-sm text-muted-foreground">
                  Scanning the map for matches…
                </p>
              </div>
            )}
            {!isLoading && places.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <MapPin className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">No places found</p>
                <p className="text-sm text-muted-foreground">
                  Try a different brand or city.
                </p>
              </div>
            )}
            {!isLoading &&
              places.map((place, index) => (
                <PlaceCard key={index} place={place} onSelect={handleSelect} />
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
