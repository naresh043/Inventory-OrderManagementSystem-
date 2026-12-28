import { Link } from "react-router-dom";
import { Compass, ArrowLeft, Home } from "lucide-react";
import Button from "../components/ui/Button";
import useAuth from "../hooks/useAuth";

const NotFound = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 sm:p-10 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 border border-brand-200/80">
          <Compass className="h-8 w-8" />
        </div>

        <p className="font-mono text-5xl font-extrabold tracking-tight text-pine-900">
          4<span className="text-brand-600">0</span>4
        </p>
        <h1 className="mt-2 text-2xl font-display font-bold text-ink">
          Page Not Found
        </h1>
        <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
          The route you requested doesn&apos;t exist or may have been moved.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link to={user ? "/dashboard" : "/"} className="flex-1 sm:flex-initial">
            <Button variant="primary" leftIcon={ArrowLeft} className="w-full">
              {user ? "Go to Dashboard" : "Back to Home"}
            </Button>
          </Link>
          <Link to="/" className="flex-1 sm:flex-initial">
            <Button variant="outline" leftIcon={Home} className="w-full">
              Showcase
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
