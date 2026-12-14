"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function AddMallDialog() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get("name"),
            city: formData.get("city"),
            location_lat: formData.get("location_lat"),
            location_lng: formData.get("location_lng"),
            freeSlots: formData.get("freeSlots"),
            paidSlots: formData.get("paidSlots"),
            hybridSlots: formData.get("hybridSlots")
        };

        try {
            const res = await fetch("/api/malls", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to create mall");
            }

            toast.success("Mall created successfully!");
            setOpen(false);
            router.refresh();
        } catch (error: any) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" /> Add Mall
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-primary" />
                        Create New Mall
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Mall Name</Label>
                        <Input id="name" name="name" required placeholder="e.g. Orion Mall" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" name="city" required placeholder="e.g. Bangalore" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="location_lat">Latitude</Label>
                            <Input id="location_lat" name="location_lat" required type="number" step="any" placeholder="12.9716" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location_lng">Longitude</Label>
                            <Input id="location_lng" name="location_lng" required type="number" step="any" placeholder="77.5946" />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="freeSlots">Free Slots</Label>
                            <Input id="freeSlots" name="freeSlots" required type="number" min="0" defaultValue="10" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="paidSlots">Paid Slots</Label>
                            <Input id="paidSlots" name="paidSlots" required type="number" min="0" defaultValue="5" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hybridSlots">Hybrid Slots</Label>
                            <Input id="hybridSlots" name="hybridSlots" required type="number" min="0" defaultValue="5" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Slots will be automatically distributed 60% Cars / 40% Bikes within each tier.</p>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Create Mall"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
