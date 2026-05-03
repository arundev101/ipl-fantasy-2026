"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { allowedDomainsText, isAllowedEmailDomain } from "@/lib/auth/email-domain";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!isAllowedEmailDomain(email)) {
      setMessage(`Only ${allowedDomainsText()} emails are allowed.`);
      return;
    }

    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          role: "user"
        }
      }
    });
    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Signup successful. Please verify your email before login.");
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="text-sm text-zinc-400">Only {allowedDomainsText()} are allowed.</p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        <button
          className="w-full rounded bg-indigo-600 px-3 py-2 font-medium disabled:opacity-50"
          disabled={loading}
          type="submit"
        >
          {loading ? "Creating..." : "Sign up"}
        </button>
      </form>
      {message ? <p className="text-sm text-zinc-300">{message}</p> : null}
    </div>
  );
}
