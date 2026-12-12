import { AnimatePresence, motion } from "motion/react";
import { Handshake, Lock, Maximize, Minimize, Moon, ShieldCheck, Sun, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectInfoSheet } from "@/features/project-info/ProjectInfoSheet";
import type { OperationMode } from "@/features/cipher/types";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { EASE_OUT, iconSpin } from "@/lib/motion";

interface ToolbarProps {
  mode: OperationMode;
  onModeChange: (mode: OperationMode) => void;
  isKeyExchanged: boolean;
  onKeyExchangeClick: () => void;
  isFullScreen: boolean;
  onToggleFullScreen: () => void;
}

export function Toolbar({
  mode,
  onModeChange,
  isKeyExchanged,
  onKeyExchangeClick,
  isFullScreen,
  onToggleFullScreen,
}: ToolbarProps) {
  const { isDark, toggle } = useTheme();

  const modeButton = (target: OperationMode) => {
    const active = mode === target;
    const isEncrypt = target === "encrypt";
    const Icon = isEncrypt ? Lock : Unlock;
    return (
      <div>
        <Button
          type="button"
          onClick={() => onModeChange(target)}
          className={cn(
            "rounded-xl px-10 py-4 h-auto transition-colors duration-300 shadow-lg",
            active
              ? isEncrypt
                ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-700 text-white shadow-blue-500/30 ring-2 ring-blue-400/30"
                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-600 text-white shadow-emerald-500/30 ring-2 ring-emerald-400/30"
              : isDark
                ? "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/8"
                : "bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 border border-slate-200",
          )}
        >
          <Icon className="h-5 w-5" />
          <span className="text-base">{isEncrypt ? "التشفير" : "فك التشفير"}</span>
        </Button>
      </div>
    );
  };

  return (
    <motion.div
      className={cn(
        "px-8 py-3 border-b shrink-0",
        isDark
          ? "border-white/5 shadow-[0_1px_0_rgba(99,102,241,0.08)]"
          : "border-blue-100 shadow-[0_2px_12px_rgba(59,130,246,0.07)]",
      )}
      style={{ background: isDark ? "rgba(8,16,32,0.96)" : "rgba(255,255,255,0.97)" }}
    >
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ProjectInfoSheet />
          <div>
            <Button
              type="button"
              onClick={toggle}
              title={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
              className={cn(
                "rounded-xl px-4 py-4 h-auto transition-colors duration-300 shadow-lg hover:shadow-xl",
                isDark
                  ? "bg-gradient-to-br from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-900 shadow-amber-500/20"
                  : "bg-gradient-to-br from-slate-700 to-slate-900 hover:from-slate-600 hover:to-slate-800 text-white shadow-slate-500/20",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? "sun" : "moon"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="flex"
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
          <div>
            <Button
              type="button"
              onClick={onToggleFullScreen}
              title={isFullScreen ? "الخروج من ملء الشاشة (F11)" : "ملء الشاشة (F11)"}
              className={cn(
                "rounded-xl px-4 py-4 h-auto transition-colors duration-300 shadow-lg hover:shadow-xl",
                isDark
                  ? "bg-white/8 hover:bg-white/14 text-white border border-white/10"
                  : "bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 shadow-blue-200/40",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isFullScreen ? "min" : "max"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex"
                >
                  {isFullScreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </div>

        <div className="flex gap-4">
          <div>
            <Button
              type="button"
              onClick={onKeyExchangeClick}
              title={isKeyExchanged ? "إلغاء تفعيل Diffie-Hellman" : "تفعيل التبادل الآمن للمفتاح"}
              className={cn(
                "rounded-xl px-4 py-4 h-auto transition-colors duration-300 shadow-lg hover:shadow-xl",
                isKeyExchanged
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-red-500 hover:to-rose-500 text-white ring-2 ring-emerald-400/60 shadow-emerald-500/20"
                  : isDark
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-violet-900/30"
                    : "bg-gradient-to-br from-indigo-50 to-violet-100 hover:from-indigo-100 hover:to-violet-200 text-indigo-700 border border-indigo-200/80 shadow-indigo-200/50",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isKeyExchanged ? (
                  <motion.span key="dh-on" {...iconSpin} className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5" />
                    <span className="text-xs">DH مفعّل</span>
                  </motion.span>
                ) : (
                  <motion.span key="dh-off" {...iconSpin} className="flex">
                    <Handshake className="h-5 w-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>
          {modeButton("encrypt")}
          {modeButton("decrypt")}
        </div>
      </div>
    </motion.div>
  );
}
