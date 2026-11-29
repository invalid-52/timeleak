export const GOAL_ICON_OPTIONS = [
  { id: 'rest', label: 'Rest' },
  { id: 'connect', label: 'Connect' },
  { id: 'book', label: 'Book' },
  { id: 'outdoors', label: 'Outdoors' },
  { id: 'create', label: 'Create' },
  { id: 'film', label: 'Film' },
  { id: 'learn', label: 'Learn' },
  { id: 'focus', label: 'Focus' },
  { id: 'custom', label: 'Custom' },
];

export function GoalIcon({ name = 'custom', size = 20, className = '' }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.75',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className,
  };

  switch (name) {
    case 'book':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'connect':
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="3" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
          <path d="M15 19.5c.3-2 1.8-3.5 4-3.5 1.2 0 2.2.5 2.8 1.3" />
        </svg>
      );
    case 'create':
      return (
        <svg {...props}>
          <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
          <path
            d="M5 17l1 2.2L8.2 20 6 21l-1 2.2L4 21l-2.2-1L4 19.2 5 17z"
            transform="scale(0.8) translate(2 2)"
          />
        </svg>
      );
    case 'film':
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M2 12h20M2 8h5M2 16h5M17 8h5M17 16h5" />
        </svg>
      );
    case 'focus':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'learn':
      return (
        <svg {...props}>
          <path d="M2 10l10-5 10 5-10 5-10-5z" />
          <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
        </svg>
      );
    case 'outdoors':
      return (
        <svg {...props}>
          <path d="M12 3c4 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 2-7 6-11z" />
          <path d="M12 11v10" />
        </svg>
      );
    case 'rest':
      return (
        <svg {...props}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v4.5l3 2" />
        </svg>
      );
  }
}

export function BrandMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke="var(--signal)"
        strokeWidth="5.5"
        strokeDasharray="125 26"
        transform="rotate(-48 32 32)"
        strokeLinecap="round"
      />
      <path
        d="M32 17V32L43 39"
        stroke="var(--signal)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="51" cy="50" r="3.5" fill="var(--signal)" />
      <circle cx="55" cy="58" r="2" fill="var(--signal)" />
    </svg>
  );
}
