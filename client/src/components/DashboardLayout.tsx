import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import {
  Fingerprint,
  KeyRound,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Megaphone,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

type NavEntry = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  superOnly: boolean;
};

const NAV_ENTRIES: NavEntry[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard, superOnly: false },
  { href: "/#key-registry", label: "Key registry", icon: ShieldCheck, superOnly: false },
  { href: "/super-owner", label: "Super Owner overview", icon: Users, superOnly: true },
  { href: "/keys", label: "Complete registry", icon: KeyRound, superOnly: true },
  { href: "/devices", label: "Devices", icon: Fingerprint, superOnly: true },
  { href: "/system-control", label: "System control", icon: Settings, superOnly: true },
  { href: "/announcement-control", label: "Announcements", icon: Megaphone, superOnly: true },
];

function pathOf(href: string) {
  return href.split("#")[0] || "/";
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const [location] = useLocation();
  const identity = trpc.dashboard.identity.useQuery(undefined, { enabled: Boolean(user) });
  if (loading)
    return (
      <div className="cyber-grid min-h-screen bg-[#07070b] px-5 text-slate-100">
        <div className="mx-auto grid min-h-screen max-w-md place-items-center">
          <div className="hud-panel w-full overflow-hidden p-0">
            <div className="h-1 bg-gradient-to-r from-cyan-300 via-pink-400 to-cyan-300" />
            <div className="space-y-6 p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <div className="brand-mark">LX</div>
                <p className="eyebrow">AUTHENTICATION BUS // ONLINE</p>
              </div>
              <div>
                <p className="eyebrow">CONTROL GRID INITIALIZATION</p>
                <h1 className="neon-heading mt-3 text-3xl">VERIFYING SESSION</h1>
                <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
                  Securely loading your account permissions, license registry, and management
                  controls.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs uppercase tracking-[.16em] text-cyan-200">
                  <span>Session handshake</span>
                  <span className="flex items-center gap-2">
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> active
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-cyan-300/10">
                  <div className="h-full w-2/3 animate-pulse bg-gradient-to-r from-cyan-300 to-pink-400" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[.14em] text-slate-500">
                <span>Roles</span>
                <span>Bindings</span>
                <span className="text-right">Policies</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  if (!user)
    return (
      <div className="min-h-screen bg-[#07070b] grid place-items-center p-6">
        <div className="hud-panel max-w-md w-full p-8 text-center">
          <p className="eyebrow">AUTH GATE // 01</p>
          <h1 className="neon-heading text-3xl mt-3">ACCESS REQUIRED</h1>
          <p className="mt-4 text-slate-400">
            Return to the panel login screen and sign in with your local username and password.
          </p>
          <Link href="/" className="cyber-button mt-7 inline-flex w-full items-center justify-center">
            RETURN TO LOGIN
          </Link>
        </div>
      </div>
    );
  const isOwner =
    identity.data?.role === "super_owner" ||
    identity.data?.role === "owner" ||
    user.role === "owner" ||
    user.openId === import.meta.env.VITE_OWNER_OPEN_ID;
  const isSuperOwner = identity.data?.role === "super_owner";
  const roleLabel =
    identity.data?.role === "super_owner"
      ? "super owner"
      : isOwner
        ? "owner"
        : (identity.data?.role ?? user.role);
  const displayName = identity.data?.username || user.name || user.email;
  const displayEmail = identity.data?.email || user.email;
  const switchAccount = async () => {
    await logout();
    window.location.href = "/";
  };

  const visibleNav = NAV_ENTRIES.filter(entry => !entry.superOnly || isSuperOwner);

  return (
    <div className="panel-shell min-h-screen text-slate-100 cyber-grid">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-cyan-200/15 bg-slate-950/55 p-5 backdrop-blur-md lg:block">
        <div className="flex items-center gap-3 mb-12">
          <div className="brand-mark">LX</div>
          <div>
            <p className="font-display text-lg tracking-[.2em] text-cyan-100">LICENSE//X</p>
            <p className="text-[10px] tracking-[.24em] text-violet-200">CONTROL PANEL</p>
          </div>
        </div>
        <nav className="space-y-2">
          {visibleNav.map(entry => {
            const Icon = entry.icon;
            const active = location === pathOf(entry.href);
            return (
              <Link
                key={entry.href}
                href={entry.href}
                className={active ? "nav-active" : "nav-item"}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-4 w-4" /> {entry.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 hud-divider pt-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-cyan-200/25">
              <AvatarFallback className="bg-cyan-300/10 text-cyan-100">
                {displayName?.[0] ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm text-cyan-50">{displayName}</p>
              <p className="truncate text-[10px] text-slate-500">{displayEmail}</p>
              <p className="text-[10px] uppercase tracking-[.18em] text-violet-200">{roleLabel}</p>
            </div>
            <button
              className="ml-auto text-slate-500 hover:text-cyan-100"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <button
            className="mt-3 w-full text-left text-[10px] uppercase tracking-[.16em] text-cyan-300 hover:text-white"
            onClick={switchAccount}
          >
            Sign in with another account
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:pl-72">
        <div className="mx-auto max-w-[1600px] p-5 sm:p-8">
          <div className="mb-5 flex items-center justify-between rounded-xl border border-cyan-200/20 bg-slate-950/45 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,.06)] backdrop-blur-md lg:hidden">
            <div className="min-w-0">
              <p className="truncate text-xs text-cyan-50">{displayName}</p>
              <p className="truncate text-[10px] text-slate-500">{displayEmail}</p>
              <p className="text-[10px] uppercase tracking-[.18em] text-violet-200">
                ACTIVE SESSION // {roleLabel}
              </p>
            </div>
            <button
              className="text-slate-300 hover:text-cyan-100"
              onClick={switchAccount}
              aria-label="Sign in with another account"
              title="Sign in with another account"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <nav
            aria-label="Panel sections"
            className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:hidden"
          >
            {visibleNav.map(entry => {
              const Icon = entry.icon;
              const active = location === pathOf(entry.href);
              return (
                <Link
                  key={entry.href}
                  href={entry.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-[11px] uppercase tracking-[.12em] transition-colors " +
                    (active
                      ? "border-cyan-200/35 bg-cyan-300/10 text-cyan-100"
                      : "border-cyan-200/12 bg-slate-950/40 text-slate-400 hover:text-cyan-100")
                  }
                >
                  <Icon className="h-3.5 w-3.5" /> {entry.label}
                </Link>
              );
            })}
          </nav>

          {children}
        </div>
      </main>
    </div>
  );
}
