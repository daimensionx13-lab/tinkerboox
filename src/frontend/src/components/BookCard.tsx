import { BookOpen } from "lucide-react";
import { motion } from "motion/react";
import type { Book } from "../backend.d";

interface BookCardProps {
  book: Book;
  index: number;
  onOpen: (book: Book) => void;
}

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics:
    "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
  Science: "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))",
  English: "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
  Hindi: "linear-gradient(135deg, oklch(0.7 0.2 50), oklch(0.78 0.18 82))",
  History: "linear-gradient(135deg, oklch(0.62 0.2 140), oklch(0.58 0.2 100))",
  Geography:
    "linear-gradient(135deg, oklch(0.58 0.2 195), oklch(0.62 0.18 230))",
  EVS: "linear-gradient(135deg, oklch(0.6 0.2 155), oklch(0.65 0.18 180))",
  "Social Science":
    "linear-gradient(135deg, oklch(0.62 0.2 30), oklch(0.7 0.2 50))",
  Computer: "linear-gradient(135deg, oklch(0.52 0.2 285), oklch(0.58 0.2 240))",
  Art: "linear-gradient(135deg, oklch(0.65 0.22 340), oklch(0.7 0.2 50))",
};

function getSubjectColor(subject: string): string {
  return (
    SUBJECT_COLORS[subject] ||
    `linear-gradient(135deg, oklch(0.55 0.18 ${(subject.charCodeAt(0) * 37) % 360}), oklch(0.62 0.16 ${(subject.charCodeAt(0) * 53) % 360}))`
  );
}

const SUBJECT_EMOJIS: Record<string, string> = {
  Mathematics: "🔢",
  Science: "🔬",
  English: "📝",
  Hindi: "🙏",
  History: "🏛️",
  Geography: "🌍",
  EVS: "🌿",
  "Social Science": "🤝",
  Computer: "💻",
  Art: "🎨",
};

export default function BookCard({ book, index, onOpen }: BookCardProps) {
  const ocid = `dashboard.book.item.${index + 1}`;
  const emoji = SUBJECT_EMOJIS[book.subject] || "📚";

  return (
    <motion.button
      data-ocid={ocid}
      className="flex flex-col rounded-2xl overflow-hidden shadow-md w-full text-left active:scale-95 transition-transform"
      style={{ boxShadow: "0 4px 15px -4px oklch(0 0 0 / 0.12)" }}
      onClick={() => onOpen(book)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.06,
        duration: 0.4,
        ease: [0.34, 1.56, 0.64, 1],
      }}
      whileHover={{ y: -3, boxShadow: "0 8px 25px -5px oklch(0 0 0 / 0.18)" }}
      whileTap={{ scale: 0.96 }}
    >
      {/* Cover */}
      <div
        className="relative h-36 flex flex-col items-center justify-center p-3"
        style={{ background: getSubjectColor(book.subject) }}
      >
        <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-white/10 -translate-y-6 translate-x-6" />
        <div className="absolute bottom-0 left-0 w-10 h-10 rounded-full bg-white/10 translate-y-4 -translate-x-3" />
        <span className="text-4xl mb-1 relative z-10">{emoji}</span>
        <BookOpen className="w-5 h-5 text-white/60 relative z-10" />
        {/* Page badge */}
        <div className="absolute top-2 right-2 bg-white/25 backdrop-blur-sm rounded-full px-2 py-0.5">
          <span className="text-white text-xs font-bold">
            {String(book.totalPages)}p
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="bg-white px-3 py-3 flex-1">
        <p className="text-xs font-semibold text-brand-pink uppercase tracking-wide mb-0.5 truncate">
          {book.subject}
        </p>
        <h3 className="text-sm font-extrabold text-foreground font-display leading-tight line-clamp-2">
          {book.title}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">{book.standard}</p>
      </div>
    </motion.button>
  );
}
