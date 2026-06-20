import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import Index from "@/pages/Index";

// Admin surfaces are heavier and rarely hit on first load, so split them into
// their own chunks that are fetched on demand instead of shipping with the
// landing page bundle.
const Admin = lazy(() => import("@/pages/Admin"));
const Wrapper = lazy(() => import("@/pages/Admin/Wrapper"));
const Together = lazy(() => import("@/pages/Admin/Together"));

const queryClient = new QueryClient();

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Router>
            <SidebarProvider>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/wrapper" element={<Wrapper />} />
                  <Route path="/admin/together" element={<Together />} />
                </Routes>
              </Suspense>
            </SidebarProvider>
          </Router>
        </TooltipProvider>
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
