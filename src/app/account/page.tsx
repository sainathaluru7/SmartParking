"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { User, Settings, Clock, CreditCard, Save, Calendar, MapPin, Car, Info, ShieldCheck } from "lucide-react";

export default function AccountPage() {
    const { data: session, status, update } = useSession();
    const router = useRouter();

    const [userProfile, setUserProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Form states
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            fetchUserProfile();
        }
    }, [status, router]);

    const fetchUserProfile = async () => {
        try {
            const res = await fetch("/api/user/profile");
            if (res.ok) {
                const data = await res.json();
                setUserProfile(data);
                setName(data.name || "");
                setEmail(data.email || "");
                setPhoneNumber(data.phoneNumber || "");
            } else {
                toast.error("Failed to load profile details.");
            }
        } catch (error) {
            toast.error("An error occurred fetching profile.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, phoneNumber, password }),
            });

            if (res.ok) {
                toast.success("Settings updated successfully!");
                setPassword(""); // Clear password field for safety
                fetchUserProfile(); // Refresh data

                // If they changed their email, notify them that they may need to re-login next session
                if (email !== userProfile.email) {
                    await update({ email }); // Update next-auth session payload manually
                    toast.info("Email updated. Please note this for your next login.");
                }
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update settings.");
            }
        } catch (error) {
            toast.error("An unexpected error occurred.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCheckout = async (bookingId: string) => {
        try {
            const res = await fetch(`/api/bookings/${bookingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "checkout" })
            });

            if (res.ok) {
                toast.success("Successfully checked out!");
                fetchUserProfile(); // Refresh data
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to checkout.");
            }
        } catch (error) {
            toast.error("Network error during checkout.");
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen p-6 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </main>
        );
    }

    if (!userProfile) return null;

    return (
        <main className="min-h-screen p-6 max-w-6xl mx-auto py-12">

            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <User className="w-8 h-8 text-primary" />
                    </div>
                    My Account
                </h1>
                <p className="text-slate-500 dark:text-zinc-400 mt-2">Manage your personal information, security settings, and view transaction history.</p>
            </div>

            <Tabs defaultValue="profile" className="space-y-8">
                <TabsList className="bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-slate-200 dark:border-zinc-800 p-1 rounded-xl shadow-sm">
                    <TabsTrigger value="profile" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                        <Info className="w-4 h-4 mr-2" />
                        Details
                    </TabsTrigger>
                    <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                        <Clock className="w-4 h-4 mr-2" />
                        History
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-6">
                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="text-xl">Profile Information</CardTitle>
                            <CardDescription>Your current details stored in the SmartPark system.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-slate-500">Full Name</p>
                                <p className="text-lg font-semibold text-slate-900 dark:text-zinc-100">{userProfile.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-slate-500">Email Address (Username)</p>
                                <p className="text-lg font-semibold text-slate-900 dark:text-zinc-100">{userProfile.email}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-slate-500">Phone Number</p>
                                <p className="text-lg font-semibold text-slate-900 dark:text-zinc-100">{userProfile.phoneNumber || "Not provided"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-slate-500">Account Type</p>
                                <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 capitalize">{userProfile.role.toLowerCase()}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-slate-500">Member Since</p>
                                <p className="text-lg font-semibold text-slate-900 dark:text-zinc-100">{new Date(userProfile.createdAt).toLocaleDateString()}</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="history" className="space-y-6">
                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-emerald-600" />
                                Booking & Payment History
                            </CardTitle>
                            <CardDescription>A comprehensive log of all your parking reservations and associated transactions.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {userProfile.bookings?.length === 0 ? (
                                <div className="text-center py-12 text-slate-500">
                                    <Car className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p>You have no parking history yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {userProfile.bookings?.map((booking: any) => (
                                        <div key={booking.id} className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-emerald-500" />
                                                    <span className="font-bold text-slate-900 dark:text-zinc-100">{booking.slot.mall.name}, {booking.slot.mall.city}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${booking.status === "ACTIVE" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                                                        booking.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                                                            "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                        }`}>
                                                        {booking.status}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-zinc-400">
                                                    <span className="flex items-center gap-1"><Car className="w-3.5 h-3.5" /> Slot: {booking.slot.slotNumber} ({booking.slot.vehicleType})</span>
                                                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(booking.startTime).toLocaleString()} - {new Date(booking.endTime).toLocaleTimeString()}</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col md:items-end gap-1 border-t md:border-t-0 border-slate-100 dark:border-zinc-800 pt-3 md:pt-0">
                                                <div className="text-lg font-extrabold text-slate-900 dark:text-zinc-100 flex items-center gap-1">
                                                    <CreditCard className="w-4 h-4 text-emerald-500" />
                                                    ₹{booking.totalAmount.toFixed(2)}
                                                </div>
                                                {booking.payments.length > 0 ? (
                                                    <span className="text-xs text-slate-500">Paid via {booking.payments[0].method} (Status: {booking.payments[0].status})</span>
                                                ) : (
                                                    <span className="text-xs text-slate-500">No payment records</span>
                                                )}
                                                {booking.status === "ACTIVE" && (
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm" 
                                                        onClick={() => handleCheckout(booking.id)} 
                                                        className="mt-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200 dark:border-blue-900/50 dark:hover:bg-blue-900/30"
                                                    >
                                                        Checkout Now
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings">
                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                                Account Settings
                            </CardTitle>
                            <CardDescription>Update your personal information or change your password.</CardDescription>
                        </CardHeader>
                        <form onSubmit={handleUpdateSettings}>
                            <CardContent className="space-y-4 max-w-2xl">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Full Name</label>
                                    <Input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="bg-white dark:bg-zinc-900"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Email Address (Username)</label>
                                    <Input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="bg-white dark:bg-zinc-900"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Phone Number</label>
                                    <Input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        className="bg-white dark:bg-zinc-900"
                                    />
                                </div>
                                <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2">
                                    <label className="text-sm font-medium text-slate-900 dark:text-zinc-100">Change Password</label>
                                    <p className="text-xs text-slate-500 pb-2">Leave password blank if you do not wish to change it.</p>
                                    <Input
                                        type="password"
                                        placeholder="Enter new strong password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="bg-white dark:bg-zinc-900"
                                    />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" className="font-semibold shadow-sm" disabled={isSaving}>
                                    <Save className="w-4 h-4 mr-2" />
                                    {isSaving ? "Saving details..." : "Save Settings"}
                                </Button>
                            </CardFooter>
                        </form>
                    </Card>
                </TabsContent>
            </Tabs>
        </main>
    );
}
