import { motion } from "motion/react";
import { useEffect } from "react";

interface SplashScreenProps {
  onDone: () => void;
}

export default function SplashScreen({ onDone }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2500);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-white relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-10 gradient-pink-purple -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-10 gradient-blue-cyan translate-x-1/2 translate-y-1/2" />
      <div className="absolute top-1/3 right-0 w-48 h-48 rounded-full opacity-8 gradient-green-teal translate-x-1/2" />

      <motion.div
        className="flex flex-col items-center gap-6 z-10"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {/* Logo */}
        <motion.div
          className="relative"
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{
            delay: 0.1,
            duration: 0.6,
            ease: [0.34, 1.56, 0.64, 1],
          }}
        >
          <div
            className="w-52 h-52 rounded-3xl shadow-2xl overflow-hidden bg-white flex items-center justify-center"
            style={{
              boxShadow: "0 20px 60px -10px oklch(0.56 0.22 340 / 0.3)",
            }}
          >
            <img
              src="/assets/uploads/Favicon-TB-1.png"
              alt="Tinkerboox"
              className="w-48 h-48 object-contain"
              draggable={false}
            />
          </div>
        </motion.div>

        {/* App name */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <h1
            className="text-5xl font-extrabold font-display tracking-tight"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285), oklch(0.58 0.2 240))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Tinkerboox
          </h1>
          <motion.p
            className="text-muted-foreground text-lg mt-2 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            Smart Interactive Books ✨
          </motion.p>
        </motion.div>

        {/* Loading dots */}
        <motion.div
          className="flex gap-2 mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: "oklch(0.56 0.22 340)" }}
              animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 0.9,
                repeat: Number.POSITIVE_INFINITY,
                delay: i * 0.2,
                ease: "easeInOut",
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
