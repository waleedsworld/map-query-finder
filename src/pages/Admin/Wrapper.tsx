import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { reformatResponse } from "@/utils/responseMapper";
import { OUTSCRAPER_API_KEY } from "@/config";

const DEFAULT_API_KEY = OUTSCRAPER_API_KEY;

const Wrapper = () => {
  const [apiKey, setApiKey] = useState(DEFAULT_API_KEY);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [limit, setLimit] = useState("1");
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    setIsLoading(true);
    setError(null);
    setResponse(null);
    setRawResponse(null);

    try {
      const params = new URLSearchParams({
        query: `${query} ${location}`,
        limit: limit,
        async: "false",
        language: "en",
        region: "AU",
        dropDuplicates: "true"
      });

      console.log("API Request URL:", `https://api.app.outscraper.com/maps/search-v3?${params}`);
      console.log("Query Parameters:", Object.fromEntries(params));

      const response = await fetch(`https://api.app.outscraper.com/maps/search-v3?${params}`, {
        headers: {
          "X-API-KEY": apiKey,
        },
      });

      // Handle different response statuses according to the API documentation
      switch (response.status) {
        case 200:
          const data = await response.json();
          console.log("Original API Response:", data);
          setRawResponse(data);
          
          if (data.status === "Success" && data.data) {
            const reformattedData = reformatResponse(data);
            console.log("Reformatted Response:", reformattedData);
            setResponse(reformattedData);
            toast.success("API call successful!");
          } else {
            throw new Error("Invalid response format from API");
          }
          break;
          
        case 202:
          const asyncData = await response.json();
          setError(`Async request initiated. Request ID: ${asyncData.id}`);
          toast.info("Async request initiated - results will be available later");
          break;
          
        case 204:
          setError("Request finished with no results");
          toast.warning("No results found");
          break;
          
        case 401:
          setError("Invalid API Key");
          toast.error("Invalid API Key");
          break;
          
        case 402:
          setError("Payment required - Check your API subscription");
          toast.error("Payment required");
          break;
          
        case 422:
          setError("Invalid query parameters");
          toast.error("Invalid query parameters");
          break;
          
        default:
          throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (err) {
      console.error("API Error:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
      toast.error("Failed to fetch data from API");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>API Wrapper Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">API Key</label>
            <Textarea
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter API key or use default..."
              className="font-mono text-sm"
            />
            <p className="text-sm text-muted-foreground">
              Leave blank to use the default API key
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Search Query</label>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter search query..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter location..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Result Limit</label>
            <Input
              type="number"
              min="1"
              max="20"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Enter number of results..."
            />
            <p className="text-sm text-muted-foreground">
              Maximum 20 results per request
            </p>
          </div>
          <Button 
            onClick={handleTest} 
            disabled={isLoading || !query || !location}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Testing API...
              </>
            ) : (
              "Test API"
            )}
          </Button>

          {error && (
            <div
              role="alert"
              className="mt-4 p-4 rounded-md border border-destructive/40 bg-destructive/10 text-destructive"
            >
              <p className="font-medium">Error:</p>
              <p>{error}</p>
            </div>
          )}

          {rawResponse && (
            <div className="mt-4 space-y-2">
              <p className="font-medium">Raw API Response:</p>
              <pre className="p-4 bg-muted text-muted-foreground rounded-md overflow-auto max-h-96 text-sm">
                {JSON.stringify(rawResponse, null, 2)}
              </pre>
            </div>
          )}

          {response && (
            <div className="mt-4 space-y-2">
              <p className="font-medium">Processed Response:</p>
              <pre className="p-4 bg-muted text-muted-foreground rounded-md overflow-auto max-h-96 text-sm">
                {JSON.stringify(response, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Wrapper;