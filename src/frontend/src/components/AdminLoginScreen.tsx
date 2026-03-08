import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { backendInterface } from "../backend.d";

interface AdminLoginScreenProps {
  actor: backendInterface | null;
  onBack: () => void;
  onLoginSuccess: () => void;
}

const ADMIN_PASSPHRASE = "tinkerboox@admin123";

export default function AdminLoginScreen({
  actor: _actor,
  onBack,
  onLoginSuccess,
}: AdminLoginScreenProps) {
  const [passphrase, setPassphrase] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!passphrase.trim()) {
      toast.error("Please enter the admin passphrase");
      return;
    }

    if (passphrase !== ADMIN_PASSPHRASE) {
      toast.error("Incorrect passphrase");
      return;
    }

    setIsLoading(true);
    try {
      toast.success("Welcome, Admin! 🛡️");
      onLoginSuccess();
    } catch (e) {
      console.error(e);
      toast.error("Authentication failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col gradient-app-bg">
      {/* Back button */}
      <motion.div
        className="px-4 pt-5"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <button
          type="button"
          data-ocid="admin_login.back_button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
          disabled={isLoading}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </motion.div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-10">
        {/* Logo + admin badge */}
        <motion.div
          className="flex flex-col items-center gap-4 mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative">
            <img
              src="/assets/uploads/Favicon-TB-1.png"
              alt="Tinkerboox"
              className="w-16 h-16 object-contain rounded-2xl shadow-lg"
              draggable={false}
            />
            <div
              className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
              }}
            >
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          <div className="text-center">
            <h1
              className="text-2xl font-extrabold font-display mb-1"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Admin Login
            </h1>
            <p className="text-muted-foreground text-sm">
              Authorized personnel only
            </p>
          </div>
        </motion.div>

        {/* Login card */}
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="bg-white rounded-3xl shadow-lg p-6 space-y-5">
            {/* Security notice */}
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-secondary/60">
              <Shield className="w-4 h-4 text-brand-purple mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                This area is restricted to administrators. Your access will be
                verified.
              </p>
            </div>

            {/* Passphrase field */}
            <div className="space-y-2">
              <Label
                htmlFor="admin-passphrase"
                className="text-sm font-semibold text-foreground"
              >
                Admin Passphrase
              </Label>
              <div className="relative">
                <Input
                  id="admin-passphrase"
                  data-ocid="admin_login.input"
                  type={showPass ? "text" : "password"}
                  placeholder="Enter passphrase…"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleLogin();
                  }}
                  disabled={isLoading}
                  className="rounded-xl pr-11 text-sm"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                  aria-label={showPass ? "Hide passphrase" : "Show passphrase"}
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login button */}
            <Button
              data-ocid="admin_login.primary_button"
              className="w-full rounded-xl h-11 font-bold text-base"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
                color: "white",
              }}
              onClick={handleLogin}
              disabled={isLoading || !passphrase.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Verifying…
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Login as Admin
                </>
              )}
            </Button>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.p
          className="text-xs text-muted-foreground text-center mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </motion.p>
      </div>
    </div>
  );
}
