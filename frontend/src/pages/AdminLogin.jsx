import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API, auth } from "@/lib/auth";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function AdminLogin() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  if (auth.isLoggedIn()) return <Navigate to="/admin" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/login`, { email, password });
      auth.setToken(data.access_token);
      toast.success("Welcome back!");
      nav("/admin", { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.detail || "Login failed";
      toast.error(typeof msg === "string" ? msg : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-titan-bg text-white flex items-center justify-center px-4 stripe-bg">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="h-12 w-12 bg-titan-red flex items-center justify-center font-display text-3xl text-white">T</div>
          <div className="leading-none">
            <div className="font-display text-2xl tracking-wide text-white">TITAN</div>
            <div className="text-[10px] tracking-[0.3em] text-titan-gray uppercase">Admin Console</div>
          </div>
        </div>

        <form
          data-testid="admin-login-form"
          onSubmit={onSubmit}
          className="bg-titan-surface border border-white/10 p-8 sm:p-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <Lock size={18} className="text-titan-red" />
            <div className="font-display text-2xl uppercase tracking-wide">Sign In</div>
          </div>
          <p className="text-white/55 text-sm mb-7">Authorized personnel only.</p>

          <div className="space-y-5">
            <div>
              <Label htmlFor="li-email" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Email</Label>
              <Input
                id="li-email"
                data-testid="admin-login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red"
              />
            </div>
            <div>
              <Label htmlFor="li-pw" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Password</Label>
              <div className="relative mt-2">
                <Input
                  id="li-pw"
                  data-testid="admin-login-password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white"
                  aria-label="toggle password"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            data-testid="admin-login-submit"
            className="mt-7 w-full rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-[0.2em] h-12"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-white/40">
          Lost access? Contact ops at <span className="text-white">mrfauzan9060@gmail.com</span>
        </p>
      </div>
    </div>
  );
}
