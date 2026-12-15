import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Fingerprint, KeyRound, RefreshCw, Search, ShieldAlert, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const fmt = (value: Date | string | null | undefined) =>
  value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";

const statusClass = (status: "active" | "expired" | "revoked" | "unused") =>
  ({ active: "status-active", expired: "status-expired", revoked: "status-revoked", unused: "status-muted" })[status];

export default function DeviceBindings() {
  const identity = trpc.dashboard.identity.useQuery();
  const isSuperOwner = identity.data?.role === "super_owner" && identity.data.accessStatus === "active";
  const devices = trpc.superOwner.deviceBindingsOverview.useQuery(undefined, { enabled: isSuperOwner });
  const [query, setQuery] = useState("");
  const [multiOnly, setMultiOnly] = useState(false);

  const rows = devices.data ?? [];
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(row => {
      if (multiOnly && row.keyCount < 2) return false;
      if (!needle) return true;
      return (
        row.fingerprint.toLowerCase().includes(needle) ||
        row.keys.some(key => key.keyValue.toLowerCase().includes(needle))
      );
    });
  }, [rows, query, multiOnly]);

  if (!isSuperOwner)
    return (
      <Card className="hud-panel mx-auto mt-10 max-w-xl">
        <CardContent className="p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-rose-400" />
          <p className="eyebrow mt-4">RESTRICTED NODE</p>
          <h1 className="neon-heading mt-2 text-3xl">SUPER OWNER ONLY</h1>
          <p className="mt-4 text-sm text-slate-400">
            Device fingerprints are available only to the active configured Super Owner account.
          </p>
          <Link href="/" className="cyber-outline mt-6 inline-flex h-10 items-center px-4 text-sm">
            RETURN TO DASHBOARD
          </Link>
        </CardContent>
      </Card>
    );

  const totalDevices = rows.length;
  const multiKeyDevices = rows.filter(row => row.keyCount > 1).length;
  const totalBindings = rows.reduce((sum, row) => sum + row.keyCount, 0);

  return (
    <>
      <header className="flex flex-col gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">SUPER OWNER // DEVICE FINGERPRINTS</p>
          <h1 className="neon-heading mt-2 text-4xl sm:text-5xl">DEVICE BINDINGS</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-400">
            Every device that has validated a key, grouped by fingerprint. A device may hold up to
            two active keys at once — each key keeps its own device capacity.
          </p>
        </div>
        <Button
          variant="ghost"
          className="text-rose-200 hover:bg-rose-500/10"
          onClick={() => void devices.refetch()}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          REFRESH
        </Button>
      </header>

      <section className="mt-7 grid gap-4 sm:grid-cols-3">
        <Card className="hud-panel">
          <CardContent className="flex items-center gap-4 p-6">
            <Fingerprint className="h-8 w-8 text-rose-300" />
            <div>
              <p className="stat-label">distinct devices</p>
              <p className="mt-2 font-display text-3xl text-slate-100">{String(totalDevices).padStart(2, "0")}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hud-panel">
          <CardContent className="flex items-center gap-4 p-6">
            <KeyRound className="h-8 w-8 text-rose-300" />
            <div>
              <p className="stat-label">active bindings</p>
              <p className="mt-2 font-display text-3xl text-slate-100">{String(totalBindings).padStart(2, "0")}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hud-panel">
          <CardContent className="flex items-center gap-4 p-6">
            <ShieldAlert className="h-8 w-8 text-rose-400" />
            <div>
              <p className="stat-label">devices holding 2 keys</p>
              <p className="mt-2 font-display text-3xl text-slate-100">{String(multiKeyDevices).padStart(2, "0")}</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6">
        <Card className="hud-panel overflow-hidden">
          <CardContent className="p-0">
            <div className="flex flex-wrap items-center gap-3 border-b border-white/10 p-5">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search fingerprint or key"
                  className="cyber-input w-full pl-9 pr-9"
                  aria-label="Search device fingerprints or keys"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-100"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                variant="ghost"
                className={multiOnly ? "text-slate-100 bg-rose-500/10" : "text-slate-400 hover:bg-rose-500/10"}
                onClick={() => setMultiOnly(value => !value)}
                aria-pressed={multiOnly}
              >
                MULTI-KEY ONLY
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="table-head">
                    <th>device fingerprint</th>
                    <th>keys held</th>
                    <th>count</th>
                    <th>first seen</th>
                    <th>last seen</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(row => (
                    <tr className="table-row" key={row.fingerprint}>
                      <td className="min-w-[190px]">
                        <code className="key-chip">{row.fingerprint}</code>
                      </td>
                      <td className="min-w-[260px]">
                        <div className="flex flex-wrap gap-2 py-1">
                          {row.keys.map(key => (
                            <Badge key={key.id} className={statusClass(key.status)} title={key.keyValue}>
                              {key.keyValue}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className={row.keyCount > 1 ? "text-slate-400" : "text-slate-300"}>
                          {row.keyCount}
                        </span>
                      </td>
                      <td className="min-w-[160px] text-xs text-slate-400">{fmt(row.firstSeenAt)}</td>
                      <td className="min-w-[160px] text-xs text-slate-400">{fmt(row.lastSeenAt)}</td>
                    </tr>
                  ))}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-slate-500">
                        {rows.length
                          ? "No device matches this filter."
                          : "No device has validated a key yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
