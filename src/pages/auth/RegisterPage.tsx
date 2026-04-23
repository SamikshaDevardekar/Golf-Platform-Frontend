import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      setLoading(true);
      await api.register(name, email, password);
      navigate("/auth/login", {
        replace: true,
        state: { message: "Account created successfully. Please log in." }
      });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <SectionCard title="Create Account" description="Sign up, choose your charity, and start tracking scores.">
        <form className="space-y-3" onSubmit={onSubmit}>
          <input className="w-full rounded-md bg-slate-950 p-2 text-sm" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="w-full rounded-md bg-slate-950 p-2 text-sm" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded-md bg-slate-950 p-2 text-sm" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={loading} className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white">
            Register
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
        <p className="mt-4 text-sm text-slate-300">
          Already registered? <Link className="text-blue-300" to="/auth/login">Login</Link>
        </p>
      </SectionCard>
    </div>
  );
}
