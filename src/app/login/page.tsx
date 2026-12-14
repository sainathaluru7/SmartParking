"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Logo } from "@/components/ui/logo";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {

            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                toast.error("Login Failed", { description: res.error });
            } else {
                toast.success("Welcome back!");
                
                // Fetch the newly updated session manually to check the role immediately
                const sessionRes = await fetch('/api/auth/session');
                const sessionData = await sessionRes.json();

                if (sessionData?.user?.role === "ADMIN") {
                    router.push("/admin");
                } else {
                    router.push("/dashboard");
                }
                
                router.refresh(); // Refresh session state globally across the app
            }
        } catch (error) {
            toast.error("An error occurred during login.");
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = (role: 'user' | 'admin') => {
        if (role === 'user') {
            setEmail("user@example.com");
            setPassword("user123");
        } else {
            setEmail("admin@smartparking.com");
            setPassword("admin123");
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <Card className="w-full max-w-md bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-none shadow-2xl ring-1 ring-white/50 dark:ring-white/10">
                <CardHeader className="text-center space-y-2">
                    <div className="flex justify-center mb-4">
                        <Logo className="w-16 h-16 drop-shadow-md" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Sign In</CardTitle>
                    <CardDescription>Enter your email and password to access your account</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email</label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Password</label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <Button type="submit" className="w-full font-semibold" disabled={loading}>
                            {loading ? "Signing in..." : "Sign In"}
                        </Button>
                        <div className="flex w-full items-center gap-4 text-sm text-slate-500 my-2">
                            <div className="h-px bg-slate-200 dark:bg-zinc-800 w-full" />
                            <span>OR</span>
                            <div className="h-px bg-slate-200 dark:bg-zinc-800 w-full" />
                        </div>
                        <div className="flex w-full gap-4">
                            <Button type="button" variant="outline" className="w-full" onClick={() => handleDemoLogin('user')}>
                                Demo User
                            </Button>
                            <Button type="button" variant="outline" className="w-full" onClick={() => handleDemoLogin('admin')}>
                                Demo Admin
                            </Button>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </main>
    );
}
