import StatCard from "../ui/StatCard";

const KpiCard = ({ title, value, danger, icon, sublabel, badge, onClick, delay }) => (
  <StatCard
    label={title}
    value={value}
    sublabel={sublabel}
    icon={icon}
    tone={danger ? "amber" : "brand"}
    badge={badge}
    onClick={onClick}
    delay={delay}
  />
);

export default KpiCard;
