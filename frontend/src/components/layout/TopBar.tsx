import { Moon, Sun, Plus, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFilterStore } from "@/stores/ui-store";
import { useEffect, useState } from "react";

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { search, setFilter } = useFilterStore();
  const [localSearch, setLocalSearch] = useState(search);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const t = setTimeout(() => setFilter("search", localSearch), 300);
    return () => clearTimeout(t);
  }, [localSearch, setFilter]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/75 px-4 backdrop-blur-xl md:px-8">
      <div className="relative flex-1 max-w-lg ml-10 md:ml-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9 h-10 bg-card/70 border-border/80 shadow-none focus-visible:ring-accent/30"
          placeholder="Search company, role, recruiter…"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setFilter("search", localSearch);
              navigate("/applications");
            }
          }}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button className="h-10 shadow-sm" asChild>
          <Link to="/applications/new">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </Link>
        </Button>
        {mounted && (
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 bg-card/70"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>
    </header>
  );
}
