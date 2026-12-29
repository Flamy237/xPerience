import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="panel w-full max-w-sm bg-cream p-6 text-navy">
        <h1 className="font-display text-4xl uppercase">Admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
