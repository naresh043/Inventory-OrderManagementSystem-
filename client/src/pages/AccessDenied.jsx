import { Link, useLocation } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import Button from "../components/ui/Button";
import { RoleBadge } from "../components/ui/Badge";
import useAuth from "../hooks/useAuth";

const AccessDenied = () => {
  const { user } = useAuth();
  const location = useLocation();
  const blockedPath = location.state?.from;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 sm:p-10 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/80">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
          Error 403 · Restricted
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-ink">
          Access Denied
        </h1>
        <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
          Your current permissions do not allow viewing{" "}
          {blockedPath ? (
            <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-ink">
              {blockedPath}
            </code>
          ) : (
            "this page"
          )}
          . Contact an Administrator if you need expanded access.
        </p>

        {user?.role && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface-subtle border border-line px-3.5 py-1.5 text-xs text-ink-muted">
            <span>Signed in as</span>
            <RoleBadge role={user.role} />
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link to={user ? "/dashboard" : "/login"} className="flex-1 sm:flex-initial">
            <Button variant="dark" leftIcon={ArrowLeft} className="w-full">
              {user ? "Back to Dashboard" : "Sign In"}
            </Button>
          </Link>
          <Link to="/" className="flex-1 sm:flex-initial">
            <Button variant="outline" leftIcon={Home} className="w-full">
              Landing Page
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
