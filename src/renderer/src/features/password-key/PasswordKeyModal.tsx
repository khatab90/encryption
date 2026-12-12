import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { randomHex } from "@/core/encoding";
import { toErrorMessage } from "@/core/errors";
import { PBKDF2_ITERATIONS, deriveKeyFromPassword } from "@/core/kdf";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { fieldClass } from "@/lib/styles";
import { APPEAR, appear, POP } from "@/lib/motion";

interface PasswordKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyKey: (key: string) => void;
}

const DEFAULT_SALT = "MustansiriyahUniversity2024";

export function PasswordKeyModal({ isOpen, onClose, onApplyKey }: PasswordKeyModalProps) {
  const { isDark } = useTheme();
  const [password, setPassword] = useState("");
  const [salt, setSalt] = useState(DEFAULT_SALT);
  const [showPassword, setShowPassword] = useState(false);
  const [derivedKey, setDerivedKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setPassword("");
    setDerivedKey("");
    setError("");
    setShowPassword(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleDerive = async () => {
    if (!password) return setError("الرجاء إدخال كلمة المرور");
    if (!salt.trim()) return setError("الرجاء إدخال الـ Salt");
    setError("");
    setIsLoading(true);
    try {
      setDerivedKey(await deriveKeyFromPassword(password, salt));
    } catch (e) {
      setError(`فشل اشتقاق المفتاح: ${toErrorMessage(e)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!derivedKey) return;
    onApplyKey(derivedKey);
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        dir="rtl"
        className={cn(
          "max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border p-0 gap-0 [&>button]:text-white [&>button]:right-auto [&>button]:left-4 [&>button]:hover:bg-white/15",
          isDark ? "bg-[#070e1c] border-white/8" : "bg-[#f7f9ff] border-blue-100",
        )}
        style={{
          boxShadow: isDark
            ? "0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.12)"
            : "0 30px 80px rgba(0,0,0,0.15), 0 0 0 1px rgba(59,130,246,0.08)",
        }}
      >
        <div
          className="relative overflow-hidden px-6 pt-5 pb-4"
          style={{ background: "linear-gradient(135deg, #0c1d45 0%, #1e40af 50%, #1a3a8f 100%)" }}
        >
          <div className="header-grid absolute inset-0 pointer-events-none opacity-50" />
          <div className="relative z-10 flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={APPEAR}
              className="p-2 rounded-xl bg-white/15"
            >
              <KeyRound className="h-5 w-5 text-white" />
            </motion.div>
            <div>
              <DialogTitle className="text-white text-base">اشتقاق مفتاح من كلمة مرور</DialogTitle>
              <DialogDescription className="text-blue-200/70 text-xs mt-0.5">
                <bdi dir="ltr">PBKDF2 · SHA-256 · {PBKDF2_ITERATIONS.toLocaleString("en-US")}</bdi> تكرار
              </DialogDescription>
            </div>
          </div>
        </div>

        <form
          className="p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void handleDerive();
          }}
        >
          <div className="space-y-2">
            <label className={cn("text-sm", isDark ? "text-slate-300" : "text-slate-700")}>كلمة المرور</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                autoFocus
                onChange={(e) => {
                  setPassword(e.target.value);
                  setDerivedKey("");
                }}
                placeholder="أدخل كلمة المرور السرية..."
                className={cn("rounded-xl h-11 pl-10", fieldClass(isDark))}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                className={cn(
                  "absolute left-3 top-1/2 -translate-y-1/2 transition-colors",
                  isDark ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600",
                )}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={cn("text-sm", isDark ? "text-slate-300" : "text-slate-700")}>Salt (ملح التشفير)</label>
              <button
                type="button"
                onClick={() => {
                  setSalt(randomHex(16));
                  setDerivedKey("");
                }}
                className={cn(
                  "text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-colors",
                  isDark
                    ? "text-blue-400 hover:bg-blue-900/20 border border-blue-800/40"
                    : "text-blue-600 hover:bg-blue-50 border border-blue-200",
                )}
              >
                <RefreshCw className="h-3 w-3" />
                عشوائي
              </button>
            </div>
            <Input
              value={salt}
              onChange={(e) => {
                setSalt(e.target.value);
                setDerivedKey("");
              }}
              placeholder="أدخل الـ Salt..."
              dir="ltr"
              spellCheck={false}
              className={cn("rounded-xl h-11 font-mono text-sm", fieldClass(isDark))}
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm overflow-hidden",
                  isDark ? "bg-red-950/30 border-red-800/40 text-red-400" : "bg-red-50 border-red-200 text-red-600",
                )}
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={appear(0.06)}>
            <Button
              type="submit"
              disabled={isLoading || !password}
              className="w-full rounded-xl py-3 h-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/20 transition-colors duration-300 disabled:opacity-50"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isLoading ? "loading" : "idle"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  {isLoading ? "جاري الاشتقاق..." : "اشتقاق المفتاح"}
                </motion.span>
              </AnimatePresence>
            </Button>
          </motion.div>

          <AnimatePresence>
            {derivedKey && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={APPEAR}
                className={cn(
                  "rounded-xl border-2 p-4 space-y-3",
                  isDark ? "border-emerald-700/40 bg-emerald-950/20" : "border-emerald-200 bg-emerald-50",
                )}
              >
                <div className="flex items-center gap-2">
                  <motion.span className="flex" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={POP}>
                    <ShieldCheck className={cn("h-4 w-4", isDark ? "text-emerald-400" : "text-emerald-600")} />
                  </motion.span>
                  <span className={cn("text-sm", isDark ? "text-emerald-400" : "text-emerald-700")}>
                    المفتاح المشتق <span className="opacity-60 text-xs">(32 بايت)</span>
                  </span>
                </div>
                <p
                  dir="ltr"
                  className={cn("font-mono text-xs break-all leading-relaxed", isDark ? "text-slate-300" : "text-slate-700")}
                >
                  {derivedKey}
                </p>
                <div>
                  <Button
                    type="button"
                    onClick={handleApply}
                    className="w-full rounded-xl py-2.5 h-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20 transition-colors duration-300"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    تطبيق المفتاح
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={appear(0.1)}
            className={cn(
              "rounded-xl px-4 py-3 border text-xs leading-relaxed",
              isDark ? "bg-amber-950/20 border-amber-800/30 text-amber-300/80" : "bg-amber-50 border-amber-200 text-amber-700",
            )}
          >
            يستخدم معيار <bdi>PBKDF2</bdi> مع <bdi>SHA-256</bdi> و {PBKDF2_ITERATIONS.toLocaleString("en-US")} تكرار لتحويل كلمة
            المرور إلى مفتاح تشفير بحجم 256 بت. نفس كلمة المرور ونفس الـ Salt يعطيان دائماً نفس المفتاح.
          </motion.div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
