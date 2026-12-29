import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin | The 2027 Take Over", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-cream text-navy">
      <header className="flex items-center justify-between border-b-3 border-navy bg-navy px-5 py-3 text-white">
        <Link href="/admin" className="font-display text-2xl uppercase">Take Over · Admin</Link>
        <div className="flex items-center gap-4 text-sm">
          <a href="/" target="_blank" className="underline">View site</a>
          <form action={logout}>
            <button className="font-bold underline">Log out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
