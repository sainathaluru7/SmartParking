"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCityStore } from "@/store/cityStore";
import { useGeolocation } from "@/hooks/use-geolocation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const POPULAR_CITIES = ["Bangalore", "Delhi", "Mumbai", "Hyderabad", "Chennai", "Pune"];

export default function HomePage() {
  const router = useRouter();
  const { city, setCity } = useCityStore();
  const { loading: geoLoading, error: geoError } = useGeolocation();
  const [manualCity, setManualCity] = useState("");

  useEffect(() => {
    // If city is found via geolocation, we might want to automatically redirect
    // or at least show a confirmation. For now, just let the user see the detected city.
  }, [city]);

  const handleCitySelect = (selectedCity: string) => {
    setCity(selectedCity);
    router.push("/malls");
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCity.trim()) {
      handleCitySelect(manualCity.trim());
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center p-6 font-sans">

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center mt-20 mb-12 max-w-2xl">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent mb-6">
          Park Smarter, Not Harder
        </h1>
        <p className="text-lg text-slate-600 dark:text-zinc-400">
          Find and reserve parking slots across top malls in your city instantly.
        </p>
      </section>

      {/* Main Action Card */}
      <Card className="w-full max-w-md shadow-lg border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-semibold flex items-center justify-center gap-2">
            <MapPin className="w-6 h-6 text-primary" />
            Where are you heading?
          </CardTitle>
          <CardDescription>
            Allow location access to find nearby malls automatically, or search for your city.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">

          {/* Autodetect Section */}
          <div className="flex flex-col items-center gap-3 p-4 bg-slate-50 dark:bg-zinc-900 rounded-xl border border-slate-100 dark:border-zinc-800">
            {geoLoading ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm animate-pulse">
                <Navigation className="w-4 h-4 animate-spin" />
                Detecting your city...
              </div>
            ) : city ? (
              <div className="flex flex-col items-center gap-2 w-full">
                <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                  📍 Detected City
                </span>
                <p className="text-xl font-bold text-slate-800 dark:text-zinc-200">
                  {city}
                </p>
                <Button
                  className="w-full mt-2 font-semibold shadow-sm"
                  onClick={() => handleCitySelect(city)}
                >
                  Find Malls in {city}
                </Button>
              </div>
            ) : (
              <div className="text-sm text-red-500 text-center">
                {geoError || "Location access denied."}
              </div>
            )}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200 dark:border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-zinc-950 px-2 text-slate-500 font-medium tracking-wider">
                Or search manually
              </span>
            </div>
          </div>

          {/* Manual Search */}
          <form onSubmit={handleManualSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Enter city name..."
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                className="pl-9 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 focus-visible:ring-primary"
              />
            </div>
            <Button type="submit" variant="secondary" disabled={!manualCity.trim()}>
              Search
            </Button>
          </form>

          {/* Popular Cities */}
          <div className="pt-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-zinc-500 uppercase tracking-wider mb-3">
              Popular Cities
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_CITIES.map((c) => (
                <Button
                  key={c}
                  variant="outline"
                  size="sm"
                  className="rounded-full bg-transparent border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300 transition-all font-normal"
                  onClick={() => handleCitySelect(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>

        </CardContent>
      </Card>

    </div>
  );
}
