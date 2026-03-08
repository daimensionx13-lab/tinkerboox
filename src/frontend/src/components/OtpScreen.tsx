import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { backendInterface } from "../backend.d";

const OTP_POSITIONS = [
  "pos-0",
  "pos-1",
  "pos-2",
  "pos-3",
  "pos-4",
  "pos-5",
] as const;

interface OtpScreenProps {
  actor: backendInterface | null;
  mobileNumber: string;
  onVerified: () => void;
  onBack: () => void;
}

export default function OtpScreen({
  actor,
  mobileNumber,
  onVerified,
  onBack,
}: OtpScreenProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((v) => v - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleChange = (idx: number, value: string) => {
    const char = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[idx] = char;
    setOtp(newOtp);
    if (char && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const otpStr = otp.join("");
    if (otpStr.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }
    if (!actor) {
      toast.error("Connecting to server… please try again.");
      return;
    }
    setIsVerifying(true);
    try {
      const success = await actor.verifyOTP(mobileNumber, otpStr);
      if (success) {
        toast.success("OTP verified! ✅");
        await onVerified();
      } else {
        toast.error("Invalid OTP. Please try again.");
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    } catch (e) {
      console.error(e);
      toast.error("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!actor || resendTimer > 0) return;
    setIsResending(true);
    try {
      const newOtpCode = await actor.generateOTP(mobileNumber);
      setDemoOtp(newOtpCode);
      toast.success(`OTP resent! Demo OTP: ${newOtpCode}`, { duration: 10000 });
      setResendTimer(30);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (e) {
      console.error(e);
      toast.error("Failed to resend OTP.");
    } finally {
      setIsResending(false);
    }
  };

  const maskedMobile = mobileNumber
    ? `+91 ${mobileNumber.slice(0, 2)}******${mobileNumber.slice(-2)}`
    : "";

  return (
    <div className="min-h-dvh flex flex-col gradient-app-bg">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-safe py-4">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold font-display text-foreground">
            Verify OTP
          </h1>
          <p className="text-xs text-muted-foreground">
            Enter the code sent to your phone
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start px-4 pb-8 pt-4">
        <motion.div
          className="bg-white rounded-3xl p-7 shadow-md w-full card-float"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Icon */}
          <div className="flex flex-col items-center mb-6">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
              }}
            >
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <p className="text-muted-foreground text-sm text-center">
              We sent a 6-digit code to
            </p>
            <p className="font-bold text-foreground text-base">
              {maskedMobile}
            </p>
          </div>

          {/* OTP boxes */}
          <div
            data-ocid="otp.input"
            className="flex gap-2 justify-center mb-6"
            onPaste={handlePaste}
          >
            {otp.map((digit, idx) => (
              <input
                key={OTP_POSITIONS[idx]}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 text-center text-xl font-extrabold rounded-xl border-2 border-border bg-white focus:outline-none focus:border-brand-pink transition-colors"
                style={{
                  borderColor: digit ? "oklch(0.56 0.22 340)" : undefined,
                  boxShadow: digit
                    ? "0 0 0 3px oklch(0.56 0.22 340 / 0.15)"
                    : undefined,
                }}
                aria-label={`OTP digit ${idx + 1}`}
              />
            ))}
          </div>

          {/* Demo OTP notice */}
          {demoOtp && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2 mb-4 text-center">
              <p className="text-xs text-yellow-700">
                📱 Demo OTP:{" "}
                <span className="font-bold text-lg tracking-widest">
                  {demoOtp}
                </span>
              </p>
            </div>
          )}

          {/* Verify button */}
          <Button
            data-ocid="otp.verify_button"
            className="w-full h-13 rounded-2xl text-base font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
            }}
            onClick={handleVerify}
            disabled={isVerifying || otp.join("").length < 6}
          >
            {isVerifying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying…
              </>
            ) : (
              "Verify OTP ✓"
            )}
          </Button>

          {/* Resend */}
          <div className="text-center mt-4">
            <span className="text-muted-foreground text-sm">
              Didn't receive the code?{" "}
            </span>
            {resendTimer > 0 ? (
              <span className="text-muted-foreground text-sm font-medium">
                Resend in {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                data-ocid="otp.resend_button"
                onClick={handleResend}
                disabled={isResending}
                className="text-brand-pink font-semibold text-sm hover:underline disabled:opacity-50"
              >
                {isResending ? "Resending…" : "Resend OTP"}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
