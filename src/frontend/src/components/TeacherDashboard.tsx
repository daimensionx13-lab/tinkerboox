import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Book, TeacherProfile } from "../backend.d";
import type { backendInterface } from "../backend.d";
import BookCard from "./BookCard";
import DashboardHeader from "./DashboardHeader";

interface TeacherDashboardProps {
  actor: backendInterface | null;
  profile: TeacherProfile;
  onOpenBook: (book: Book) => void;
  onMenuOpen: () => void;
}

export default function TeacherDashboard({
  actor,
  profile,
  onOpenBook,
  onMenuOpen,
}: TeacherDashboardProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!actor) return;
    setIsLoading(true);
    actor
      .getAllBooks()
      .then(setBooks)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [actor]);

  const standards = [
    "All",
    ...Array.from(new Set(books.map((b) => b.standard))).sort(),
  ];
  const filteredBooks =
    filter === "All" ? books : books.filter((b) => b.standard === filter);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <DashboardHeader
        onMenuOpen={onMenuOpen}
        menuOcid="teacher_dashboard.menu_button"
      />

      <main className="flex-1 px-4 py-5 overflow-y-auto">
        {/* Welcome banner */}
        <motion.div
          className="rounded-3xl p-5 mb-6 text-white relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))",
          }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-white/10 translate-y-6 -translate-x-4" />
          <p className="text-white/80 text-sm font-medium relative z-10">
            Good day! 🌟
          </p>
          <h2 className="text-2xl font-extrabold font-display relative z-10">
            Hello, {profile.name}!
          </h2>
          <div className="flex items-center gap-2 mt-2 relative z-10">
            <span className="bg-white/25 text-white text-xs font-bold px-3 py-1 rounded-full">
              Teacher
            </span>
            <span className="text-white/70 text-xs">{profile.schoolName}</span>
          </div>
        </motion.div>

        {/* Filter tabs */}
        {!isLoading && standards.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
            {standards.map((s) => (
              <button
                type="button"
                key={s}
                data-ocid="teacher_dashboard.book.item.1"
                onClick={() => setFilter(s)}
                className={`flex-shrink-0 text-xs font-semibold px-4 py-2 rounded-full transition-all ${
                  filter === s
                    ? "text-white"
                    : "bg-secondary text-secondary-foreground"
                }`}
                style={
                  filter === s
                    ? {
                        background:
                          "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))",
                      }
                    : {}
                }
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Books section */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold font-display text-foreground">
            {filter === "All" ? "All Books" : `${filter} Books`}
          </h3>
          {!isLoading && (
            <span className="text-xs text-muted-foreground bg-secondary rounded-full px-3 py-1 font-medium">
              {filteredBooks.length}{" "}
              {filteredBooks.length === 1 ? "book" : "books"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div
            data-ocid="teacher_dashboard.loading_state"
            className="grid grid-cols-2 gap-3"
          >
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <Skeleton className="h-36 w-full" />
                <div className="p-3 bg-white space-y-2">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <motion.div
            className="flex flex-col items-center justify-center py-16 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4"
              style={{ background: "oklch(0.94 0.04 280)" }}
            >
              <BookOpen className="w-10 h-10 text-brand-purple" />
            </div>
            <h4 className="text-lg font-bold font-display text-foreground mb-2">
              No Books Available
            </h4>
            <p className="text-muted-foreground text-sm max-w-xs">
              No books have been added to the system yet.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredBooks.map((book, idx) => (
              <BookCard
                key={book.id}
                book={book}
                index={idx}
                onOpen={onOpenBook}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
