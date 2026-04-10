interface StatCardProps {
  title: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: React.ReactNode;
}

export default function StatCard({ title, value, delta, positive, icon }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-500 text-xs">{title}</span>
        <span className="text-indigo-500">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className={`text-xs mt-1 ${positive ? "text-green-600" : "text-red-600"}`}>{delta}</p>
    </div>
  );
}
