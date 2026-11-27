import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "" });
  const [error, setError] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await register(form);
        setShowSuccessModal(true);
      } else {
        await login(form.email, form.password);
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    }
  };

  const handleRedirectToLogin = () => {
    setShowSuccessModal(false);
    setIsRegister(false);
    setForm((prev) => ({ ...prev, password: "" }));
    navigate("/login");
  };

  const fillDemo = () => {
    setIsRegister(false);
    setForm({ ...form, email: "alex@aicrm.io", password: "Password@123" });
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-slate-50 relative">
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-sky-600 to-blue-800 text-white">
        <div className="flex items-center gap-2 font-bold text-xl">
          <Sparkles className="w-6 h-6" /> SkyFlow AI CRM
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Close more deals with an AI co-pilot in your pipeline.
          </h1>
          <p className="text-sky-100">
            MERN full-stack CRM powered by MongoDB, Express, React 19, and Google Gemini structured AI.
          </p>
        </div>
        <div className="text-xs text-sky-200">JWT Auth • Drag-and-Drop Pipeline • Gemini AI Insights</div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="text-2xl font-bold">{isRegister ? "Create Account" : "Sign In"}</h2>
          {error && <div className="p-3 text-sm bg-rose-50 text-rose-700 rounded-xl">{error}</div>}
          {isRegister && (
            <>
              <input className="w-full border border-slate-200 rounded-xl px-4 py-2.5" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input className="w-full border border-slate-200 rounded-xl px-4 py-2.5" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </>
          )}
          <input className="w-full border border-slate-200 rounded-xl px-4 py-2.5" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="w-full border border-slate-200 rounded-xl px-4 py-2.5" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl cursor-pointer">
            {isRegister ? "Register" : "Sign In"}
          </button>
          {!isRegister && (
            <button type="button" onClick={fillDemo} className="w-full border border-sky-200 text-sky-700 hover:bg-sky-50 font-medium py-2 rounded-xl text-sm cursor-pointer">
              Try Demo Account (alex@aicrm.io)
            </button>
          )}
          <p className="text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "Need an account?"}{" "}
            <button type="button" onClick={() => { setError(""); setIsRegister(!isRegister); }} className="text-sky-600 font-medium cursor-pointer">
              {isRegister ? "Sign In" : "Register"}
            </button>
          </p>
        </form>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900">Registration Successful!</h3>
              <p className="text-sm text-slate-600">
                Your account has been created. Please sign in with your credentials to access SkyFlow AI CRM.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRedirectToLogin}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              Go to Login Page
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
