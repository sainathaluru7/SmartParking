import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, IndianRupee, Car, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CityInfrastructure } from "./city-infrastructure";
import { AddMallDialog } from "./components/add-mall-dialog";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Admin Dashboard | Smart Parking",
};

export default async function AdminDashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== "ADMIN") {
        redirect("/dashboard"); // Redirect non-admins to their user dashboard
    }

    // --- Analytics Fetching ---

    // 1. Total Malls
    const totalMalls = await prisma.mall.count();

    // 2. Total Slots
    const totalSlots = await prisma.parkingSlot.count();

    // 3. active vs total bookings
    const now = new Date();
    const activeBookings = await prisma.booking.count({
        where: {
            status: "ACTIVE",
            startTime: {
                lte: now
            },
            endTime: {
                gt: now
            }
        }
    });

    const totalBookingsCount = await prisma.booking.count();

    // 4. Revenue calculation (only successful payments)
    const successfulPayments = await prisma.payment.findMany({
        where: { status: "SUCCESS" },
        select: { amount: true }
    });

    const totalRevenue = successfulPayments.reduce((acc, curr) => acc + curr.amount, 0);

    // 5. Recent Bookings for table
    const recentBookings = await prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
            user: { select: { name: true, email: true } },
            slot: { include: { mall: true } }
        }
    });

    // 6. Malls List for management overview
    const mallsOverview = await prisma.mall.findMany({
        include: {
            _count: {
                select: { slots: true }
            }
        }
    });

    const mallsByCity = mallsOverview.reduce((acc, mall) => {
        if (!acc[mall.city]) acc[mall.city] = [];
        acc[mall.city].push(mall);
        return acc;
    }, {} as Record<string, typeof mallsOverview>);

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-6">
            <div className="max-w-7xl mx-auto space-y-8">

                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Admin Overview</h1>
                        <p className="text-slate-500 mt-1">Manage infrastructure and monitor revenue.</p>
                    </div>
                    <Link href="/">
                        <Button variant="outline">View Live Site</Button>
                    </Link>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">Total Revenue</CardTitle>
                            <IndianRupee className="w-4 h-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">Live Occupancy</CardTitle>
                            <Car className="w-4 h-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{activeBookings} <span className="text-sm font-normal text-slate-400">/ {totalSlots}</span></div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">Total Malls</CardTitle>
                            <Building2 className="w-4 h-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalMalls}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">Total Bookings</CardTitle>
                            <Users className="w-4 h-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalBookingsCount}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">

                    {/* Cities List */}
                    <div className="lg:col-span-1 space-y-4">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Building2 className="w-5 h-5" /> Infrastructure
                            </h2>
                            <AddMallDialog />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-zinc-400 -mt-2 mb-4">
                            Click a city to view its malls
                        </p>
                        <CityInfrastructure mallsByCity={mallsByCity} />
                    </div>

                    {/* Recent Bookings */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                            <Car className="w-5 h-5" /> Recent Activity
                        </h2>
                        <Card className="overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">
                                        <tr>
                                            <th className="px-6 py-4">User</th>
                                            <th className="px-6 py-4">Location & Slot</th>
                                            <th className="px-6 py-4">Time</th>
                                            <th className="px-6 py-4 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentBookings.map((booking) => (
                                            <tr key={booking.id} className="bg-white dark:bg-zinc-950 border-b border-slate-100 dark:border-zinc-800/50 hover:bg-slate-50 dark:hover:bg-zinc-900/50">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-slate-900 dark:text-white">{booking.user.name}</div>
                                                    <div className="text-xs text-slate-500">{booking.user.email}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-medium">{booking.slot.mall.name}</div>
                                                    <div className="text-xs text-slate-500">Slot {booking.slot.slotNumber} • {booking.slot.type}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-xs whitespace-nowrap">
                                                        {new Date(booking.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                                    ₹{booking.totalAmount.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {recentBookings.length === 0 && (
                                    <div className="p-8 text-center text-slate-500">
                                        No recent bookings found.
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>

                </div>
            </div>
        </main>
    )
}
