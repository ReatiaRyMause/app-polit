interface SentimentBarProps {
  label: string;
  positive: number;
  neutral: number;
  negative: number;
}

export default function SentimentBar({ label, positive, neutral, negative }: SentimentBarProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-500 w-28 shrink-0">{label}</span>
      <div className="flex-1 flex rounded-full overflow-hidden h-3">
        <div className="bg-green-500" style={{ width: `${positive}%` }} title={`Positivo ${positive}%`} />
        <div className="bg-gray-600" style={{ width: `${neutral}%` }} title={`Neutral ${neutral}%`} />
        <div className="bg-red-500" style={{ width: `${negative}%` }} title={`Negativo ${negative}%`} />
      </div>
      <span className="text-xs text-gray-400 w-10 text-right">{negative}%↓</span>
    </div>
  );
}
