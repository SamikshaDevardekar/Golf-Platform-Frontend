import { FormEvent, useEffect, useState } from "react";
import { SectionCard } from "../../components/SectionCard";
import { api } from "../../lib/api";

type Props = {
  token: string;
};

export function ProfilePage({ token }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void api.getProfile(token)
      .then((profile) => {
        setName(profile.name);
        setEmail(profile.email);
      })
      .catch((error: Error) => setMessage(error.message));
  }, [token]);

  async function onSave(event: FormEvent) {
    event.preventDefault();
    try {
      const updated = await api.updateProfile(token, { name, email });
      setName(updated.name);
      setEmail(updated.email);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <SectionCard title="Profile & Settings" description="Manage your account information.">
      <form onSubmit={onSave} className="grid gap-3 sm:grid-cols-2">
        <input
          className="rounded-md bg-slate-950 p-2 text-sm"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="rounded-md bg-slate-950 p-2 text-sm"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="rounded-md bg-emerald-600 px-3 py-2 text-sm sm:col-span-2">Save Profile</button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </SectionCard>
  );
}
