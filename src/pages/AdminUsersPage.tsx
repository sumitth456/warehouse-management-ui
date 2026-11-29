import { useEffect, useState } from "react";
import { createUser, fetchUsers, resetPassword, updateUser } from "../services/admin";
import { User, UserRole } from "../types";

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "TECHNICIAN" as UserRole,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => fetchUsers().then(setUsers).catch(() => setError("Failed to load users"));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createUser(form);
      setMessage(`Created user ${form.username}`);
      setForm({ username: "", password: "", role: "TECHNICIAN" });
      await load();
    } catch {
      setError("Could not create user");
    }
  };

  const toggleActive = async (user: User) => {
    await updateUser(user.id, { is_active: !user.is_active });
    await load();
  };

  const handleReset = async (user: User) => {
    const password = window.prompt(`New password for ${user.username}`);
    if (!password) return;
    await resetPassword(user.id, password);
    setMessage(`Password reset for ${user.username}`);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4"
      >
        <input
          placeholder="Username"
          className="rounded border px-3 py-2 text-sm"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="rounded border px-3 py-2 text-sm"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <select
          className="rounded border px-3 py-2 text-sm"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
        >
          <option value="ADMIN">Admin</option>
          <option value="AUDITOR">Auditor</option>
          <option value="TECHNICIAN">Technician</option>
        </select>
        <button type="submit" className="rounded-lg bg-brand-600 py-2 text-sm text-white">
          Create user
        </button>
      </form>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="px-4 py-3 font-medium">{u.username}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3">{u.is_active ? "Active" : "Inactive"}</td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    type="button"
                    className="text-brand-600 hover:underline"
                    onClick={() => toggleActive(u)}
                  >
                    {u.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    className="text-brand-600 hover:underline"
                    onClick={() => handleReset(u)}
                  >
                    Reset password
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}