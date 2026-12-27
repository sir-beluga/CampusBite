import Card from "../ui/Card";

export default function FeatureCard({ step, title, description }) {
  return (
    <Card className="flex flex-col gap-2">
      <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
        {step}
      </span>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600">{description}</p>
    </Card>
  );
}
