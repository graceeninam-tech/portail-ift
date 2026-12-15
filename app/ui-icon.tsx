export type IconName = "arrow-down" | "arrow-left" | "arrow-up-right" | "moon" | "plus" | "sun" | "x";

export default function UiIcon({ name, size = 16 }: { name: IconName; size?: number }) {
  const shared = {
    "aria-hidden": true as const,
    focusable: false as const,
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "arrow-down":
      return <svg {...shared}><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>;
    case "arrow-left":
      return <svg {...shared}><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>;
    case "arrow-up-right":
      return <svg {...shared}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></svg>;
    case "moon":
      return <svg {...shared}><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" /></svg>;
    case "plus":
      return <svg {...shared}><path d="M12 5v14" /><path d="M5 12h14" /></svg>;
    case "sun":
      return <svg {...shared}><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.42 1.42" /><path d="m17.65 17.65 1.42 1.42" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.35 17.65-1.42 1.42" /><path d="m19.07 4.93-1.42 1.42" /></svg>;
    case "x":
      return <svg {...shared}><path d="m18 6-12 12" /><path d="m6 6 12 12" /></svg>;
  }
}
