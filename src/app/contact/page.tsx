"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { HelpCircle, Mail, PhoneCall, MapPin } from "lucide-react";

export default function ContactPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Mock submission
        setTimeout(() => {
            toast.success("Message sent successfully!", {
                description: "Our customer service team will contact you within 24 hours."
            });
            setName("");
            setEmail("");
            setMessage("");
            setIsSubmitting(false);
        }, 1500);
    };

    return (
        <main className="min-h-screen p-6 max-w-6xl mx-auto py-12 md:py-24">
            <div className="text-center mb-16">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent mb-6">
                    Customer Service
                </h1>
                <p className="text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto">
                    We are here to help. Reach out to us for any queries regarding your parking reservations or account issues.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Contact Info */}
                <div className="space-y-8">
                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                                    <PhoneCall className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                Phone Support
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-slate-600 dark:text-zinc-400">
                            Available Error-Free from 9 AM to 8 PM (IST) <br />
                            <a href="tel:+9118005550199" className="text-lg font-bold text-slate-900 dark:text-zinc-100 block mt-2 hover:text-emerald-600">
                                1800-555-0199
                            </a>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                    <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                Email Queries
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-slate-600 dark:text-zinc-400">
                            Drop us an email anytime and we'll reply within 24 hours. <br />
                            <a href="mailto:support@smartpark.com" className="text-lg font-bold text-slate-900 dark:text-zinc-100 block mt-2 hover:text-blue-600">
                                support@smartpark.com
                            </a>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-lg ring-1 ring-slate-100 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                    <MapPin className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                Headquarters
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-slate-600 dark:text-zinc-400">
                            SmartPark Systems Private Limited<br />
                            Block C, Tech Park, Outer Ring Road<br />
                            Bengaluru, Karnataka 560103.
                        </CardContent>
                    </Card>
                </div>

                {/* Contact Form */}
                <Card className="bg-white dark:bg-zinc-950/90 border-none shadow-2xl ring-1 ring-slate-100 dark:ring-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl">
                            <HelpCircle className="w-6 h-6 text-emerald-500" />
                            Send a Message
                        </CardTitle>
                        <CardDescription>
                            Fill out the form below to open a support ticket immediately.
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <Input
                                    placeholder="Jane Doe"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-slate-50 dark:bg-zinc-900"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email Address</label>
                                <Input
                                    type="email"
                                    placeholder="jane@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="bg-slate-50 dark:bg-zinc-900"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">How can we help?</label>
                                <Textarea
                                    placeholder="Describe your issue or query here..."
                                    required
                                    rows={5}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    className="bg-slate-50 dark:bg-zinc-900 resize-none"
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full font-semibold" disabled={isSubmitting}>
                                {isSubmitting ? "Sending..." : "Submit Ticket"}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </main>
    );
}
