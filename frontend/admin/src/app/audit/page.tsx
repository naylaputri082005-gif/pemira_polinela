"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { AuditLogRecord, RoleRecord } from "@/types/admin";

export default function AuditAndRbacPage() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ audit_logs: AuditLogRecord[] }>("/admin/audit-logs"),
      apiRequest<{ roles: RoleRecord[] }>("/admin/roles"),
    ])
      .then(([logRes, roleRes]) => {
        setLogs(logRes.audit_logs);
        setRoles(roleRes.roles);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <AdminShell
      title="Audit Log Aktivitas & Matriks RBAC"
      subtitle="Rekam jejak seluruh perubahan jadwal, akun, pengesahan, dan login tanpa membocorkan pilihan suara."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="space-y-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-navy-900">
            Role &amp; Permission Sistem (RBAC)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {roles.map((role) => (
              <div
                key={role.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-navy-900">{role.name}</h3>
                  <span className="font-mono text-xs font-semibold text-brand-blue">
                    {role.slug}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{role.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {role.permissions.map((perm) => (
                    <span
                      key={perm.id}
                      className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 ring-1 ring-slate-200"
                    >
                      {perm.slug}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">
              Audit Log Aktivitas Terbaru ({logs.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Aktor</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-500">
                      {new Date(log.created_at).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-navy-900">
                        {log.actor?.name ?? "Sistem / Guest"}
                      </p>
                      <p className="text-slate-500">{log.actor_role ?? "-"}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-blue">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {log.ip_address ?? "-"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {log.metadata ? JSON.stringify(log.metadata) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
