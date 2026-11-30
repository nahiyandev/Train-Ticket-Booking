"use client";

import Link from "next/link";
import { LogOut, TrainFront } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="border-b border-emerald-900/20 bg-emerald-950 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <TrainFront className="h-6 w-6 text-emerald-300" />
          <span className="text-lg font-semibold tracking-tight">RailDesk</span>
          <Badge
            variant="secondary"
            className="bg-emerald-800/80 text-emerald-100"
          >
            DEMO
          </Badge>
        </Link>

        <nav className="flex items-center gap-2">
          {loading ? (
            <span className="text-xs text-emerald-200">Checking session...</span>
          ) : user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm font-medium text-emerald-50">
                  {user.name}
                </span>
                <Badge className="bg-emerald-700 text-emerald-50 capitalize">
                  {user.role}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout()}
                className="border-emerald-700 bg-transparent text-emerald-50 hover:bg-emerald-900 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-emerald-100 hover:bg-emerald-900 hover:text-white"
                >
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="sm"
                  className="bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
