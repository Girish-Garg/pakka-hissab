const PATHS = {
  work: 'M12.5 7.5l4-4 4 4-4 4zM14 9.5l-9 9a1.8 1.8 0 0 0 2.5 2.5l9-9M12.5 7.5l-3-1.5',
  absent: 'M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4M9.8 13.2l4.4 4.4M14.2 13.2l-4.4 4.4',
  extra: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8v8M8 12h8',
  payment: 'M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M6 10v4M18 10v4',
  advance: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 2',
  bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  people:
    'M9 11.6a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2M2.5 19.5c.4-3.4 2.8-5.2 6.5-5.2s6.1 1.8 6.5 5.2M15.5 4.8a3.4 3.4 0 0 1 0 6.4M18 14.7c2 .7 3.2 2.3 3.5 4.8',
  leave: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 20c.4-3.6 3-5.5 7-5.5 1.2 0 2.3.2 3.2.5M15.5 17.5h6',
  give: 'M6 18L18 6M8 6h10v10',
  take: 'M18 6L6 18M16 18H6V8',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  tick: 'M4 13l5 5L20 6',
  write: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  person: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c.5-4 3.5-6 8-6s7.5 2 8 6',
  rupee: 'M7 4h10M7 8.5h10M7 4h3.5a4.5 4.5 0 0 1 0 9H7l7.5 8',
  calendar: 'M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4',
};

export default function Icon({ name, bold = false, className = 'size-6.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current ${className}`}
      strokeWidth={bold ? 3 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
