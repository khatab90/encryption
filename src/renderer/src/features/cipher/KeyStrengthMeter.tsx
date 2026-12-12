import { AnimatePresence, motion } from "motion/react";
import { CircleCheck } from "lucide-react";
import { KEY_HEX_LENGTH } from "@/core/params";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { POP } from "@/lib/motion";

interface Strength {
  label: string;
  percentage: number;
  barClass: string;
  textClass: string;
  complete: boolean;
}

/** The meter reflects how much of the required 256-bit key has been provided. */
function assess(key: string): Strength {
  const len = key.length;
  const percentage = Math.round((len / KEY_HEX_LENGTH) * 100);
  if (!/^[0-9a-fA-F]*$/.test(key))
    return { label: "صيغة غير صحيحة", percentage: 10, barClass: "bg-red-500", textClass: "text-red-500", complete: false };
  if (len < 16) return { label: "ضعيف جداً", percentage, barClass: "bg-red-500", textClass: "text-red-500", complete: false };
  if (len < 32) return { label: "ضعيف", percentage, barClass: "bg-orange-500", textClass: "text-orange-500", complete: false };
  if (len < 48) return { label: "متوسط", percentage, barClass: "bg-yellow-500", textClass: "text-yellow-500", complete: false };
  if (len < KEY_HEX_LENGTH)
    return { label: "جيد", percentage, barClass: "bg-blue-500", textClass: "text-blue-500", complete: false };
  return { label: "ممتاز", percentage: 100, barClass: "bg-emerald-500", textClass: "text-emerald-500", complete: true };
}

export function KeyStrengthMeter({ keyValue }: { keyValue: string }) {
  const { isDark } = useTheme();
  const s = assess(keyValue);

  return (
    <AnimatePresence initial={false}>
      {keyValue && (
        <motion.div
          key="meter"
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: "auto", marginTop: 6 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className={cn("h-1.5 rounded-full overflow-hidden", isDark ? "bg-white/8" : "bg-slate-100")}>
            <motion.div
              className={cn("h-full rounded-full", s.barClass)}
              initial={false}
              animate={{ width: `${s.percentage}%` }}
              transition={{ type: "spring", stiffness: 180, damping: 22 }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <motion.span
              key={s.label}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn("text-xs", s.textClass)}
            >
              {s.label}
            </motion.span>
            <div className="flex items-center gap-2">
              {s.complete && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={POP}
                  className="text-xs text-emerald-500 flex items-center gap-1"
                >
                  <CircleCheck className="h-3 w-3" />
                  256 بت
                </motion.span>
              )}
              <span className={cn("text-xs font-mono", isDark ? "text-slate-500" : "text-slate-400")}>
                {keyValue.length}/{KEY_HEX_LENGTH}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
