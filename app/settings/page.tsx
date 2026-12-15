"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { setDarkMode } from "@/lib/redux/slices/theme.slice";
import { RootState } from "@/lib/redux/store";
import { useClerk, useUser } from "@clerk/nextjs";
import { LogOut, Settings as SettingsIcon, UserRound } from "lucide-react";
import React from "react";
import { useDispatch, useSelector } from "react-redux";

export default function SettingsPage() {
  const dispatch = useDispatch();
  const isDarkMode = useSelector((state: RootState) => state.theme.isDarkMode);
  const { openUserProfile, signOut } = useClerk();
  const { user, isLoaded } = useUser();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6">
      <div>
        <span className="kicker">Settings</span>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground">
          Appearance and account.
        </h1>
        <p className="text-muted-foreground mt-2">
          Only controls that work today are shown here.
        </p>
      </div>

      <section className="bg-card border border-border rounded-lg p-5 md:p-6 shadow-[var(--shadow-mode)]">
        <h2 className="text-xl font-bold text-foreground mb-4">Appearance</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-foreground">Dark mode</p>
            <p className="text-sm text-muted-foreground">
              Same setting as the footer switch. Applies across the whole app.
            </p>
          </div>
          <Switch
            id="settings-dark-mode"
            checked={isDarkMode}
            onCheckedChange={(checked) => dispatch(setDarkMode(checked))}
            aria-label="Toggle dark mode"
            className="cursor-pointer"
          />
        </div>
      </section>

      <section className="bg-card border border-border rounded-lg p-5 md:p-6 shadow-[var(--shadow-mode)]">
        <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <UserRound className="w-5 h-5 text-primary" />
          Account
        </h2>
        {isLoaded && user ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {user.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.imageUrl}
                  alt=""
                  width={44}
                  height={44}
                  className="rounded-full"
                />
              ) : (
                <span className="w-11 h-11 rounded-full bg-accent text-primary grid place-items-center">
                  <UserRound className="w-5 h-5" />
                </span>
              )}
              <div>
                <p className="font-semibold text-foreground">
                  {user.fullName || user.username || "Signed-in user"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {user.primaryEmailAddress?.emailAddress || ""}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Name, email, password and connected sign-in methods are managed by
              Clerk.
            </p>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => openUserProfile()}
                className="gap-2"
              >
                <SettingsIcon className="w-4 h-4" />
                Manage account
              </Button>
              <Button
                variant="outline"
                onClick={() => signOut({ redirectUrl: "/" })}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Loading account...</p>
        )}
      </section>
    </div>
  );
}
