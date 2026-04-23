import { FormEvent, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";

type Props = {
  onAuthenticated: (token: string) => void;
};

export function LoginPage({ onAuthenticated }: Props) {
  const location = useLocation();
  const initialMessage = (location.state as { message?: string } | null)?.message ?? "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      setLoading(true);
      setIsError(false);
      const res = await api.login(email, password);
      onAuthenticated(res.token);
      setMessage("Logged in successfully.");
    } catch (error) {
      const rawMessage = (error as Error).message || "";
      const normalized = rawMessage.toLowerCase();
      if (normalized.includes("invalid email or password") || normalized.includes("invalid credentials") || normalized.includes("401")) {
        setMessage("Invalid email or password. Please try again.");
      } else if (normalized.includes("failed to fetch") || normalized.includes("network")) {
        setMessage("Unable to reach server. Please check your internet and try again.");
      } else {
        setMessage("Login failed. Please try again.");
      }
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <SectionCard title="Login" description="Access your subscriber or admin workspace.">
        <form className="space-y-3" onSubmit={onSubmit}>
          <input
            className="w-full rounded-md bg-slate-950 p-2 text-sm"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (isError) setMessage("");
            }}
          />
          <input
            className="w-full rounded-md bg-slate-950 p-2 text-sm"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (isError) setMessage("");
            }}
          />
          <button disabled={loading} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            Sign In
          </button>
        </form>
        {message && (
          <p className={`mt-3 text-sm ${isError ? "text-rose-300" : "text-emerald-300"}`}>
            {message}
          </p>
        )}
        <p className="mt-4 text-sm text-slate-300">
          No account? <Link className="text-blue-300" to="/auth/register">Create one</Link>
        </p>
      </SectionCard>
    </div>
  );
}
