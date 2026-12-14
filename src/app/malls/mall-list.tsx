"use client";

import { useEffect, useState } from "react";
import { useCityStore } from "@/store/cityStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyX, MapPin, Building2, Car } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Mall {
    id: string;
    name: string;
    city: string;
    _count: {
        slots: number;
    };
}

export function MallList() {
    const { city } = useCityStore();
    const router = useRouter();
    const [malls, setMalls] = useState<Mall[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMalls() {
            setLoading(true);
            try {
                const url = city ? `/api/malls?city=${encodeURIComponent(city)}` : "/api/malls";
                const response = await fetch(url);
                if (response.ok) {
                    const data = await response.json();
                    setMalls(data);
                }
            } catch (error) {
                console.error("Failed to fetch malls:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchMalls();
    }, [city]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <Card key={i} className="h-48 bg-slate-100 dark:bg-zinc-900 border-none" />
                ))}
            </div>
        );
    }

    if (malls.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-zinc-950 rounded-xl border border-dashed border-slate-300 dark:border-zinc-800">
                <CopyX className="w-12 h-12 text-slate-300 dark:text-zinc-600 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
                    No malls found
                </h3>
                <p className="text-slate-500 dark:text-zinc-400 mb-6 max-w-sm">
                    We couldn't find any supported malls in {city ?? "this location"}. Try searching for another city!
                </p>
                <Button onClick={() => router.push("/")} variant="outline">
                    <MapPin className="w-4 h-4 mr-2" />
                    Change City
                </Button>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {malls.map((mall) => (
                <Card key={mall.id} className="group hover:shadow-xl transition-all duration-300 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                    <CardHeader>
                        <CardTitle className="flex items-start justify-between">
                            <div className="flex items-center gap-2 text-xl">
                                <Building2 className="w-5 h-5 text-primary" />
                                {mall.name}
                            </div>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {mall.city}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-zinc-900 rounded-lg text-sm text-slate-600 dark:text-zinc-300 font-medium">
                            <Car className="w-4 h-4 text-emerald-500" />
                            {mall._count.slots} Total Parking Slots
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Link href={`/malls/${mall.id}`} className="w-full">
                            <Button className="w-full group-hover:bg-primary/90 transition-colors">
                                View Parking Slots
                            </Button>
                        </Link>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}
