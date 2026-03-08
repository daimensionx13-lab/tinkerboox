import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  FileImage,
  FileText,
  Globe,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { backendInterface } from "../backend.d";

interface AddBookModalProps {
  open: boolean;
  onClose: () => void;
  actor: backendInterface | null;
  onBookAdded: () => void;
}

const STANDARDS = [
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
];

type ContentType = "text" | "url" | "html" | "pdf" | "jpg";

const CONTENT_TYPE_OPTIONS: {
  value: ContentType;
  label: string;
  icon: React.ReactNode;
  desc: string;
}[] = [
  {
    value: "text",
    label: "Text",
    icon: <FileText className="w-4 h-4" />,
    desc: "Write page content as plain text",
  },
  {
    value: "url",
    label: "URL / Web Link",
    icon: <Globe className="w-4 h-4" />,
    desc: "Link to a webpage or online resource",
  },
  {
    value: "html",
    label: "HTML",
    icon: <FileText className="w-4 h-4" />,
    desc: "Enter HTML content for rich formatting",
  },
  {
    value: "pdf",
    label: "PDF Link",
    icon: <FileText className="w-4 h-4" />,
    desc: "Link to a PDF file URL",
  },
  {
    value: "jpg",
    label: "Image (JPG/PNG)",
    icon: <FileImage className="w-4 h-4" />,
    desc: "Link to an image file URL",
  },
];

