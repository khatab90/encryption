import { motion } from "motion/react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { sanitizeHexInput } from "@/core/encoding";
import { KEY_HEX_LENGTH } from "@/core/params";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";

interface HexFieldProps {
  label: string;
  sublabel?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onGenerate?: () => void;
  onCopy?: () => void;
  copied?: boolean;
}

/** A 32-byte hex input with an optional generate/copy action and a fill indicator. */
export function HexField({ label, sublabel, value, onChange, placeholder, onGenerate, onCopy, copied = false }: HexFieldProps) {
  const { isDark } = useTheme();
  const isComplete = value.length === KEY_HEX_LENGTH;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold opacity-85">{label}</span>
          {sublabel && <span className="mr-1.5 text-xs opacity-50">({sublabel})</span>}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              disabled={!value}
              className={cn(
                "flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-colors border",
                !value
                  ? "opacity-30 cursor-not-allowed border-transparent"
                  : isDark
                    ? "border-slate-600 text-blue-400 hover:bg-blue-900/40"
                    : "border-blue-200 text-blue-600 hover:bg-blue-50",
              )}
            >
              {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "تم النسخ" : "نسخ"}</span>
            </button>
          )}
          {onGenerate && (
            <button
              type="button"
              onClick={onGenerate}
              className={cn(
                "flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-colors border",
                isDark
                  ? "border-blue-700 bg-blue-900/40 text-blue-300 hover:bg-blue-800/60"
                  : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100",
              )}
            >
              <RefreshCw className="h-3 w-3" />
              <span>توليد</span>
            </button>
          )}
        </div>
      </div>

      <input
        value={value}
        onChange={(e) => onChange(sanitizeHexInput(e.target.value, KEY_HEX_LENGTH))}
        placeholder={placeholder ?? "64 حرفاً Hex (32 بايت)"}
        dir="ltr"
        spellCheck={false}
        className={cn(
          "w-full px-3 py-2.5 rounded-xl border-2 font-mono text-xs transition-colors outline-none",
          isComplete
            ? isDark
              ? "border-green-600 bg-slate-800 text-slate-200"
              : "border-green-400 bg-white text-slate-800"
            : isDark
              ? "border-slate-700 bg-slate-800 text-slate-200 focus:border-blue-500"
              : "border-blue-100 bg-white text-slate-800 focus:border-blue-400",
        )}
      />

      {value.length > 0 && (
        <div className="flex items-center gap-2">
          <div className={cn("h-1 flex-1 rounded-full overflow-hidden", isDark ? "bg-slate-700" : "bg-slate-200")}>
            <motion.div
              className={cn("h-full rounded-full", isComplete ? "bg-green-500" : "bg-blue-500")}
              initial={false}
              animate={{ width: `${(value.length / KEY_HEX_LENGTH) * 100}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <span className={cn("text-xs font-mono shrink-0", isComplete ? "text-green-500" : "opacity-55")}>
            {value.length}/{KEY_HEX_LENGTH}
          </span>
        </div>
      )}
    </div>
  );
}
