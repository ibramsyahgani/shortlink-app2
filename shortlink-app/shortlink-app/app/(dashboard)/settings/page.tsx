"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, LogOut, User, Globe, Shield } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
    } catch {
      toast.error("Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <DashboardShell title="Settings">
      <div className="max-w-2xl space-y-6">
        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4" />
              Account
            </CardTitle>
            <CardDescription>
              Your current account information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground font-medium">Name</p>
                <p className="font-semibold mt-1">Admin</p>
              </div>
              <div>
                <p className="text-muted-foreground font-medium">Email</p>
                <p className="font-semibold mt-1">admin@example.com</p>
              </div>
              <div>
                <p className="text-muted-foreground font-medium">Role</p>
                <p className="font-semibold mt-1">Administrator</p>
              </div>
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground bg-muted/50 rounded-md p-3">
              <strong>Note:</strong> This project uses temporary dummy authentication.
              To replace it, update <code className="font-mono bg-muted rounded px-1">lib/auth.ts</code> with
              your preferred provider (Auth.js, Clerk, JWT, etc.).
            </p>
          </CardContent>
        </Card>

        {/* Application */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Application
            </CardTitle>
            <CardDescription>
              Application configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground font-medium">Base URL</p>
              <p className="font-semibold font-mono mt-1">
                {process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground font-medium">Database</p>
              <p className="font-semibold mt-1">Cloudflare D1 (SQLite)</p>
            </div>
            <div>
              <p className="text-muted-foreground font-medium">ORM</p>
              <p className="font-semibold mt-1">Drizzle ORM</p>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="text-sm space-y-2 text-muted-foreground">
              {[
                "HttpOnly session cookies",
                "JWT-signed tokens (HS256, 7-day expiry)",
                "Middleware-protected dashboard routes",
                "Zod input validation on all API routes",
                "In-memory rate limiting on login endpoint",
                "Secure + SameSite cookie flags in production",
                "Security headers (X-Frame-Options, HSTS, etc.)",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="text-base text-destructive flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={loggingOut}
              className="gap-2"
            >
              {loggingOut && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
