"use client";

import { useUser } from "@/lib/auth/user-context";
import Link from "next/link";
import {
  QrCode,
  FileText,
  Calendar,
  Image,
  Database,
  Code,
  FolderOpen,
  Type,
  UserCircle,
  Ruler,
  Lock,
  ArrowRight,
} from "lucide-react";
import { Header } from "@/components/ui/header";

const studios = [
  {
    id: "qr",
    name: "QR Studio",
    icon: QrCode,
    description: "Create, manage, and track QR codes",
    status: "active",
  },
  {
    id: "invoices",
    name: "Invoices Pro",
    icon: FileText,
    description: "Professional invoice generation and management",
    status: "active",
  },
  {
    id: "bookings",
    name: "Bookings Mini",
    icon: Calendar,
    description: "Simple appointment scheduling",
    status: "coming-soon",
  },
  {
    id: "media",
    name: "Media Studio",
    icon: Image,
    description: "Image and video tools",
    status: "active",
  },
  {
    id: "data",
    name: "Data Studio",
    icon: Database,
    description: "Data transformation and analysis",
    status: "coming-soon",
  },
  {
    id: "devtools",
    name: "DevTools",
    icon: Code,
    description: "Developer utilities",
    status: "coming-soon",
  },
  {
    id: "files",
    name: "Files Studio",
    icon: FolderOpen,
    description: "File conversion and management",
    status: "coming-soon",
  },
  {
    id: "text",
    name: "Text Studio",
    icon: Type,
    description: "Text processing tools",
    status: "coming-soon",
  },
  {
    id: "identity",
    name: "Identity Studio",
    icon: UserCircle,
    description: "Identity and credential tools",
    status: "coming-soon",
  },
  {
    id: "measure",
    name: "Measure Studio",
    icon: Ruler,
    description: "Conversion and measurement tools",
    status: "coming-soon",
  },
];

export default function StudiosPage() {
  const { user, isLoading } = useUser();
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true";

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-white/5 rounded w-64" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-white/5 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Page Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-3">My Studios</h1>
          <p className="text-white/60 text-lg">
            Subscribe to premium studios for $2/month each
          </p>
        </div>

        {/* User Info */}
        {user && (
          <div className="mb-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <p className="text-sm text-white/80">
              ✅ Signed in as{" "}
              <span className="font-medium text-white">{user?.email}</span>
            </p>
          </div>
        )}

        {/* Dev Mode Banner */}
        {isDevMode && (
          <div className="mb-8 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-sm text-green-300">
              🔓 <span className="font-semibold">Dev Mode Active</span> - Studio
              payments bypassed for development
            </p>
          </div>
        )}

        {/* Studios Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {studios.map((studio) => {
            const Icon = studio.icon;
            const isComingSoon = studio.status === "coming-soon";

            return (
              <div
                key={studio.id}
                className={`group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 transition-all ${
                  isComingSoon
                    ? "opacity-60"
                    : "hover:bg-white/10 hover:border-purple-500/50"
                }`}
              >
                {isComingSoon && (
                  <div className="absolute top-4 right-4 px-3 py-1 text-xs font-medium bg-white/10 text-white/60 rounded-full">
                    Coming Soon
                  </div>
                )}

                <Icon
                  className={`w-12 h-12 mb-4 transition-colors ${
                    isComingSoon
                      ? "text-white/40"
                      : "text-purple-400 group-hover:text-pink-400"
                  }`}
                />

                <h3 className="text-xl font-semibold mb-2">{studio.name}</h3>
                <p className="text-white/60 text-sm mb-6">
                  {studio.description}
                </p>

                {!isComingSoon && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/40">Monthly</span>
                      <span className="font-semibold text-white">
                        {isDevMode ? "FREE (Dev)" : "$2.00"}
                      </span>
                    </div>

                    <Link
                      href={`/studios/${studio.id}`}
                      className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
                    >
                      {isDevMode ? (
                        <>
                          <ArrowRight className="w-4 h-4" />
                          Open Studio
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          Subscribe
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">How Subscriptions Work</h3>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• Each studio costs $2/month with no commitment</li>
            <li>• Cancel anytime through the Stripe customer portal</li>
            <li>• Your data is always yours and stays with your account</li>
            <li>• Subscribe only to the studios you need</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
