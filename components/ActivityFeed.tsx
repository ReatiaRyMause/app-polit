const items = [
  { time: "hace 5 min", text: "Pico de menciones: 'falta de agua' en zona norte", type: "alert" },
  { time: "hace 22 min", text: "Nuevo focus group completado — Sector Rural Sur", type: "info" },
  { time: "hace 1h", text: "Sentimiento positivo subió +4% tras discurso", type: "positive" },
  { time: "hace 2h", text: "Tendencia detectada: 'transporte público' +280%", type: "trend" },
  { time: "hace 3h", text: "Encuesta SMS completada — 1,240 respuestas", type: "info" },
];

const colors: Record<string, string> = {
  alert: "bg-red-500",
  info: "bg-blue-500",
  positive: "bg-green-500",
  trend: "bg-yellow-500",
};

export default function ActivityFeed() {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 items-start">
          <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${colors[item.type]}`} />
          <div>
            <p className="text-xs text-gray-700 leading-snug">{item.text}</p>
            <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
