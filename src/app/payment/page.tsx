"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyX, CreditCard, Landmark, SmartphoneNfc } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

import { Suspense } from "react";

function PaymentForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const bookingId = searchParams.get('bookingId');

    // UI State
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [bookingDetails, setBookingDetails] = useState<any>(null);
    const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD">("UPI");

    // Mock Form State
    const [upiId, setUpiId] = useState("");
    const [cardNumber, setCardNumber] = useState("");

    useEffect(() => {
        if (!bookingId) {
            router.push('/malls');
            return;
        }

        async function fetchBookingDetails() {
            try {
                // A quick proxy GET to see if booking exists, we reuse the list endpoint and filter
                // In a prod app we would have a specific GET /api/bookings/[id]
                const res = await fetch(`/api/bookings`);
                if (res.ok) {
                    const bookings = await res.json();
                    const current = bookings.find((b: any) => b.id === bookingId);
                    if (current) {
                        setBookingDetails(current);
                    } else {
                        toast.error("Booking not found");
                    }
                }
            } catch (err) {
                toast.error("Failed to load booking details");
            } finally {
                setLoading(false);
            }
        }
        fetchBookingDetails();
    }, [bookingId, router]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black"><div className="animate-pulse w-32 h-32 bg-slate-200 dark:bg-zinc-800 rounded-full"></div></div>;
    }

    if (!bookingDetails) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-50 dark:bg-black">
                <CopyX className="w-16 h-16 text-slate-300 dark:text-zinc-600 mb-4" />
                <h1 className="text-2xl font-bold mb-2">Invalid Session</h1>
                <p className="text-slate-500 mb-6 text-center max-w-sm">We couldn't find your booking session. It may have expired or not exist.</p>
                <Button onClick={() => router.push('/malls')}>Back to Malls</Button>
            </div>
        )
    }

    const isFree = bookingDetails.totalAmount === 0;

    const handlePayment = async () => {
        // Basic UI Validation
        if (!isFree) {
            if (paymentMethod === "UPI" && !upiId.includes("@")) {
                toast.error("Please enter a valid UPI ID");
                return;
            }
            if (paymentMethod === "CARD" && cardNumber.length < 12) {
                toast.error("Please enter a valid card number");
                return;
            }
        }

        setProcessing(true);
        try {
            const res = await fetch("/api/payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookingId,
                    method: isFree ? "FREE_TIER" : paymentMethod
                })
            });

            if (res.ok) {
                toast.success(isFree ? "Booking Confirmed!" : "Payment Successful!", {
                    description: "Your parking slot is fully secured."
                });
                // Go to user dashboard or success page
                router.push("/dashboard");
            } else {
                toast.error("Transaction Failed", {
                    description: "Your payment was declined in the mock gateway."
                });
            }
        } catch (err) {
            toast.error("Network Error", { description: "Failed to connect to payment gateway." });
        } finally {
            setProcessing(false);
        }
    };

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black py-16 px-6 flex items-center justify-center">

            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-start">

                {/* Order Summary */}
                <Card className="bg-white dark:bg-zinc-950 border-none shadow-xl border-slate-100 dark:border-zinc-800">
                    <CardHeader className="bg-slate-50 dark:bg-zinc-900 border-b border-slate-100 dark:border-zinc-800 rounded-t-xl">
                        <CardTitle className="text-xl">Booking Summary</CardTitle>
                        <CardDescription>Review your reservation details</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="flex justify-between items-center">
                            <div className="text-slate-500 text-sm">Location</div>
                            <div className="font-semibold text-right">{bookingDetails.slot?.mall?.name}</div>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="text-slate-500 text-sm">Slot Number</div>
                            <div className="font-semibold">{bookingDetails.slot?.slotNumber}</div>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="text-slate-500 text-sm">Arrival</div>
                            <div className="font-medium text-right">{new Date(bookingDetails.startTime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</div>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="text-slate-500 text-sm">Departure</div>
                            <div className="font-medium text-right">{new Date(bookingDetails.endTime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</div>
                        </div>
                        <div className="h-px bg-slate-200 dark:bg-zinc-800 w-full my-4"></div>
                        <div className="flex justify-between items-center text-lg">
                            <div className="font-bold">Total Amount</div>
                            <div className="font-extrabold text-2xl text-emerald-500">
                                {isFree ? "₹0.00" : `₹${bookingDetails.totalAmount.toFixed(2)}`}
                            </div>
                        </div>
                    </CardContent>
                </Card>


                {/* Payment Form */}
                <Card className="bg-white dark:bg-zinc-950 border-none shadow-2xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold flex items-center gap-2">
                            <Landmark className="w-6 h-6 text-primary" />
                            {isFree ? "Confirm Booking" : "Complete Payment"}
                        </CardTitle>
                        <CardDescription>
                            {isFree ? "This slot is entirely free. No payment required." : "All transactions are secure and encrypted."}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        {!isFree && (
                            <>
                                {/* Payment Method Selector */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        onClick={() => setPaymentMethod("UPI")}
                                        className={`cursor-pointer flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'UPI' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 dark:border-zinc-800 text-slate-500 hover:border-primary/50'}`}
                                    >
                                        <SmartphoneNfc className="w-6 h-6 mb-2" />
                                        <span className="font-medium">UPI</span>
                                    </div>
                                    <div
                                        onClick={() => setPaymentMethod("CARD")}
                                        className={`cursor-pointer flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'CARD' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 dark:border-zinc-800 text-slate-500 hover:border-primary/50'}`}
                                    >
                                        <CreditCard className="w-6 h-6 mb-2" />
                                        <span className="font-medium">Card</span>
                                    </div>
                                </div>

                                {/* Dynamic Form fields mock */}
                                {paymentMethod === "UPI" ? (
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Virtual Payment Address (UPI ID)</label>
                                        <Input
                                            placeholder="username@bank"
                                            value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)}
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Card Number</label>
                                            <Input
                                                placeholder="XXXX XXXX XXXX XXXX"
                                                maxLength={19}
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(e.target.value)}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">Expiry</label>
                                                <Input placeholder="MM/YY" maxLength={5} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">CVV</label>
                                                <Input type="password" placeholder="***" maxLength={3} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>

                    <CardFooter>
                        <Button
                            className="w-full h-14 text-lg font-bold"
                            size="lg"
                            onClick={handlePayment}
                            disabled={processing}
                        >
                            {processing ? "Processing..." : isFree ? "Confirm Reservation" : `Pay ₹${bookingDetails.totalAmount}`}
                        </Button>
                    </CardFooter>
                </Card>
            </div>

        </main>
    );
}

export default function PaymentPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
                <div className="animate-pulse w-32 h-32 bg-slate-200 dark:bg-zinc-800 rounded-full"></div>
            </div>
        }>
            <PaymentForm />
        </Suspense>
    );
}
