import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, BookPlus, FileText, Layers, Library } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import type { Book, backendInterface } from "../backend.d";
import AddBookModal from "./AddBookModal";
import DashboardHeader from "./DashboardHeader";

interface AdminDashboardProps {
  actor: backendInterface | null;
  onMenuOpen: () => void;
  onLogout: () => void;
}

// Assign a stable gradient index per standard
const STANDARD_GRADIENTS = [
  "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
  "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))",
  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
  "linear-gradient(135deg, oklch(0.78 0.18 82), oklch(0.7 0.2 50))",
  "linear-gradient(135deg, oklch(0.52 0.2 285), oklch(0.58 0.2 240))",
  "linear-gradient(135deg, oklch(0.62 0.18 195), oklch(0.55 0.2 165))",
  "linear-gradient(135deg, oklch(0.7 0.2 50), oklch(0.78 0.18 82))",
  "linear-gradient(135deg, oklch(0.58 0.2 240), oklch(0.5 0.2 240))",
  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.7 0.2 50))",
  "linear-gradient(135deg, oklch(0.52 0.2 285), oklch(0.56 0.22 340))",
];

function getGradientForStandard(standard: string): string {
  const idx = Number.parseInt(standard.replace(/\D/g, "") || "1", 10) - 1;
  return STANDARD_GRADIENTS[Math.max(0, idx) % STANDARD_GRADIENTS.length];
}

export default function AdminDashboard({
  actor,
  onMenuOpen,
}: AdminDashboardProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchBooks = useCallback(async () => {
    if (!actor) return;
    setIsLoading(true);
    try {
      const all = await actor.getAllBooks();
      setBooks(all);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <DashboardHeader
        onMenuOpen={onMenuOpen}
        menuOcid="admin_dashboard.menu_button"
      />

      <main className="flex-1 px-4 py-5 overflow-y-auto">
        {/* Admin Banner */}
        <motion.div
          className="rounded-3xl p-5 mb-6 text-white relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
          }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-white/10 translate-y-6 -translate-x-4" />
          <p className="text-white/80 text-sm font-medium relative z-10">
            Admin Dashboard
          </p>
          <h2 className="text-2xl font-extrabold font-display relative z-10">
            Book Manager
          </h2>
          <div className="flex items-center gap-2 mt-2 relative z-10">
            <span className="bg-white/25 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
              <Library className="w-3 h-3" />
              {isLoading
                ? "—"
                : `${books.length} ${books.length === 1 ? "book" : "books"}`}
            </span>
          </div>
        </motion.div>

        {/* Action row */}
        <motion.div
          className="flex items-center justify-between mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <h3 className="text-lg font-extrabold font-display text-foreground">
            All Books
          </h3>
          <Button
            data-ocid="admin_dashboard.add_book_button"
            size="sm"
            className="rounded-xl h-9 font-bold text-sm gap-1.5"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
              color: "white",
            }}
            onClick={() => setModalOpen(true)}
          >
            <BookPlus className="w-4 h-4" />
            Add New Book
          </Button>
        </motion.div>

        {/* Loading skeletons */}
        {isLoading && (
          <div data-ocid="admin_dashboard.loading_state" className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex gap-4">
                <Skeleton className="w-12 h-14 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && books.length === 0 && (
          <motion.div
            data-ocid="admin_dashboard.empty_state"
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
              No Books Yet
            </h4>
            <p className="text-muted-foreground text-sm max-w-xs mb-5">
              Your library is empty. Add the first book to get started!
            </p>
            <Button
              data-ocid="admin_dashboard.empty_add_book_button"
              className="rounded-xl font-bold gap-1.5"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
                color: "white",
              }}
              onClick={() => setModalOpen(true)}
            >
              <BookPlus className="w-4 h-4" />
              Add First Book
            </Button>
          </motion.div>
        )}

        {/* Book list */}
        {!isLoading && books.length > 0 && (
          <div className="space-y-3">
            {books.map((book, idx) => (
              <motion.div
                key={book.id}
                data-ocid={`admin_dashboard.book.item.${idx + 1}`}
                className="bg-white rounded-2xl p-4 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                {/* Standard color block */}
                <div
                  className="w-12 h-14 rounded-xl flex-shrink-0 flex items-center justify-center relative overflow-hidden shadow-sm"
                  style={{ background: getGradientForStandard(book.standard) }}
                >
                  <div className="absolute inset-0 bg-white/10" />
                  <BookOpen className="w-5 h-5 text-white relative z-10" />
                </div>

                {/* Book info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <Badge
                      variant="secondary"
                      className="text-xs font-bold rounded-full px-2.5 py-0.5 shrink-0"
                    >
                      {book.standard}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-medium">
                      {book.subject}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-foreground font-display mt-1 leading-snug truncate">
                    {book.title}
                  </h4>
                  {book.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {book.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 mt-1.5">
                    <Layers className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-medium">
                      {Number(book.totalPages)}{" "}
                      {Number(book.totalPages) === 1 ? "page" : "pages"}
                    </span>
                    <FileText className="w-3 h-3 text-muted-foreground ml-2" />
                    <span className="text-xs text-muted-foreground font-medium font-mono truncate max-w-[80px]">
                      {book.id.slice(0, 8)}…
                    </span>
                  </div>
                </div>
              </motion.div>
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

      {/* Add Book Modal */}
      <AddBookModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        actor={actor}
        onBookAdded={fetchBooks}
      />
    </div>
  );
}
