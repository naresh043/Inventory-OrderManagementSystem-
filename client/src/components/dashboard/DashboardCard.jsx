import { Card } from "../ui/Card";

const DashboardCard = ({ title, value, danger, sublabel }) => {
  return (
    <Card
      hover
      className={`p-5 border-l-4 ${danger ? "border-l-rose-500" : "border-l-brand-600"}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
        {title}
      </p>
      <p
        className={`mt-1.5 text-3xl font-display font-bold tabular-nums ${
          danger ? "text-rose-600" : "text-ink"
        }`}
      >
        {value ?? "—"}
      </p>
      {sublabel && <p className="mt-1 text-xs text-ink-muted">{sublabel}</p>}
    </Card>
  );
};

export default DashboardCard;
