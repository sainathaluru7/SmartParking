"use client";

import { useState } from "react";
import { MapPin, Building2, ChevronRight, ChevronLeft, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Mall {
    id: string;
    name: string;
    city: string;
    _count: { slots: number };
}

interface CityInfrastructureProps {
    mallsByCity: Record<string, Mall[]>;
}

export function CityInfrastructure({ mallsByCity }: CityInfrastructureProps) {
    const router = useRouter();
    const [selectedCity, setSelectedCity] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [mallToDelete, setMallToDelete] = useState<Mall | null>(null);

    const cities = Object.entries(mallsByCity);

    const handleCityClick = (city: string) => {
        setSelectedCity(city);
    };

    const handleDelete = async () => {
        if (!mallToDelete) return;

        setDeletingId(mallToDelete.id);
        try {
            const res = await fetch(`/api/malls/${mallToDelete.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                toast.success("Mall removed successfully");
                router.refresh();
            } else {
                const data = await res.json();
                toast.error("Failed to remove mall", { description: data.error || "Unknown error" });
            }
        } catch (error) {
            toast.error("Network error");
        } finally {
            setDeletingId(null);
            setMallToDelete(null);
        }
    };

    if (selectedCity && mallsByCity[selectedCity]) {
        const malls = mallsByCity[selectedCity];
        return (
            <div className="flex flex-col gap-3">
                <button
                    onClick={() => setSelectedCity(null)}
                    className="flex items-center text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors mb-2 w-fit cursor-pointer"
                >
                    <ChevronLeft className="w-4 h-4 mr-1 hover:-translate-x-1 transition-transform" /> Back to cities
                </button>
                <div className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
                    {selectedCity} Malls
                </div>
                {malls.map((mall) => (
                    <Card key={mall.id} className="border-slate-200 dark:border-zinc-800">
                        <CardContent className="p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
                                    <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                        {mall.name}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                        {mall._count.slots} slots
                                    </p>
                                </div>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                onClick={() => setMallToDelete(mall)}
                                disabled={deletingId === mall.id}
                            >
                                {deletingId === mall.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            </Button>
                        </CardContent>
                    </Card>
                ))}
                
                <Dialog open={!!mallToDelete} onOpenChange={(open) => !open && setMallToDelete(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Remove Mall</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to remove the mall &quot;{mallToDelete?.name}&quot;? 
                                This action will permanently delete all associated parking slots, bookings, and payments.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setMallToDelete(null)} disabled={!!deletingId}>Cancel</Button>
                            <Button variant="destructive" onClick={handleDelete} disabled={!!deletingId}>
                                {deletingId ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                                Yes, remove
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {cities.map(([city, malls]) => {
                const totalSlots = malls.reduce((sum, m) => sum + m._count.slots, 0);
                return (
                    <button
                        key={city}
                        onClick={() => handleCityClick(city)}
                        className="w-full text-left group"
                    >
                        <Card className="hover:border-primary/60 hover:shadow-md transition-all duration-200 cursor-pointer border-slate-200 dark:border-zinc-800">
                            <CardContent className="p-4 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                                        <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                            {city}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                            {malls.length} mall{malls.length !== 1 ? "s" : ""} · {totalSlots} slots
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors shrink-0" />
                            </CardContent>
                        </Card>
                    </button>
                );
            })}
            {cities.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 dark:text-zinc-600">
                    <Building2 className="w-10 h-10 mb-3 opacity-40" />
                    <p>No infrastructure data available.</p>
                </div>
            )}
        </div>
    );
}
