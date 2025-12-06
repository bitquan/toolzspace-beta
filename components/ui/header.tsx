"use client";

import Link from "next/link";
import { useUser } from "@/lib/auth/user-context";
import { LogOut, User } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { user, isLoading, signOut } = useUser();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="border-b border-white/10 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent cursor-pointer">
              Toolzspace
            </h1>
          </Link>

          <div className="flex gap-4 items-center">
            {isLoading ? (
              <div className="w-20 h-9 bg-white/5 rounded-lg animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm max-w-[150px] truncate">
                    {user.email}
                  </span>
                </button>

                {isDropdownOpen && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-56 bg-[#1a1147] border border-white/10 rounded-lg shadow-xl z-20 overflow-hidden">
                      <div className="p-3 border-b border-white/10">
                        <p className="text-xs text-white/40">Signed in as</p>
                        <p className="text-sm font-medium truncate">
                          {user.email}
                        </p>
                      </div>

                      <div className="p-1">
                        <Link
                          href="/studios"
                          className="flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:bg-white/5 rounded transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          My Studios
                        </Link>
                      </div>

                      <div className="p-1 border-t border-white/10">
                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            signOut();
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
