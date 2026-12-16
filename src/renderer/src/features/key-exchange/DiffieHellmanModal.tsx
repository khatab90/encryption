import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Check, Copy, Key, Lock, RefreshCw, X as CloseIcon } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { computePublicKey, computeSharedKey, generateBase, generatePrime, generatePrivateKey } from "@/core/diffie-hellman";
import { toErrorMessage } from "@/core/errors";
import { useCopy } from "@/hooks/useCopy";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { APPEAR } from "@/lib/motion";
import { HexField } from "./HexField";

interface DiffieHellmanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSharedKey: (key: string) => void;
}

export function DiffieHellmanModal({ isOpen, onClose, onSharedKey }: DiffieHellmanModalProps) {
  const { isDark } = useTheme();
  const { copiedId, copy } = useCopy();
  const [p, setP] = useState("");
  const [a, setA] = useState("");
  const [x, setX] = useState("");
  const [yReceived, setYReceived] = useState("");
  const [y, setY] = useState("");
  const [yError, setYError] = useState("");
  const [isCalculating, setIsCalculating] = useState(false);

  // Y = a^X mod p, recomputed shortly after the user stops typing.
  useEffect(() => {
    if (!p || !a || !x) {
      setY("");
      setYError("");
      setIsCalculating(false);
      return;
    }
    setIsCalculating(true);
    const timer = window.setTimeout(() => {
      try {
        setY(computePublicKey({ p, a, x }));
        setYError("");
      } catch (error) {
        setY("");
        setYError(toErrorMessage(error));
      } finally {
        setIsCalculating(false);
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [p, a, x]);

  const withPrime = (action: (prime: string) => void) => {
    if (!p) return void toast.error("ولّد أو أدخل الرقم الأولي p أولاً");
    try {
      action(p);
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  const handleGenerateFinalKey = () => {
    try {
      const k = computeSharedKey({ p, a, x }, yReceived);
      onSharedKey(k);
      onClose();
      toast.success("تم إنشاء مفتاح التشفير المشترك وتطبيقه");
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  const isFormValid = !!(p && a && x && yReceived);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "w-[95vw] sm:max-w-[76rem] max-h-[94vh] flex flex-col gap-0 p-0 overflow-hidden rounded-3xl border-none shadow-2xl [&>button]:hidden",
          isDark ? "bg-[#070e1c] text-white" : "bg-white text-slate-900",
        )}
        style={{
          boxShadow: isDark
            ? "0 25px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.15)"
            : "0 25px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(59,130,246,0.1)",
        }}
        dir="rtl"
      >
        <DialogDescription className="sr-only">أدخل معاملات التبادل والمفاتيح العامة لإنشاء مفتاح تشفير مشترك.</DialogDescription>

        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 relative overflow-hidden shrink-0"
          style={{
            background: isDark
              ? "linear-gradient(135deg, #0c1d45 0%, #12266a 50%, #0d2050 100%)"
              : "linear-gradient(135deg, #1a3a8f 0%, #1e40af 50%, #1d4ed8 100%)",
          }}
        >
          <div className="header-grid absolute inset-0 pointer-events-none opacity-60" />
          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2 rounded-xl bg-white/15">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <DialogTitle className="text-white tracking-wide text-[1.05rem]">التبادل الآمن للمفاتيح — Diffie-Hellman</DialogTitle>
          </div>
          <div className="relative z-10">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            >
              <CloseIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Formula banner */}
        <div
          className={cn(
            "mx-5 mt-4 px-4 py-3 rounded-xl text-xs shrink-0",
            isDark
              ? "bg-indigo-950/50 border border-indigo-700/30 text-indigo-300"
              : "bg-blue-50 border border-blue-200/80 text-blue-700",
          )}
        >
          <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1.5">
            <span>
              مفتاحي العام:{" "}
              <code dir="ltr" className="font-mono bg-black/10 px-1 rounded">
                Y = a^X mod p
              </code>
            </span>
            <span className="opacity-50">|</span>
            <span>
              المفتاح المشترك:{" "}
              <code dir="ltr" className="font-mono bg-black/10 px-1 rounded">
                K = Y′^X mod p
              </code>
            </span>
            <span className="opacity-50">|</span>
            <span className="opacity-70">
              كل القيم: 32 بايت <bdi>(Hex)</bdi>
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 grid grid-cols-2 gap-4 items-stretch overflow-y-auto flex-1 min-h-0">
          {/* Column 1: shared parameters + my private key */}
          <div className="flex flex-col gap-4">
            <SectionCard title="المعاملات العامة المشتركة" icon={<ArrowLeftRight className="h-4 w-4" />}>
              <HexField
                label="الرقم الأولي (p)"
                sublabel="32 بايت"
                value={p}
                onChange={setP}
                placeholder="عدد أولي آمن — اضغط توليد"
                onGenerate={() => setP(generatePrime())}
              />
              <HexField
                label="الجذر الأولي (a)"
                sublabel="32 بايت"
                value={a}
                onChange={setA}
                placeholder="مولِّد للزمرة — اضغط توليد بعد p"
                onGenerate={() => withPrime((prime) => setA(generateBase(prime)))}
              />
            </SectionCard>

            <SectionCard title="مفتاحي الخاص السري" icon={<Lock className="h-4 w-4" />}>
              <HexField
                label="المفتاح السري (X)"
                sublabel="32 بايت — لا تشاركه أحداً"
                value={x}
                onChange={setX}
                placeholder="أدخل مفتاحك السري (Hex) أو اضغط توليد"
                onGenerate={() => withPrime((prime) => setX(generatePrivateKey(prime)))}
              />
            </SectionCard>
          </div>

          {/* Column 2: exchange of public keys + final action */}
          <div className="flex flex-col gap-4">
            <SectionCard title="تبادل المفاتيح العامة" grow icon={<Key className="h-4 w-4" />}>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold opacity-85">مفتاحي العام (Y)</span>
                    <span className="mr-1.5 text-xs opacity-50">— أرسله للطرف الآخر</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AnimatePresence>
                      {isCalculating && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.6 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-1 text-xs"
                        >
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>يحسب…</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button
                      type="button"
                      onClick={() => void copy(y, "y")}
                      disabled={!y}
                      className={cn(
                        "flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-colors border",
                        !y
                          ? "opacity-30 cursor-not-allowed border-transparent"
                          : isDark
                            ? "border-slate-600 text-blue-400 hover:bg-blue-900/40"
                            : "border-blue-200 text-blue-600 hover:bg-blue-50",
                      )}
                    >
                      {copiedId === "y" ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === "y" ? "تم النسخ" : "نسخ"}</span>
                    </button>
                  </div>
                </div>
                <div
                  className={cn(
                    "px-3 py-2.5 rounded-xl border-2 min-h-12 flex items-center font-mono text-xs break-all",
                    y && "justify-end",
                    y
                      ? isDark
                        ? "border-green-700/70 bg-slate-900/60 text-green-400"
                        : "border-green-300 bg-green-50/50 text-slate-700"
                      : yError
                        ? isDark
                          ? "border-red-800/60 bg-red-950/20 text-red-400"
                          : "border-red-200 bg-red-50 text-red-600"
                        : isDark
                          ? "border-slate-700/80 bg-slate-900/40 text-slate-500"
                          : "border-slate-200 bg-slate-50 text-slate-400",
                  )}
                >
                  <AnimatePresence mode="wait">
                    {y ? (
                      <motion.span
                        key={y.slice(0, 8)}
                        dir="ltr"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        {y}
                      </motion.span>
                    ) : (
                      <span className="font-sans">{yError || "سيُحسب تلقائياً بعد إدخال p و a و X"}</span>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className={cn("flex items-center gap-3 py-1", isDark ? "text-slate-600" : "text-slate-300")}>
                <div className="flex-1 h-px bg-current opacity-40" />
                <span className="text-xs opacity-60">أدخل مفتاح الطرف الآخر</span>
                <div className="flex-1 h-px bg-current opacity-40" />
              </div>

              <HexField
                label="المفتاح العام المستلَم (Y′)"
                sublabel="من الطرف الآخر"
                value={yReceived}
                onChange={setYReceived}
                placeholder="الصق مفتاح الطرف الآخر هنا (Hex)"
              />
            </SectionCard>

            <button
              type="button"
              onClick={handleGenerateFinalKey}
              disabled={!isFormValid}
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl transition-colors duration-300 shadow-lg text-white disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500"
            >
              <Key className="h-5 w-5" />
              <span className="text-sm font-semibold">إنشاء المفتاح المشترك (K) وتطبيقه على التشفير</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SectionCard({
  title,
  icon,
  children,
  grow = false,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  grow?: boolean;
}) {
  const { isDark } = useTheme();
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={APPEAR}
      className={cn(
        "rounded-2xl border overflow-hidden",
        grow && "flex-1 flex flex-col",
        isDark ? "border-white/8 bg-white/3" : "border-blue-100/80 bg-white",
      )}
      style={isDark ? { boxShadow: "0 2px 16px rgba(0,0,0,0.3)" } : { boxShadow: "0 2px 12px rgba(59,130,246,0.06)" }}
    >
      <div
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 border-b",
          isDark ? "border-white/6 text-slate-300" : "border-blue-100/80 text-blue-700",
        )}
        style={{
          background: isDark
            ? "linear-gradient(90deg, rgba(99,102,241,0.08) 0%, rgba(59,130,246,0.04) 100%)"
            : "linear-gradient(90deg, rgba(59,130,246,0.06) 0%, rgba(99,102,241,0.03) 100%)",
        }}
      >
        <span className="opacity-80">{icon}</span>
        <span className="text-sm font-semibold tracking-wide">{title}</span>
      </div>
      <div className={cn("p-4 space-y-4", grow && "flex-1 flex flex-col justify-center")}>{children}</div>
    </motion.div>
  );
}
