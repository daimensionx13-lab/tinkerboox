import { Bell, Menu } from "lucide-react";

interface DashboardHeaderProps {
  onMenuOpen: () => void;
  menuOcid: string;
}

export default function DashboardHeader({
  onMenuOpen,
  menuOcid,
}: DashboardHeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-border/50">
      <button
        type="button"
        data-ocid={menuOcid}
        onClick={onMenuOpen}
        className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors active:scale-95"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-foreground" />
      </button>

      <div className="flex items-center gap-2">
        <img
          src="/assets/uploads/Favicon-TB-1.png"
          alt="Tinkerboox"
          className="w-8 h-8 object-contain rounded-lg"
          draggable={false}
        />
        <span
          className="text-lg font-extrabold font-display"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Tinkerboox
        </span>
      </div>

      <button
        type="button"
        className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors relative"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-foreground" />
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-pink" />
      </button>
    </header>
  );
}
