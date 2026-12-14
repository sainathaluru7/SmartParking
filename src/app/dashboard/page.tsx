"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, Calendar, MapPin, Loader2, Clock, Car, XCircle } from "lucide-react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Booking {
    id: string;
    startTime: string;
    endTime: string;
    status: string;
    totalAmount: number;
    slot: {
        slotNumber: string;
        type: string;
        mall: {
            name: string;
            city: string;
        }
    }
}

const BookingCard = ({ booking, isActive, onCancel, onCheckout }: { booking: Booking, isActive: boolean, onCancel?: (b: Booking) => void, onCheckout?: (b: Booking) => void }) => (
    <Card className={`overflow-hidden border-none shadow-md ${isActive ? 'ring-2 ring-primary bg-white dark:bg-zinc-900' : 'bg-slate-50 dark:bg-zinc-950/50 opacity-75'}`}>
        <div className={`h-2 w-full ${isActive ? 'bg-primary' : 'bg-slate-300 dark:bg-zinc-800'}`}></div>
        <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        {booking.slot.mall.name}
                    </h3>
                    <p className="text-sm text-slate-500">{booking.slot.mall.city}</p>
                </div>
                <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {isActive ? "Active" : "Completed"}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm bg-slate-100 dark:bg-zinc-900/50 p-4 rounded-xl">
                <div>
                    <span className="text-slate-500 font-medium block mb-1">Entry</span>
                    <span className="font-semibold flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(booking.startTime).toLocaleDateString()}</span>
                    <span className="text-xs text-slate-500 ml-5">{new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div>
                    <span className="text-slate-500 font-medium block mb-1">Exit</span>
                    <span className="font-semibold flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {new Date(booking.endTime).toLocaleDateString()}</span>
                    <span className="text-xs text-slate-500 ml-5">{new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-slate-400" />
                    <span className="font-bold text-lg">Slot {booking.slot.slotNumber}</span>
                    <span className="text-xs text-slate-500 bg-slate-200 dark:bg-zinc-800 px-2 py-0.5 rounded uppercase">{booking.slot.type}</span>
                </div>
                <div className="flex items-center gap-4">
                    {isActive && onCancel && (
                        new Date(booking.startTime) >= new Date(Date.now() + 60 * 60 * 1000) ? (
                            <Button variant="ghost" size="sm" onClick={() => onCancel(booking)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                                <XCircle className="w-4 h-4 mr-1.5" /> Cancel
                            </Button>
                        ) : (
                            onCheckout && (
                                <Button variant="outline" size="sm" onClick={() => onCheckout(booking)} className="text-blue-500 hover:text-blue-600 border-blue-200 hover:bg-blue-50 dark:border-blue-900/50 dark:hover:bg-blue-950/30">
                                    <LogOut className="w-4 h-4 mr-1.5" /> Checkout Now
                                </Button>
                            )
                        )
                    )}
                    <div className="font-bold text-lg">
                        ₹{booking.totalAmount.toFixed(2)}
                    </div>
                </div>
            </div>
        </CardContent>
    </Card>
);

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
    const [bookingToCheckout, setBookingToCheckout] = useState<Booking | null>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (status === "authenticated") {
            fetchBookings();
        }
    }, [status]);

    const fetchBookings = async () => {
        try {
            const res = await fetch("/api/bookings");
            if (res.ok) {
                const data = await res.json();
                setBookings(data);
            }
        } catch (error) {
            console.error("Failed to fetch bookings", error);
        } finally {
            setLoading(false);
        }
    };

    const executeCancel = async () => {
        if (!bookingToCancel) return;
        try {
            const res = await fetch(`/api/bookings/${bookingToCancel.id}`, { method: "DELETE" });
            if (res.ok) {
                const data = await res.json();
                if (data.fee > 0) {
                    toast.success("Booking cancelled.", { description: `5% fee (₹${data.fee.toFixed(2)}) deducted. Refund: ₹${data.refund.toFixed(2)}.`});
                } else {
                    toast.success("Booking cancelled successfully.");
                }
                setBookingToCancel(null);
                fetchBookings();
            } else {
                const errorData = await res.json();
                toast.error("Failed to cancel", { description: errorData.error || "Please try again." });
            }
        } catch (error) {
            toast.error("Network error.");
        }
    };

    const executeCheckout = async () => {
        if (!bookingToCheckout) return;
        try {
            const res = await fetch(`/api/bookings/${bookingToCheckout.id}`, { 
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "checkout" })
            });

            if (res.ok) {
                toast.success("Checked out successfully.");
                setBookingToCheckout(null);
                fetchBookings();
            } else {
                const errorData = await res.json();
                toast.error("Failed to checkout", { description: errorData.error || "Please try again." });
            }
        } catch (error) {
            toast.error("Network error.");
        }
    };

    if (status === "loading" || loading) {
        return <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    if (!session?.user) return null;

    const activeBookings = bookings.filter(b => b.status === "ACTIVE" && new Date(b.endTime) > new Date());
    const pastBookings = bookings.filter(b => b.status !== "ACTIVE" || new Date(b.endTime) <= new Date());

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black py-16 px-6">
            <div className="max-w-5xl mx-auto space-y-12">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-br from-emerald-500/10 via-white to-teal-500/5 dark:from-emerald-900/20 dark:via-zinc-950 dark:to-teal-900/10 p-6 sm:p-8 rounded-3xl shadow-sm border border-emerald-100 dark:border-emerald-900/30 backdrop-blur-sm">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">Welcome back, <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">{session.user.name}</span></h1>
                        <p className="text-slate-500 dark:text-zinc-400 mt-2 flex items-center gap-2">
                            <span>{session.user.email}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-zinc-700"></span>
                            <span className="uppercase text-[10px] font-bold tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-full">{session.user.role}</span>
                        </p>
                    </div>
                    <div className="flex gap-4">
                        {session.user.role !== "ADMIN" && (
                            <Button variant="outline" className="border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20" onClick={() => router.push('/malls')}>Book New Slot</Button>
                        )}
                        <Button variant="destructive" className="shadow-sm" onClick={async () => {
                            await signOut({ redirect: false });
                            router.push('/login');
                            router.refresh();
                        }}>
                            <LogOut className="w-4 h-4 mr-2" /> Logout
                        </Button>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Card className="bg-white dark:bg-zinc-900 border-none shadow-sm">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl">
                                <Calendar className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Total Bookings</p>
                                <h3 className="text-2xl font-bold">{bookings.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-white dark:bg-zinc-900 border-none shadow-sm">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl">
                                <Car className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Active Reservations</p>
                                <h3 className="text-2xl font-bold">{activeBookings.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-white dark:bg-zinc-900 border-none shadow-sm">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-2xl">
                                <span className="text-lg font-extrabold text-purple-600 dark:text-purple-400">₹</span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Total Spent</p>
                                <h3 className="text-2xl font-bold">
                                    ₹{bookings.reduce((sum, b) => {
                                        if (b.status === "CANCELLED") {
                                            return sum + ((b.slot.type === "PAID" || b.slot.type === "HYBRID") ? b.totalAmount * 0.05 : 0);
                                        }
                                        return sum + b.totalAmount;
                                    }, 0).toFixed(2)}
                                </h3>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Content */}
                <div className="space-y-8">

                    <section>
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            Active Bookings
                            <span className="bg-primary text-primary-foreground text-sm py-0.5 px-2.5 rounded-full">{activeBookings.length}</span>
                        </h2>
                        {activeBookings.length === 0 ? (
                            <Card className="bg-transparent border-dashed shadow-none">
                                <CardContent className="flex flex-col items-center justify-center py-12 text-slate-500">
                                    <Car className="w-12 h-12 mb-4 opacity-50" />
                                    <p>No active reservations</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-6">
                                {activeBookings.map(b => <BookingCard key={b.id} booking={b} isActive={true} onCancel={setBookingToCancel} onCheckout={setBookingToCheckout} />)}
                            </div>
                        )}
                    </section>

                    <section className="pt-8 border-t border-slate-200 dark:border-zinc-800">
                        <h2 className="text-2xl font-bold mb-6 text-slate-700 dark:text-zinc-300">Past Bookings</h2>
                        {pastBookings.length === 0 ? (
                            <p className="text-slate-500">No past bookings found.</p>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-6">
                                {pastBookings.map(b => <BookingCard key={b.id} booking={b} isActive={false} />)}
                            </div>
                        )}
                    </section>

                </div>
            </div>

            {/* Cancellation Dialog */}
            <Dialog open={!!bookingToCancel} onOpenChange={(open) => !open && setBookingToCancel(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Booking?</DialogTitle>
                        <DialogDescription asChild>
                            <div>
                                Are you sure you want to cancel this booking?
                                {bookingToCancel && (bookingToCancel.slot.type === "PAID" || bookingToCancel.slot.type === "HYBRID") && (
                                    <span className="block mt-2 font-semibold text-red-500">
                                        Note: As per our cancellation policy for paid slots, a 5% cancellation fee (₹{(bookingToCancel.totalAmount * 0.05).toFixed(2)}) will be deducted. You will be refunded ₹{(bookingToCancel.totalAmount * 0.95).toFixed(2)}.
                                    </span>
                                )}
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBookingToCancel(null)}>Keep Booking</Button>
                        <Button variant="destructive" onClick={executeCancel}>Yes, Cancel</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Checkout Dialog */}
            <Dialog open={!!bookingToCheckout} onOpenChange={(open) => !open && setBookingToCheckout(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Checkout from Slot?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to checkout right now? This will permanently end your booking session and free the parking slot. The initial amount paid is non-refundable.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBookingToCheckout(null)}>Cancel</Button>
                        <Button variant="default" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={executeCheckout}>Yes, Checkout Now</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    );
}
