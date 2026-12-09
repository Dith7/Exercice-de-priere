import type { ReactNode } from "react";

function Icon({ size = 22, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const CheckIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M5 12.5l4.5 4.5L19 7.500" strokeWidth="3" />
  </Icon>
);

export const LockIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
);

export const BookIcon = () => (
  <Icon>
    <path d="M12 6.500C10 5 7 4.500 3 5v14c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500V5c-4-.5-7 0-9 1.500z" />
    <path d="M12 6.500V20.500" />
  </Icon>
);

export const CalendarIcon = () => (
  <Icon>
    <rect x="3.500" y="5" width="17" height="16" rx="2" />
    <path d="M3.500 10h17M8 3v4M16 3v4" />
  </Icon>
);

export const GroupIcon = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.500" />
    <path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500" />
    <path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.800c1.700.8 2.700 2.600 3 5.200" />
  </Icon>
);

export const MenuIcon = () => (
  <Icon size={20}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
);

export const PhoneIcon = () => (
  <Icon>
    <rect x="6.500" y="2.500" width="11" height="19" rx="2.500" />
    <path d="M10.500 18.500h3" />
  </Icon>
);

export const CompassIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.500 8.500l-2 5-5 2 2-5z" />
  </Icon>
);

export const KeyIcon = () => (
  <Icon>
    <circle cx="8" cy="15" r="4" />
    <path d="M11 12l9-9M17 6l3 3M14.500 8.500l2 2" />
  </Icon>
);

export const VideoIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M10.200 9.300v5.400l4.600-2.700z" />
  </Icon>
);

export const SettingsIcon = () => (
  <Icon>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Icon>
);

export const BellIcon = () => (
  <Icon>
    <path d="M6 9.500a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4s2-1.500 2-6.500z" />
    <path d="M10 19.500a2.200 2.200 0 0 0 4 0" />
  </Icon>
);

export const ShareIcon = () => (
  <Icon size={20}>
    <path d="M12 15V4M8 7.500L12 3.500l4 4" />
    <path d="M6 11.500H5a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7.500a1 1 0 0 0-1-1h-1" />
  </Icon>
);

export const ChevronIcon = () => (
  <Icon size={20}>
    <path d="M9 5.500L15.500 12 9 18.500" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon size={20}>
    <circle cx="11" cy="11" r="6.500" />
    <path d="M16 16l4.500 4.500" />
  </Icon>
);

export const PrinterIcon = () => (
  <Icon>
    <path d="M7 8V3.500h10V8" />
    <rect x="3.500" y="8" width="17" height="9" rx="2" />
    <path d="M7 14h10v6.500H7z" />
  </Icon>
);

export const ChatIcon = () => (
  <Icon>
    <path d="M12 3.500a8.500 8.500 0 0 0-7.300 12.800L3.500 20.500l4.300-1.200A8.500 8.500 0 1 0 12 3.500z" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon size={20}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);

export const FlameIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#D98E00"
      d="M12.600 2c.5 3.600 5.900 6.500 5.900 12.200A6.400 6.400 0 0 1 12 21a6.400 6.400 0 0 1-6.500-6.800c0-2.700 1.400-4.700 2.800-6 .1 2 .8 3.300 2 3.800C10.100 8.300 10.700 4.700 12.600 2z"
    />
  </svg>
);

export const StarIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3.300l2.600 5.400 5.900.8-4.300 4.100 1.100 5.800L12 16.600l-5.300 2.800 1.100-5.800L3.500 9.500l5.900-.8z" />
  </svg>
);

export const CopyIcon = () => (
  <Icon size={20}>
    <rect x="8.500" y="8.500" width="12" height="12" rx="2" />
    <path d="M15.500 8.500V5.500a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
  </Icon>
);

export const NoColorIcon = () => (
  <Icon size={20}>
    <circle cx="12" cy="12" r="8" />
    <path d="M6.500 17.500l11-11" />
  </Icon>
);

export const NoteIcon = () => (
  <Icon size={20}>
    <path d="M14.500 4.500l5 5L9 20H4v-5z" />
    <path d="M12.500 6.500l5 5" />
  </Icon>
);

export const HeadphonesIcon = () => (
  <Icon size={18}>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3.500" y="14" width="4.500" height="6.500" rx="1.500" />
    <rect x="16" y="14" width="4.500" height="6.500" rx="1.500" />
  </Icon>
);

export const PlayIcon = ({ size = 22 }: { size?: number }) => (
  <Icon size={size}>
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.500z" fill="currentColor" strokeWidth="1.500" />
  </Icon>
);

export const PauseIcon = ({ size = 22 }: { size?: number }) => (
  <Icon size={size}>
    <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" strokeWidth="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" strokeWidth="1" />
  </Icon>
);

/** Reculer ou avancer de 15 secondes : une flèche en arc et le chiffre. */
export const SkipIcon = ({ forward = false }: { forward?: boolean }) => (
  <Icon size={26}>
    <g transform={forward ? "matrix(-1 0 0 1 24 0)" : undefined}>
      <path d="M4.500 12a7.500 7.500 0 1 0 2.200-5.300" />
      <path d="M4 3.500v4h4" />
    </g>
    <text x="12" y="15.200" textAnchor="middle" fontSize="7.500" fontWeight="700" fill="currentColor" stroke="none" fontFamily="system-ui, sans-serif">
      15
    </text>
  </Icon>
);

/** S'ouvre ailleurs (autre site, nouvel onglet). */
export const ExternalIcon = () => (
  <Icon size={15}>
    <path d="M14 4h6v6" />
    <path d="M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Icon>
);
