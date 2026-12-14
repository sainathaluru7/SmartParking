"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, Users, ShieldCheck, Clock } from "lucide-react";

export default function AboutPage() {
    return (
        <main className="min-h-screen p-6 max-w-5xl mx-auto py-12 md:py-24">
            <div className="text-center mb-16">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent mb-6">
                    About SmartPark
                </h1>
                <p className="text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto">
                    We are revolutionizing urban mobility by making parking a seamless, stress-free experience for mall visitors across India.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                                <Info className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            Our Mission
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                        To eliminate the time wasted searching for parking spaces. By leveraging real-time data and smart reservation mechanics, we aim to reduce traffic congestion around major commercial hubs and enhance the overall shopping experience from the moment you arrive.
                    </CardContent>
                </Card>

                <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            Who We Serve
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Whether you drive a car or ride a bike, SmartPark is designed for every commuter. We partner with top-tier malls across metropolitan cities to ensure you always have a dedicated, safe, and premium spot waiting for you.
                    </CardContent>
                </Card>

                <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                                <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            Time Efficiency
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Pre-book your spot hours or days in advance. Our intelligent grid system handles overlapping reservations seamlessly, guaranteeing availability without manual administrative overhead. Your time is valuable.
                    </CardContent>
                </Card>

                <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="p-3 bg-teal-100 dark:bg-teal-900/30 rounded-xl">
                                <ShieldCheck className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                            </div>
                            Secure Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Fully integrated payment gateways ensuring your transactions are safe. We support multiple payment modes including UPI and Cards, providing an automated and transparent billing system based on your vehicle and tier.
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
