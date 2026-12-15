import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  { href: "/super-owner", label: "Super Owner", icon: Users, superOnly: true },
  { href: "/keys", label: "All keys", icon: KeyRound, superOnly: true },
  { href: "/devices", label: "Devices", icon: Fingerprint, superOnly: true },
  { href: "/system-control", label: "System", icon: Settings, superOnly: true },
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
      <div className="panel-shell cyber-grid grid min-h-screen place-items-center px-5">
        <div className="hud-panel w-full max-w-sm p-8">
          <div className="flex items-center justify-between">
            <div className="brand-mark">LX</div>
            <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.18em] text-slate-500">
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> handshake
            </span>
          </div>
          <p className="mt-7 text-[10px] font-medium uppercase tracking-[.2em] text-rose-300">
            Verifying session
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-wide text-slate-100">
            Loading your control surface
          </h1>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Account permissions, license registry and management controls are being resolved.
          </p>
          <div className="mt-6 h-px w-full overflow-hidden bg-white/10">
            <div className="h-full w-1/2 animate-pulse bg-rose-500" />
          </div>
        </div>
      </div>
    );

  if (!user)
    return (
      <div className="panel-shell grid min-h-screen place-items-center px-5">
        <div className="hud-panel w-full max-w-sm p-8 text-center">
          <div className="brand-mark mx-auto">LX</div>
          <p className="mt-6 text-[10px] font-medium uppercase tracking-[.2em] text-rose-300">
            Authentication required
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-wide text-slate-100">
            Sign in to continue
          </h1>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Use your panel username and password on the login screen.
          </p>
          <Link href="/" className="cyber-button mt-6 w-full">
            Return to login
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
  const currentSection = visibleNav.find(entry => pathOf(entry.href) === location) ?? visibleNav[0];

  return (
    <div className="panel-shell cyber-grid min-h-screen">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-white/5 bg-black/30 px-4 py-5 backdrop-blur-xl lg:flex">
        <Link href="/" className="flex items-center gap-3 px-1">
          <div className="brand-mark">LX</div>
          <div className="min-w-0">
            <p className="font-display text-[15px] font-semibold tracking-[.16em] text-slate-100">
              LICENSE//X
            </p>
            <p className="text-[9px] uppercase tracking-[.22em] text-slate-500">Control panel</p>
          </div>
        </Link>

        <nav className="mt-9 flex-1 space-y-1" aria-label="Panel sections">
          <p className="px-3 pb-2 text-[9px] uppercase tracking-[.22em] text-slate-600">Workspace</p>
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
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{entry.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-white/5 pt-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-white/10">
              <AvatarFallback className="bg-rose-500/10 text-xs text-rose-200">
                {displayName?.[0]?.toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-slate-100">{displayName}</p>
              <p className="truncate text-[10px] text-slate-500">{displayEmail}</p>
            </div>
            <button
              onClick={logout}
              className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-rose-300"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[.14em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {roleLabel}
          </p>
          <button
            onClick={switchAccount}
            className="mt-2 block text-[10px] uppercase tracking-[.14em] text-slate-500 transition-colors hover:text-rose-300"
          >
            Switch account
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen lg:pl-[264px]">
        {/* Slim top bar */}
        <div className="sticky top-0 z-20 border-b border-white/5 bg-[#08090c]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-5 sm:px-8">
            <div className="brand-mark !h-7 !w-7 !text-[13px] lg:hidden">LX</div>
            <p className="truncate text-[11px] font-medium uppercase tracking-[.18em] text-slate-400">
              {currentSection?.label ?? "Overview"}
            </p>
            <span className="hidden h-3 w-px bg-white/10 sm:block" />
            <p className="hidden truncate text-[10px] uppercase tracking-[.16em] text-slate-600 sm:block">
              {displayName}
            </p>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/8 px-2.5 py-1 text-[9px] uppercase tracking-[.14em] text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                online
              </span>
              <button
                onClick={switchAccount}
                className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-rose-300 lg:hidden"
                aria-label="Switch account"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile section rail */}
          <nav
            aria-label="Panel sections"
            className="flex gap-1.5 overflow-x-auto border-t border-white/5 px-4 py-2 lg:hidden"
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
                    "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[.1em] transition-colors " +
                    (active
                      ? "border-rose-400/40 bg-rose-500/10 text-rose-100"
                      : "border-white/10 text-slate-400 hover:text-slate-100")
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  {entry.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9">{children}</div>
      </main>
    </div>
  );
}
