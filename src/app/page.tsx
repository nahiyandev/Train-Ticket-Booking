"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, testProtectedRoute } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  const { user, token, loading, authError } = useAuth();
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeResult, setProbeResult] = useState<{
    status: number;
    body: string;
  } | null>(null);

  async function runProtectedCheck(sendJwt: boolean) {
    setProbeLoading(true);
    setProbeResult(null);
    try {
      const data = await testProtectedRoute(sendJwt ? token : null);
      setProbeResult({
        status: 200,
        body: JSON.stringify(data, null, 2),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setProbeResult({
          status: err.status,
          body: err.message,
        });
      } else {
        setProbeResult({
          status: 500,
          body: err instanceof Error ? err.message : "Request failed.",
        });
      }
    } finally {
      setProbeLoading(false);
    }
  }

  return (
    <main className="flex-1 bg-gradient-to-b from-emerald-950 via-emerald-900 to-background">
      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-10 max-w-2xl space-y-3 text-white">
          <Badge className="bg-emerald-700 text-emerald-50">
            Step 1 · Monorepo &amp; Auth Wiring (DEMO)
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Train Ticket Booking System
          </h1>
          <p className="text-base text-emerald-100/90">
            Next.js 16 frontend wired with Better Auth (email/password &amp;
            Google) and an Express.js + TypeScript modular backend verified via
            JWT.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <ShieldCheck className="mb-1 h-5 w-5 text-primary" />
              <CardTitle>Authentication Status</CardTitle>
              <CardDescription>
                Better Auth session automatically exchanges for an Express API
                JWT.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {authError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {authError}
                </div>
              )}

              {loading ? (
                <p className="text-sm text-muted-foreground">
                  Checking active session...
                </p>
              ) : user ? (
                <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-950">
                      {user.name}
                    </span>
                    <Badge variant="confirmed" className="capitalize">
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-emerald-900">{user.email}</p>
                  <p className="text-xs text-emerald-700">
                    JWT issued: {token ? "Yes (active)" : "No"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    You are currently signed out. Create an account or sign in
                    to test JWT issuance.
                  </p>
                  <div className="flex gap-2">
                    <Link href="/login">
                      <Button size="sm">Sign in</Button>
                    </Link>
                    <Link href="/register">
                      <Button size="sm" variant="outline">
                        Sign up
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <KeyRound className="mb-1 h-5 w-5 text-primary" />
              <CardTitle>Protected Route Check</CardTitle>
              <CardDescription>
                Verify{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-xs">
                  GET /api/auth/protected
                </code>{" "}
                returns 401 without JWT and 200 with JWT.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={probeLoading}
                  onClick={() => void runProtectedCheck(false)}
                >
                  Call without JWT
                </Button>
                <Button
                  size="sm"
                  disabled={probeLoading || !token}
                  onClick={() => void runProtectedCheck(true)}
                >
                  Call with JWT
                </Button>
              </div>

              {probeResult && (
                <div
                  className={`rounded-lg border p-3 text-xs ${
                    probeResult.status === 200
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-semibold">
                    {probeResult.status === 200 ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                    )}
                    HTTP {probeResult.status}
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono">
                    {probeResult.body}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