export default function AddBookModal({
  open,
  onClose,
  actor,
  onBookAdded,
}: AddBookModalProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [standard, setStandard] = useState("");
  const [description, setDescription] = useState("");
  const [contentType, setContentType] = useState<ContentType>("text");
  const [resourceUrl, setResourceUrl] = useState("");
  const [pages, setPages] = useState<{ id: string; content: string }[]>([
    { id: crypto.randomUUID(), content: "" },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSingleResource =
    contentType === "url" || contentType === "pdf" || contentType === "jpg";

  const resetForm = () => {
    setTitle("");
    setSubject("");
    setStandard("");
    setDescription("");
    setContentType("text");
    setResourceUrl("");
    setPages([{ id: crypto.randomUUID(), content: "" }]);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const addPage = () => {
    setPages((prev) => [...prev, { id: crypto.randomUUID(), content: "" }]);
  };

  const removePage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePage = (id: string, value: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, content: value } : p)),
    );
  };

  const handleSubmit = async () => {
    if (!actor) {
      toast.error("Connection unavailable. Please try again.");
      return;
    }

    if (!title.trim()) {
      toast.error("Book title is required");
      return;
    }
    if (!subject.trim()) {
      toast.error("Subject is required");
      return;
    }
    if (!standard) {
      toast.error("Please select a standard/class");
      return;
    }
    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }

    // Validate based on content type
    if (isSingleResource) {
      if (!resourceUrl.trim()) {
        toast.error(`Please enter the ${contentType.toUpperCase()} URL`);
        return;
      }
      try {
        new URL(resourceUrl.trim());
      } catch {
        toast.error(
          "Please enter a valid URL (starting with http:// or https://)",
        );
        return;
      }
    } else {
      const emptyPageIdx = pages.findIndex((p) => !p.content.trim());
      if (emptyPageIdx !== -1) {
        toast.error(`Page ${emptyPageIdx + 1} content is empty`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const bookContent = isSingleResource
        ? [resourceUrl.trim()]
        : pages.map((p) => p.content);
      await actor.addBook({
        id: crypto.randomUUID(),
        title: title.trim(),
        subject: subject.trim(),
        standard,
        description: description.trim(),
        totalPages: BigInt(isSingleResource ? 1 : pages.length),
        content: bookContent,
        contentType,
        resourceUrl: isSingleResource ? resourceUrl.trim() : "",
      });
      toast.success("Book added successfully!");
      resetForm();
      onClose();
      onBookAdded();
    } catch (e) {
      console.error(e);
      toast.error("Failed to add book. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        data-ocid="add_book.dialog"
        className="rounded-3xl max-w-sm w-[calc(100vw-2rem)] max-h-[90dvh] flex flex-col p-0 overflow-hidden"
      >
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-3 flex-shrink-0">
          <DialogTitle className="text-lg font-extrabold font-display flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
              }}
            >
              <Plus className="w-4 h-4 text-white" />
            </span>
            Add New Book
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable form body */}
        <div className="flex-1 overflow-y-auto px-5 pb-2 space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Book Title <span className="text-destructive">*</span>
            </Label>
            <Input
              data-ocid="add_book.title_input"
              placeholder="e.g. Mathematics Fundamentals"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
              className="rounded-xl"
            />
          </div>

          {/* Subject */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Subject <span className="text-destructive">*</span>
            </Label>
            <Input
              data-ocid="add_book.subject_input"
              placeholder="e.g. Mathematics"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isSubmitting}
              className="rounded-xl"
            />
          </div>

          {/* Standard */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Standard / Class <span className="text-destructive">*</span>
            </Label>
            <Select
              value={standard}
              onValueChange={setStandard}
              disabled={isSubmitting}
            >
              <SelectTrigger
                data-ocid="add_book.standard_select"
                className="rounded-xl"
              >
                <SelectValue placeholder="Select a class…" />
              </SelectTrigger>
              <SelectContent>
                {STANDARDS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              data-ocid="add_book.description_textarea"
              placeholder="Brief description of this book…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              className="rounded-xl resize-none"
              rows={3}
            />
          </div>

          {/* Content Type */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Book Content Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={contentType}
              onValueChange={(v) => {
                setContentType(v as ContentType);
                setResourceUrl("");
                setPages([{ id: crypto.randomUUID(), content: "" }]);
              }}
              disabled={isSubmitting}
            >
              <SelectTrigger
                data-ocid="add_book.content_type_select"
                className="rounded-xl"
              >
                <SelectValue placeholder="Select content type…" />
              </SelectTrigger>
              <SelectContent>
                {CONTENT_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <span className="flex items-center gap-2">
                      {opt.icon}
                      {opt.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Helper hint */}
            {CONTENT_TYPE_OPTIONS.find((o) => o.value === contentType) && (
              <p className="text-xs text-muted-foreground">
                {
                  CONTENT_TYPE_OPTIONS.find((o) => o.value === contentType)
                    ?.desc
                }
              </p>
            )}
          </div>

          {/* Resource URL (for url/pdf/jpg) */}
          {isSingleResource && (
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">
                {contentType === "url"
                  ? "Web Page URL"
                  : contentType === "pdf"
                    ? "PDF File URL"
                    : "Image URL"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                data-ocid="add_book.resource_url_input"
                placeholder={
                  contentType === "url"
                    ? "https://example.com/page"
                    : contentType === "pdf"
                      ? "https://example.com/book.pdf"
                      : "https://example.com/image.jpg"
                }
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                disabled={isSubmitting}
                className="rounded-xl"
                type="url"
              />
            </div>
          )}

          {/* Pages section (for text / html) */}
          {!isSingleResource && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  Pages{" "}
                  <span className="text-muted-foreground font-normal">
                    ({pages.length} {pages.length === 1 ? "page" : "pages"})
                  </span>
                </Label>
                <button
                  type="button"
                  data-ocid="add_book.add_page_button"
                  onClick={addPage}
                  disabled={isSubmitting}
                  className="flex items-center gap-1 text-xs font-semibold text-brand-purple hover:text-brand-pink transition-colors disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Page
                </button>
              </div>

              <div className="space-y-3">
                {pages.map((page, idx) => (
                  <div key={page.id} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Page {idx + 1}
                      </span>
                      {idx > 0 && (
                        <button
                          type="button"
                          data-ocid={`add_book.page_remove_button.${idx + 1}`}
                          onClick={() => removePage(page.id)}
                          disabled={isSubmitting}
                          className="flex items-center gap-1 text-xs text-destructive hover:text-destructive/80 transition-colors disabled:opacity-50"
                          aria-label={`Remove page ${idx + 1}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </div>
                    <Textarea
                      data-ocid={`add_book.page_content.${idx + 1}`}
                      placeholder={
                        contentType === "html"
                          ? `<p>HTML content for page ${idx + 1}…</p>`
                          : `Content for page ${idx + 1}…`
                      }
                      value={page.content}
                      onChange={(e) => updatePage(page.id, e.target.value)}
                      disabled={isSubmitting}
                      className="rounded-xl resize-none text-sm font-mono"
                      rows={4}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Spacer */}
          <div className="h-1" />
        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-4 border-t border-border/60 flex-shrink-0 flex gap-2">
          <Button
            data-ocid="add_book.cancel_button"
            variant="outline"
            className="flex-1 rounded-xl"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            data-ocid="add_book.submit_button"
            className="flex-1 rounded-xl font-bold"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
              color: "white",
            }}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                Adding…
              </>
            ) : (
              "Add Book"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
