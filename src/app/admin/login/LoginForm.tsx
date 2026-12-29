"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-4 space-y-3">
      <label className="block">
        <span className="text-sm font-bold">Email</span>
        <input name="email" type="email" required autoComplete="username" className="mt-1 w-full border-3 border-navy bg-white px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-bold">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full border-3 border-navy bg-white px-3 py-2" />
      </label>
      {state?.error && <p className="font-bold text-poster-red">{state.error}</p>}
      <button disabled={pending} className="w-full border-3 border-navy bg-navy py-2 font-bold uppercase text-white disabled:opacity-50">
        {pending ? "…" : "Log in"}
      </button>
    </form>
  );
}
