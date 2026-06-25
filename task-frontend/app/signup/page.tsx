"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const signup = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill all fields");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Signup failed");
            return;
    }

    router.push("/login");
    } catch (err) {
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 py-12 px-6 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm uppercase tracking-[0.3em] text-slate-500">
            Authentication
          </p>

          <h1 className="mb-6 text-3xl font-bold text-slate-900">
            Signup
          </h1>

          {error && (
            <p className="mb-4 text-sm text-red-600">{error}</p>
          )}

          <div className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-slate-500"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-slate-500"
            />

            <button
              onClick={signup}
              disabled={loading}
              className="rounded-xl bg-slate-900 px-5 py-3 font-medium text-white transition hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Signup"}
            </button>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Already have an account?{" "}
            <a href="/login" className="text-slate-900 font-medium underline">
                Login
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}