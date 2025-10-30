"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      router.push("/");
    } else {
      alert(data.error || "Error");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <form onSubmit={submit} className="bg-white p-8 rounded shadow w-96">
        <h1 className="text-xl mb-4">Create Account</h1>

        <input placeholder="Name" value={form.name} onChange={(e)=>setForm({...form, name: e.target.value})} className="w-full p-2 mb-2 border rounded"/>
        <input placeholder="Email" value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} className="w-full p-2 mb-2 border rounded"/>
        <input placeholder="Phone" value={form.phone} onChange={(e)=>setForm({...form, phone: e.target.value})} className="w-full p-2 mb-2 border rounded"/>
        <input type="password" placeholder="Password" value={form.password} onChange={(e)=>setForm({...form, password: e.target.value})} className="w-full p-2 mb-4 border rounded"/>
        <button className="w-full py-2 bg-green-600 text-white rounded">Sign up</button>
      </form>
    </div>
  );
}
