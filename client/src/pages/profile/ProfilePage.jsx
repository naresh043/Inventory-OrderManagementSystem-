import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  CheckCircle2,
  EyeOff,
  LogOut,
  Mail,
  ShieldCheck,
  Clock,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import api from "../../api/axiosConfig";
import { ROLE_META } from "../../utils/constants";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import Avatar from "../../components/ui/Avatar";
import Badge, { RoleBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";

export default function ProfilePage() {
  const { user, isDemo, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [freshProfile, setFreshProfile] = useState(user);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    api
      .get("/auth/me")
      .then((res) => {
        if (!active || !res?.data) return;
        setFreshProfile(res.data);
        updateUser(res.data);
      })
      .catch(() => {
        // Keep cached user context
      });
    return () => {
      active = false;
    };
  }, [isDemo, updateUser]);

  const profile = isDemo ? user : freshProfile || user;
  const meta = ROLE_META[profile?.role] || ROLE_META.viewer;

  const handleLogout = async () => {
    toast.success("Signed out safely");
    await logout({ redirect: false });
    navigate("/login");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account Settings"
        title="My Profile"
        subtitle="Inspect your authenticated identity, active role privileges, and session security."
        actions={
          <Button
            variant="dangerSoft"
            size="sm"
            leftIcon={LogOut}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        }
      />

      {/* Executive Identity Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-pine-900 p-6 sm:p-8 text-white shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-35" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-brand-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar
              name={profile?.name}
              role={profile?.role}
              size="xl"
              className="ring-4 ring-white/15"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-display font-bold">
                  {profile?.name || "Team Member"}
                </h2>
                <RoleBadge role={profile?.role} dark />
              </div>
              <p className="mt-1 flex items-center gap-2 text-sm text-white/65">
                <Mail className="h-4 w-4 text-brand-300" />
                {profile?.email || "—"}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-xs text-white/50">
                <Clock className="h-3.5 w-3.5" />
                Last login: {formatDateTime(profile?.lastLogin)}
              </p>
            </div>
          </div>

          <Badge tone="success" dot pulse className="self-start sm:self-center">
            Active Session
          </Badge>
        </div>
      </div>

      {/* Permissions & Restrictions */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            icon={ShieldCheck}
            title="Granted Permissions"
            subtitle={`Capabilities enabled for ${meta.label}`}
          />
          <CardContent>
            <ul className="space-y-2.5">
              {meta.permissions.map((perm) => (
                <li
                  key={perm}
                  className="flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/40 px-3.5 py-2.5 text-sm text-ink-secondary"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{perm}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            icon={EyeOff}
            title="Access Guardrails"
            subtitle="Protected boundaries enforced by backend RBAC"
          />
          <CardContent className="space-y-5">
            <ul className="space-y-2.5">
              {meta.restrictions.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-line bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink-muted"
                >
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="grid sm:grid-cols-2 gap-2.5 pt-2 border-t border-line">
              <Link to="/dashboard">
                <Button variant="outline" className="w-full" leftIcon={LayoutDashboard} rightIcon={ArrowRight}>
                  Dashboard
                </Button>
              </Link>
              <Link to="/ai-assistant">
                <Button variant="dark" className="w-full" leftIcon={Sparkles} rightIcon={ArrowRight}>
                  AI Copilot
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
