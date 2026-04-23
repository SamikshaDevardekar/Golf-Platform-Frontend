import { useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";

type Props = { token: string };

export function SubscriptionPage({ token }: Props) {
  const [status, setStatus] = useState<string>("Not checked");
  const [renewalDate, setRenewalDate] = useState<string>("");
  const [plan, setPlan] = useState<string>("");
  const [message, setMessage] = useState("");

  async function loadCurrent() {
    try {
      const current = await api.getCurrentSubscription(token);
      if (!current) {
        setStatus("INACTIVE");
        setPlan("");
        setRenewalDate("");
        return;
      }
      setStatus(current.status);
      setPlan(current.plan);
      setRenewalDate(current.renewalDate ?? "");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  useEffect(() => {
    void loadCurrent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function activate(planType: "MONTHLY" | "YEARLY") {
    try {
      await api.activateSubscription(token, planType, planType === "MONTHLY" ? 29 : 299, 10);
      await loadCurrent();
      setMessage(`${planType} activated.`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function cancel() {
    try {
      await api.cancelSubscription(token);
      await loadCurrent();
      setMessage("Subscription canceled.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function reactivate() {
    try {
      await api.reactivateSubscription(token);
      await loadCurrent();
      setMessage("Subscription reactivated.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Subscription" description="Activate monthly or yearly plans and verify status.">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => void activate("MONTHLY")} className="rounded-md bg-blue-600 px-3 py-2 text-sm">Activate Monthly</button>
        <button onClick={() => void activate("YEARLY")} className="rounded-md bg-indigo-600 px-3 py-2 text-sm">Activate Yearly</button>
        <button onClick={() => void loadCurrent()} className="rounded-md bg-slate-700 px-3 py-2 text-sm">Refresh Status</button>
        <button onClick={() => void cancel()} className="rounded-md bg-rose-700 px-3 py-2 text-sm">Cancel</button>
        <button onClick={() => void reactivate()} className="rounded-md bg-emerald-700 px-3 py-2 text-sm">Reactivate</button>
      </div>
      <p className="mt-3 text-sm text-slate-300">Current status: {status}</p>
      {plan && <p className="mt-1 text-sm text-slate-300">Plan: {plan}</p>}
      {renewalDate && <p className="mt-1 text-sm text-slate-300">Renewal date: {renewalDate}</p>}
      {message && <p className="mt-2 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
