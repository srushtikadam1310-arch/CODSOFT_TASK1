
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState("Student");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (isRegister && role === "Admin") {
      setMessage("Admin account cannot be created through registration.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: isRegister ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isRegister
            ? { name, email, password, role: role.toLowerCase() }
            : { email, password }
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (!isRegister && data.user.role !== role.toLowerCase()) {
        throw new Error("Selected role does not match this account.");
      }

      if (isRegister) {
        setMessage("Registration successful! Please sign in.");
        setIsRegister(false);
        setName("");
        setPassword("");
      } else {
        localStorage.setItem("eduUser", JSON.stringify(data.user));
        if (data.user.role === "admin") {
  window.location.href = "/";
} else if (data.user.role === "teacher") {
  window.location.href = "/teacher";
} else if (data.user.role === "student") {
  window.location.href = "/student";
}
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f7ff] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-[30px] overflow-hidden shadow-2xl shadow-violet-100">
        <div className="bg-gradient-to-br from-violet-600 to-blue-500 p-10 md:p-14 text-white flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-extrabold">
              EduManage<span className="text-violet-200">.</span>
            </h1>

            <div className="mt-20">
              <p className="text-sm font-semibold text-violet-200">
                YOUR SMART CAMPUS COMPANION
              </p>

              <h2 className="mt-5 text-4xl font-extrabold leading-tight">
                Welcome to a smarter way of learning.
              </h2>

              <p className="mt-5 text-violet-100 leading-7">
                One platform to manage education, track progress and make
                academic life effortless.
              </p>
            </div>
          </div>

          <p className="mt-16 text-sm text-violet-200">
            ✦ Learn smarter. Manage better. Grow together.
          </p>
        </div>

        <div className="p-8 md:p-14">
          <div className="flex justify-between items-center">
            <a href="/" className="text-sm font-semibold text-violet-600">
              ← Back to Home
            </a>

            <span className="text-xs text-gray-400">
              {isRegister ? "Create Account" : "Secure Login"}
            </span>
          </div>

          <h2 className="mt-10 text-3xl font-extrabold text-[#252344]">
            {isRegister ? "Create your account" : "Welcome back!"}
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            {isRegister
              ? "Join EduManage and get started."
              : "Enter your details to access your dashboard."}
          </p>

          <div className="mt-8">
            <label className="text-sm font-semibold text-gray-700">
              Select your role
            </label>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {["Student", "Teacher", "Admin"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`rounded-xl border py-3 text-sm font-semibold transition ${
                    role === item
                      ? "border-violet-500 bg-violet-50 text-violet-700"
                      : "border-gray-200 text-gray-500 hover:border-violet-300"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {isRegister && (
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            {message && (
              <p className="rounded-lg bg-violet-50 p-3 text-sm text-violet-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-violet-600 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Account →"
                  : "Sign In →"}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-gray-500">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage("");
              }}
              className="ml-2 font-bold text-violet-600 hover:underline"
            >
              {isRegister ? "Sign In" : "Register"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
