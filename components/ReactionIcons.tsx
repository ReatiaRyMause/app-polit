// Iconos SVG de reacciones estilo Facebook
export const ReactionIcons = {
  likes: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path d="M7 13.5V10a1 1 0 0 1 1-1h.5l1.5-3.5a1 1 0 0 1 1.8.4V9h3a1 1 0 0 1 1 1.1l-.7 4a1 1 0 0 1-1 .9H8a1 1 0 0 1-1-1.5z" fill="white" />
      <rect x="5" y="9" width="2" height="6" rx="0.5" fill="white" />
    </svg>
  ),
  loves: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#F33E58" />
      <path d="M12 17s-6-3.5-6-7.5A3.5 3.5 0 0 1 12 7.5 3.5 3.5 0 0 1 18 9.5C18 13.5 12 17 12 17z" fill="white" />
    </svg>
  ),
  hahas: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#F7B125" />
      <circle cx="12" cy="12" r="7" fill="#FFD93D" />
      <circle cx="9.5" cy="10.5" r="1" fill="#333" />
      <circle cx="14.5" cy="10.5" r="1" fill="#333" />
      <path d="M8.5 14.5c1 1.5 5.5 1.5 7 0" stroke="#333" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M9 8.5c.5-.8 1.5-.8 2 0M13 8.5c.5-.8 1.5-.8 2 0" stroke="#333" strokeWidth="1" strokeLinecap="round" fill="none" />
    </svg>
  ),
  wows: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#F7B125" />
      <circle cx="12" cy="12" r="7" fill="#FFD93D" />
      <circle cx="9.5" cy="10" r="1.2" fill="#333" />
      <circle cx="14.5" cy="10" r="1.2" fill="#333" />
      <ellipse cx="12" cy="15" rx="2" ry="2.5" fill="#333" />
      <path d="M9 8c.8-1 2.5-.8 3 0M12 8c.5-1 2.2-.8 3 0" stroke="#333" strokeWidth="1" strokeLinecap="round" fill="none" />
    </svg>
  ),
  sads: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#F7B125" />
      <circle cx="12" cy="12" r="7" fill="#FFD93D" />
      <circle cx="9.5" cy="10.5" r="1" fill="#333" />
      <circle cx="14.5" cy="10.5" r="1" fill="#333" />
      <path d="M9 15.5c1-1.5 5-1.5 6 0" stroke="#333" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M9 9c-.3-1 .5-1.8 1.5-1.2M15 9c.3-1-.5-1.8-1.5-1.2" stroke="#333" strokeWidth="1" strokeLinecap="round" fill="none" />
      <circle cx="9" cy="13" r="0.8" fill="#6BB5FF" />
    </svg>
  ),
  angrys: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#E9710F" />
      <circle cx="12" cy="12" r="7" fill="#F4900C" />
      <circle cx="9.5" cy="11" r="1" fill="#333" />
      <circle cx="14.5" cy="11" r="1" fill="#333" />
      <path d="M9 15c1-1.5 5-1.5 6 0" stroke="#333" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M8 9l3 1.5M16 9l-3 1.5" stroke="#333" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  ),
  cares: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#F7B125" />
      <circle cx="12" cy="13" r="5.5" fill="#FFD93D" />
      <circle cx="10" cy="12" r="0.8" fill="#333" />
      <circle cx="14" cy="12" r="0.8" fill="#333" />
      <path d="M9.5 15c.8 1 4.2 1 5 0" stroke="#333" strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M12 7.5c-1.5-1.5-3.5-.5-3 1.5" stroke="#F33E58" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M12 7.5c1.5-1.5 3.5-.5 3 1.5" stroke="#F33E58" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M9 9c1 1 6 1 6 0" stroke="#F33E58" strokeWidth="1" strokeLinecap="round" fill="none" />
    </svg>
  ),
  shares: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#6B7280" />
      <path d="M8 12l4-4 4 4M12 8v8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 17h10" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  comments: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#6366f1" />
      <path d="M6 8h12a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H9l-3 2v-2H6a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" fill="white" />
    </svg>
  ),
  views: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#22c55e" />
      <path d="M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" stroke="white" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="12" r="2.5" fill="white" />
    </svg>
  ),
};

export type ReactionKey = keyof typeof ReactionIcons;

export const REACTION_CONFIG: { key: ReactionKey; label: string }[] = [
  { key: "likes",    label: "Me gusta" },
  { key: "loves",    label: "Me encanta" },
  { key: "cares",    label: "Me importa" },
  { key: "hahas",    label: "Jaja" },
  { key: "wows",     label: "Asombro" },
  { key: "sads",     label: "Tristeza" },
  { key: "angrys",   label: "Enojo" },
  { key: "shares",   label: "Compartidos" },
  { key: "comments", label: "Comentarios" },
];
