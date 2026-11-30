import { TrainFront, ShieldCheck, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-background">
      <header className="border-b border-white/10 bg-emerald-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2 text-white">
            <TrainFront className="h-6 w-6 text-emerald-300" />
            <span className="text-lg font-semibold tracking-tight">
              RailDesk
            </span>
            <Badge
              variant="secondary"
              className="bg-emerald-800/80 text-emerald-100"
            >
              DEMO
            </Badge>
          </div>
          <span className="text-xs text-emerald-200/80">
            Step 1 Setup Complete
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-10 max-w-2xl space-y-3 text-white">
          <Badge className="bg-emerald-700 text-emerald-50">
            Practice Showcase · Demo Data Only
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Train Ticket Booking System
          </h1>
          <p className="text-base text-emerald-100/90">
            Search trains, reserve numbered seats with server-computed fares,
            complete demo checkout, and manage trips across passenger, operator,
            and admin roles.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <Ticket className="mb-1 h-5 w-5 text-primary" />
              <CardTitle>Passenger Flow</CardTitle>
              <CardDescription>
                Search routes, pick class, pay via demo gateway, and view PNR
                e-tickets.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="pending">Next: Step 2 &amp; 4</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <TrainFront className="mb-1 h-5 w-5 text-primary" />
              <CardTitle>Operator Console</CardTitle>
              <CardDescription>
                Manage trains, publish schedules, and inspect per-trip bookings.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="outline">Planned: Step 6</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheck className="mb-1 h-5 w-5 text-primary" />
              <CardTitle>Auth &amp; Role Guards</CardTitle>
              <CardDescription>
                Better Auth (email/password + Google) wired to Express JWT.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="confirmed">Wired in Step 1</Badge>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
