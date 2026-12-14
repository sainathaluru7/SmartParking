"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { format, addHours, startOfHour } from "date-fns";
import { Car, Clock, CalendarIcon, Info, Bike } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Slot {
    id: string;
    slotNumber: string;
    type: "FREE" | "PAID" | "HYBRID";
    vehicleType: "CAR" | "BIKE";
    pricePerHour: number;
    isAvailable: boolean;
}

export function SlotGrid({ mallId }: { mallId: string }) {
    // Time Selection State
    const [date, setDate] = useState<Date>(new Date());
    const [startTime, setStartTime] = useState<string>(format(addHours(startOfHour(new Date()), 1), "HH:mm"));
    const [duration, setDuration] = useState<string>("2");
    const [vehicleFilter, setVehicleFilter] = useState<"CAR" | "BIKE">("CAR");

    const router = useRouter();
    const { data: session } = useSession();

    // Data State
    const [slots, setSlots] = useState<Slot[]>([]);
    const [loading, setLoading] = useState(false);
    const [showHybridPopup, setShowHybridPopup] = useState(false);

    // Selection State
    const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

    // Time Options (00:00 to 23:00)
    const timeOptions = Array.from({ length: 24 }).map((_, i) => {
        return `${i.toString().padStart(2, '0')}:00`;
    });

    // Fetch Availability
    useEffect(() => {
        async function checkAvailability() {
            if (!date || !startTime || !duration) return;

            setLoading(true);
            try {
                // Construct ISO strings for exact times
                const [hours, minutes] = startTime.split(':').map(Number);

                const startDateTime = new Date(date);
                startDateTime.setHours(hours, minutes, 0, 0);

                const endDateTime = new Date(startDateTime);
                endDateTime.setHours(startDateTime.getHours() + parseInt(duration));

                if (startDateTime < new Date()) {
                    console.log("Cannot book in the past");
                    setSlots([]);
                    setLoading(false);
                    return;
                }

                const res = await fetch(
                    `/api/slots?mallId=${mallId}&startTime=${startDateTime.toISOString()}&endTime=${endDateTime.toISOString()}`,
                    { cache: "no-store" }
                );

                if (res.ok) {
                    const data = await res.json();
                    setSlots(data);

                    // Deselect if currently selected slot became unavailable
                    if (selectedSlot && !data.find((s: Slot) => s.id === selectedSlot.id && s.isAvailable)) {
                        setSelectedSlot(null);
                    }
                }
            } catch (error) {
                console.error("Failed to check availability:", error);
            } finally {
                setLoading(false);
            }
        }

        checkAvailability();

        // Poll every 30 seconds to keep availability fresh for all users
        const pollInterval = setInterval(checkAvailability, 30000);
        return () => clearInterval(pollInterval);
    }, [mallId, date, startTime, duration]);

    // Pricing Calculation Preview
    const calculatePricePreview = (slot: Slot) => {
        const hours = parseInt(duration);
        if (slot.type === "FREE") return "Free";
        if (slot.type === "PAID") return `₹${slot.pricePerHour * hours}`;
        if (slot.type === "HYBRID") {
            // E.g. First 2 hours free
            const freeHours = 2;
            const paidHours = Math.max(0, hours - freeHours);
            return paidHours === 0 ? "Free" : `₹${paidHours * 20}`;
        }
        return "N/A";
    };

    const currentStartDateTime = () => {
        const [hours, minutes] = startTime.split(':').map(Number);
        const startDateTime = new Date(date);
        startDateTime.setHours(hours, minutes, 0, 0);
        return startDateTime;
    }

    const handleReserveClick = () => {
        if (!selectedSlot) return;
        if (selectedSlot.type === "HYBRID") {
            setShowHybridPopup(true);
        } else {
            handleBooking();
        }
    };

    const handleBooking = async () => {
        if (!selectedSlot) return;

        setLoading(true);
        try {
            const start = currentStartDateTime();
            const end = new Date(start);
            end.setHours(start.getHours() + parseInt(duration));

            const res = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    slotId: selectedSlot.id,
                    startTime: start.toISOString(),
                    endTime: end.toISOString()
                })
            });

            if (res.ok) {
                const booking = await res.json();
                toast.success("Slot Reserved!", {
                    description: `Your slot ${selectedSlot.slotNumber} has been temporarily held.`
                });
                // Redirect to payment flow
                router.refresh();
                router.push(`/payment?bookingId=${booking.id}`);
            } else {
                if (res.status === 401) {
                    toast.error("Authentication Required", {
                        description: "Please log in to reserve a parking slot."
                    });
                    router.push("/login");
                    return;
                }

                const errorData = await res.json();
                toast.error("Booking Failed", {
                    description: errorData.error || "Please try again."
                });
            }
        } catch (err) {
            toast.error("Error", { description: "Something went wrong." });
        } finally {
            setLoading(false);
        }
    };

    const getSlotColor = (slot: Slot) => {
        if (!slot.isAvailable) return "bg-red-100 text-red-400 border-red-200 dark:bg-red-950/40 dark:text-red-600 dark:border-red-900 cursor-not-allowed opacity-60";
        if (selectedSlot?.id === slot.id) return "bg-primary text-primary-foreground border-primary shadow-md transform scale-105 transition-all";

        return "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-primary hover:text-primary transition-all cursor-pointer";
    };

    const getTypeBadgeColor = (type: string) => {
        switch (type) {
            case 'FREE': return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400";
            case 'PAID': return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400";
            case 'HYBRID': return "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400";
            default: return "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300";
        }
    }

    const filteredSlots = slots.filter(s => s.vehicleType === vehicleFilter);

    return (
        <div className="flex flex-col gap-8">
            {/* Time Controls */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 md:p-6 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-sm">

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-zinc-400">Vehicle Type</label>
                    <div className="flex bg-slate-100 dark:bg-zinc-900 p-1 rounded-lg border border-slate-200 dark:border-zinc-800">
                        <button
                            onClick={() => { setVehicleFilter("CAR"); setSelectedSlot(null); }}
                            className={cn("flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all", vehicleFilter === "CAR" ? "bg-white dark:bg-zinc-800 shadow-sm text-primary" : "text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200")}
                        >
                            <Car className="w-4 h-4" /> Car
                        </button>
                        <button
                            onClick={() => { setVehicleFilter("BIKE"); setSelectedSlot(null); }}
                            className={cn("flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all", vehicleFilter === "BIKE" ? "bg-white dark:bg-zinc-800 shadow-sm text-primary" : "text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200")}
                        >
                            <Bike className="w-4 h-4" /> Bike
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-zinc-400">Date</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full justify-start text-left font-normal bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800",
                                    !date && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(d) => d && setDate(d)}
                                disabled={(date) => {
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);
                                    const maxDate = new Date(today);
                                    maxDate.setDate(today.getDate() + 6);
                                    return date < today || date > maxDate;
                                }}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-zinc-400">Entry Time</label>
                    <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger className="bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800">
                            <Clock className="w-4 h-4 mr-2 text-slate-500" />
                            <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                            {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>{time}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-zinc-400">Duration</label>
                    <Select value={duration} onValueChange={setDuration}>
                        <SelectTrigger className="bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800">
                            <SelectValue placeholder="Duration" />
                        </SelectTrigger>
                        <SelectContent>
                            {[1, 2, 3, 4, 5, 6, 8, 12, 24].map((hrs) => (
                                <SelectItem key={hrs.toString()} value={hrs.toString()}>
                                    {hrs} hour{hrs > 1 ? 's' : ''}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Grid Display */}
            <div className="border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-900/50 p-6 md:p-8">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                        {vehicleFilter === 'CAR' ? <Car className="w-5 h-5" /> : <Bike className="w-5 h-5" />}
                        {vehicleFilter === 'CAR' ? 'Car Parking Slots' : 'Bike Parking Slots'}
                    </h2>

                    <div className="flex flex-wrap gap-4 text-sm font-medium">
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Free</div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Paid</div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-purple-500"></div> Hybrid</div>
                        <div className="flex items-center gap-1.5 ml-2"><div className="w-3 h-3 rounded-full bg-red-400 opacity-60"></div> Occupied</div>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 animate-pulse">
                        {Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-24 bg-slate-200 dark:bg-zinc-800 rounded-xl" />)}
                    </div>
                ) : filteredSlots.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-zinc-500 text-center">
                        <Info className="w-12 h-12 mb-3 opacity-50" />
                        <p className="text-lg">No {vehicleFilter.toLowerCase()} slots available for the selected time.</p>
                        <p className="text-sm">Try adjusting your entry time or duration.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {filteredSlots.map(slot => (
                            <div
                                key={slot.id}
                                onClick={() => slot.isAvailable && setSelectedSlot(slot)}
                                className={cn(
                                    "relative flex flex-col items-center justify-center p-4 h-28 rounded-xl border-2 transition-all",
                                    getSlotColor(slot)
                                )}
                            >
                                <span className="text-2xl font-bold mb-1">{slot.slotNumber}</span>
                                <span className={cn(
                                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                    getTypeBadgeColor(slot.type)
                                )}>
                                    {slot.type}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Booking Bar (Sticky or Bottom) */}
            {selectedSlot && session?.user?.role !== "ADMIN" && (
                <div className="sticky bottom-6 rounded-2xl shadow-2xl bg-slate-900 border border-slate-700 p-4 md:p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4 z-50">
                    <div className="flex items-center gap-6">
                        <div>
                            <p className="text-sm text-slate-400 font-medium pb-1">Selected Slot</p>
                            <p className="text-2xl font-bold">{selectedSlot.slotNumber}</p>
                        </div>
                        <div className="h-10 w-px bg-slate-700 hidden md:block"></div>
                        <div>
                            <p className="text-sm text-slate-400 font-medium pb-1">Estimated Price</p>
                            <p className="text-2xl font-bold text-emerald-400">{calculatePricePreview(selectedSlot)}</p>
                        </div>
                    </div>

                    <Button
                        size="lg"
                        className="w-full md:w-auto font-bold text-lg px-8"
                        onClick={handleReserveClick}
                        disabled={loading}
                    >
                        {loading ? "Reserving..." : "Reserve Slot"}
                    </Button>
                </div>
            )}

            {/* Hybrid Pricing Dialog */}
            <Dialog open={showHybridPopup} onOpenChange={setShowHybridPopup}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hybrid Slot Pricing</DialogTitle>
                        <DialogDescription>
                            Hybrid parking slots are free for the first 2 hours. After that, you will be charged ₹20 per hour.
                            Do you wish to proceed?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowHybridPopup(false)}>
                            Cancel
                        </Button>
                        <Button onClick={() => {
                            setShowHybridPopup(false);
                            handleBooking();
                        }}>
                            Confirm Booking
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}
