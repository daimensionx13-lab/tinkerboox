import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Home,
  Loader2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Book } from "../backend.d";
import type { backendInterface } from "../backend.d";

interface BookReaderProps {
  actor: backendInterface | null;
  book: Book;
  currentPage: number;
  onPageChange: (page: number) => void;
  onBack: () => void;
  onHome: () => void;
}

export default function BookReader({
  actor,
  book,
  currentPage,
  onPageChange,
  onBack,
  onHome,
}: BookReaderProps) {
  const [pageContent, setPageContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const contentType = book.contentType || "text";
  const isSingleResource =
    contentType === "url" || contentType === "pdf" || contentType === "jpg";
  const totalPages = isSingleResource
    ? 1
    : Number(book.totalPages) || book.content.length || 1;

  useEffect(() => {
    if (isSingleResource) {
      setPageContent(book.resourceUrl || book.content[0] || "");
      return;
    }

    setIsLoading(true);
    const loadPage = async () => {
      try {
        if (actor) {
          const content = await actor.getBookPage(
            book.id,
            BigInt(currentPage - 1),
          );
          setPageContent(content);
        } else {
          const idx = currentPage - 1;
          setPageContent(book.content[idx] ?? `Page ${currentPage} content`);
        }
      } catch {
        const idx = currentPage - 1;
        setPageContent(book.content[idx] ?? `Page ${currentPage} content`);
      } finally {
        setIsLoading(false);
      }
    };
    loadPage();
  }, [
    actor,
    book.id,
    book.content,
    book.resourceUrl,
    currentPage,
    isSingleResource,
  ]);

  // Track progress
  useEffect(() => {
    if (!actor || isSingleResource) return;
    actor
      .trackReadingProgress(book.id, BigInt(currentPage))
      .catch(console.error);
  }, [actor, book.id, currentPage, isSingleResource]);

  const handlePrev = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    } else {
      toast.success("You've finished the book! Great job!");
    }
  };

  const progress = (currentPage / totalPages) * 100;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div
          data-ocid="reader.loading_state"
          className="flex flex-col items-center justify-center py-20 gap-3"
        >
          <Loader2
            className="w-8 h-8 animate-spin"
            style={{ color: "oklch(0.56 0.22 340)" }}
          />
          <p className="text-muted-foreground text-sm">Loading page…</p>
        </div>
      );
    }

    if (contentType === "jpg") {
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-between w-full mb-2">
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "oklch(0.56 0.22 340)" }}
            >
              {book.subject}
            </span>
          </div>
          <img
            src={pageContent}
            alt={book.title}
            className="w-full rounded-2xl object-contain max-h-[60vh]"
            style={{ pointerEvents: "none" }}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
      );
    }

    if (contentType === "pdf") {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "oklch(0.56 0.22 340)" }}
            >
              {book.subject}
            </span>
          </div>
          <iframe
            src={`${pageContent}#toolbar=0&navpanes=0&scrollbar=0`}
            title={book.title}
            className="w-full rounded-2xl border-0"
            style={{ height: "65vh", pointerEvents: "auto" }}
          />
        </div>
      );
    }

    if (contentType === "url") {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "oklch(0.56 0.22 340)" }}
            >
              {book.subject}
            </span>
          </div>
          <iframe
            src={pageContent}
            title={book.title}
            className="w-full rounded-2xl border-0"
            style={{ height: "65vh" }}
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      );
    }

    if (contentType === "html") {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between mb-5">
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "oklch(0.56 0.22 340)" }}
            >
              {book.subject}
            </span>
            <span className="text-xs text-muted-foreground bg-secondary rounded-full px-3 py-1 font-medium">
              {currentPage} / {totalPages}
            </span>
          </div>
          <div
            className="prose prose-sm max-w-none text-foreground no-select"
            style={{ pointerEvents: "none" }}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: controlled HTML content from admin
            dangerouslySetInnerHTML={{ __html: pageContent }}
          />
        </div>
      );
    }

    // Default: plain text
    return (
      <>
        <div className="flex items-center justify-between mb-5">
          <span
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: "oklch(0.56 0.22 340)" }}
          >
            {book.subject}
          </span>
          <span className="text-xs text-muted-foreground bg-secondary rounded-full px-3 py-1 font-medium">
            {currentPage} / {totalPages}
          </span>
        </div>
        <div
          className="text-foreground text-base leading-relaxed font-sans no-select"
          style={{ pointerEvents: "none" }}
        >
          {pageContent.split("\n").map((para) => {
            const paraKey = para.slice(0, 40) || Math.random().toString(36);
            return (
              <p key={paraKey} className={para ? "mb-4" : "mb-2"}>
                {para}
              </p>
            );
          })}
        </div>
      </>
    );
  };

  return (
    <div
      className="min-h-dvh flex flex-col bg-background no-select"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-border sticky top-0 z-40">
        <button
          type="button"
          data-ocid="reader.back_button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors active:scale-95"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1 mx-3 text-center">
          <h2 className="text-sm font-extrabold font-display text-foreground truncate">
            {book.title}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isSingleResource
              ? book.subject
              : `Page ${currentPage} of ${totalPages}`}
          </p>
        </div>
        <div className="w-10" />
      </header>

      {/* Progress bar */}
      {!isSingleResource && (
        <div className="h-1 bg-secondary">
          <motion.div
            className="h-full"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            className="bg-white rounded-3xl p-6 min-h-[60vh] shadow-sm"
            style={{ boxShadow: "0 4px 20px -4px oklch(0 0 0 / 0.08)" }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>

        {/* Content protection notice */}
        <p className="text-center text-xs text-muted-foreground mt-4 opacity-50">
          Content protected. Screenshots & recording disabled.
        </p>
      </main>

      {/* Bottom navigation */}
      <nav className="bg-white border-t border-border px-4 py-4 flex items-center justify-between gap-3">
        <Button
          data-ocid="reader.prev_button"
          variant="outline"
          className="flex-1 h-12 rounded-2xl font-semibold"
          onClick={handlePrev}
          disabled={currentPage <= 1 || isSingleResource}
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Prev
        </Button>

        <Button
          data-ocid="reader.home_button"
          variant="outline"
          className="w-12 h-12 rounded-2xl p-0 flex-shrink-0"
          onClick={onHome}
          aria-label="Go to Home"
        >
          <Home className="w-5 h-5" />
        </Button>

        <Button
          data-ocid="reader.next_button"
          className="flex-1 h-12 rounded-2xl font-semibold text-white"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
          }}
          onClick={handleNext}
          disabled={isLoading || isSingleResource}
        >
          {isSingleResource || currentPage >= totalPages ? (
            "Done"
          ) : (
            <>
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </nav>
    </div>
  );
}
