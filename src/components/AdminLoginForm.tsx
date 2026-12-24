"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAdmin } from "@/app/admin/auth-actions";

export default function AdminLoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        const fd = new FormData(e.currentTarget);
        const res = await loginAdmin(fd);
        setLoading(false);
        if (!res.success) {
          setError(res.error || "Incorrect username or password.");
        }
      }}
      className="space-y-4"
    >
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-bold text-center">
          {error}
        </div>
      )}

      <div className="space-y-1.5 text-left">
        <label className="text-xs font-bold text-slate-700 block">
          Username
        </label>
        <input
          type="text"
          name="username"
          placeholder="Enter your username"
          className="w-full bg-slate-50 border border-slate-200 focus:border-[#1E1B7A] focus:bg-white rounded-xl p-3.5 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none transition"
          required
        />
      </div>

      <div className="space-y-1.5 text-left">
        <label className="text-xs font-bold text-slate-700 block">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            className="w-full bg-slate-50 border border-slate-200 focus:border-[#1E1B7A] focus:bg-white rounded-xl p-3.5 pr-11 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none transition"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E1B7A] transition focus:outline-none"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-sm active:scale-[0.98] transition disabled:opacity-50"
      >
        {loading ? "Logging in..." : "Log In"}
      </button>
    </form>
  );
}
