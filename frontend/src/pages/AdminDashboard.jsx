import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

const INITIAL_USERS = [
  { id: 1, name: "Anisha Shrestha", email: "anisha@student.edu", role: "Student", active: true },
  { id: 2, name: "Kaushal Pandey", email: "kaushal@student.edu", role: "Student", active: true },
  { id: 3, name: "Main Canteen", email: "main@campusbite.edu", role: "Owner", active: true },
  { id: 4, name: "Cafe Corner", email: "cafe@campusbite.edu", role: "Owner", active: false },
];

export default function AdminDashboard() {
  const [users, setUsers] = useState(INITIAL_USERS);

  function toggleStatus(id) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
    );
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        System Admin Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Monitor CampusBite accounts, canteen owners, and system activity.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">1,240</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Canteen Owners</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">8</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Orders Today</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">356</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Revenue Today</p>
          <p className="mt-2 text-2xl font-bold text-brand-600">Rs 48,500</p>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-lg font-bold text-slate-900">
          Users & Canteen Owners
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900">{u.name}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-2.5 pr-4">{u.role}</td>
                  <td className="py-2.5 pr-4">
                    <Badge tone={u.active ? "success" : "danger"}>
                      {u.active ? "Active" : "Blocked"}
                    </Badge>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(u.id)}
                      className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
                    >
                      {u.active ? "Block" : "Unblock"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Container>
  );
}
