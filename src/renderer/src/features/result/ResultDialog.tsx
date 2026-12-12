import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check, Copy, Download, FileText, ImageIcon, Lock, PackageOpen, ShieldCheck, Unlock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CipherResult } from "@/features/cipher/types";
import { buildSession } from "@/features/session/session-file";
import { useCopy } from "@/hooks/useCopy";
import { saveText } from "@/services/platform";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { formatBytes, mutedTextClass } from "@/lib/styles";
import { appear, POP } from "@/lib/motion";

interface ResultDialogProps {
  result: CipherResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

const KIND_TITLE = { text: "النص الناتج", image: "الصورة الناتجة", file: "الملف الناتج" } as const;

export function ResultDialog({ result, open, onOpenChange, onSave }: ResultDialogProps) {
  const { isDark } = useTheme();
  const { copiedId, copy } = useCopy();
  const exporting = useRef(false);
  if (!result) return null;

  const isEncrypt = result.mode === "encrypt";
  const accentButton = isEncrypt
    ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/20"
    : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/20";
  const cardClass = cn(
    "rounded-xl border-2 flex flex-col overflow-hidden min-h-0",
    isDark
      ? "bg-[#080f1e] border-white/8 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
      : "bg-white border-blue-100 shadow-[0_4px_16px_rgba(59,130,246,0.07)]",
  );
  const cardHeaderClass = cn(
    "px-4 py-3 border-b flex items-center gap-2 shrink-0",
    isDark ? "border-white/6 bg-white/3" : "border-blue-50 bg-blue-600/5",
  );
  const badgeClass = cn("p-1.5 rounded-lg", isEncrypt ? "bg-blue-600/20 text-blue-500" : "bg-emerald-600/20 text-emerald-500");

  const exportSession = async () => {
    if (exporting.current) return;
    exporting.current = true;
    const data = buildSession({
      encryptionKey: result.key,
      nonce: result.nonce,
      authTag: result.tag ?? "",
      associatedData: result.associatedData,
      operationMode: result.mode,
      activeTab: result.kind,
      fileName: result.fileName,
    });
    try {
      const outcome = await saveText(`chacha20_session_${Date.now()}.json`, JSON.stringify(data, null, 2), [
        { name: "Session (*.json)", extensions: ["json"] },
      ]);
      if (outcome.status === "saved") toast.success("تم تصدير الجلسة");
      else if (outcome.status === "error") toast.error(`فشل التصدير: ${outcome.message}`);
    } catch (error) {
      toast.error(`فشل التصدير: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      exporting.current = false;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "max-w-[92vw] sm:max-w-[92vw] h-[88vh] rounded-2xl border overflow-hidden flex flex-col gap-0 p-0 [&>button]:text-white [&>button]:hover:bg-white/15",
          isDark ? "bg-[#070e1c] border-white/8" : "bg-[#f7f9ff] border-blue-100",
        )}
        style={{
          boxShadow: isDark
            ? "0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.12)"
            : "0 30px 80px rgba(0,0,0,0.15), 0 0 0 1px rgba(59,130,246,0.08)",
        }}
      >
        {/* Header */}
        <div
          className="relative overflow-hidden shrink-0"
          style={{
            background: isEncrypt
              ? "linear-gradient(135deg, #0c1d45 0%, #1e40af 50%, #1a3a8f 100%)"
              : "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)",
          }}
        >
          <div className="header-grid absolute inset-0 pointer-events-none opacity-50" />
          <DialogHeader className="px-6 pt-5 pb-4 relative z-10">
            <DialogTitle className="text-xl text-white flex items-center justify-center gap-2.5 mb-1">
              <motion.span
                className="p-1.5 rounded-lg bg-white/15"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={appear(0.05)}
              >
                {isEncrypt ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
              </motion.span>
              <span>{isEncrypt ? "نتيجة التشفير" : "نتيجة فك التشفير"}</span>
              <SuccessCheck />
            </DialogTitle>
            <DialogDescription dir="rtl" className="text-center sm:text-center text-sm text-white/70">
              {isEncrypt
                ? "تمت عملية التشفير بنجاح — احفظ المفتاح والـ Nonce والـ Tag"
                : "تم التحقق من سلامة البيانات وفك التشفير بنجاح"}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="grid grid-cols-2 gap-5 flex-1 min-h-0 p-5">
          {/* Result */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={appear(0.05)} className={cardClass}>
            <div className={cardHeaderClass}>
              <div className={badgeClass}>
                {result.kind === "image" ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
              </div>
              <h2 className={cn("text-base", isDark ? "text-slate-200" : "text-slate-700")}>{KIND_TITLE[result.kind]}</h2>
            </div>

            <div className="p-5 flex-1 flex flex-col min-h-0 gap-4">
              {result.kind === "text" ? (
                <>
                  <Textarea
                    value={result.text ?? ""}
                    readOnly
                    dir={isEncrypt ? "ltr" : "auto"}
                    className={cn(
                      "rounded-xl flex-1 resize-none font-mono text-sm min-h-0",
                      isDark
                        ? "border-2 border-white/8 bg-black/30 text-slate-200"
                        : "border-2 border-slate-100 bg-slate-50 text-slate-800",
                    )}
                  />
                  <div>
                    <Button
                      onClick={() => void copy(result.text ?? "", "text")}
                      className={cn(
                        "rounded-xl py-3 h-auto w-full text-white shadow-lg transition-colors duration-300",
                        copiedId === "text"
                          ? "bg-gradient-to-r from-green-600 to-emerald-600 shadow-emerald-500/20"
                          : accentButton,
                      )}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={copiedId === "text" ? "copied" : "copy"}
                          className="flex items-center justify-center gap-2"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          {copiedId === "text" ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                          {copiedId === "text" ? "تم النسخ!" : "نسخ النص"}
                        </motion.span>
                      </AnimatePresence>
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  {result.imageUrl ? (
                    <div
                      className={cn(
                        "rounded-xl border-2 flex-1 flex items-center justify-center overflow-hidden min-h-0 p-2",
                        isDark ? "border-white/8 bg-black/20" : "border-slate-100 bg-slate-50",
                      )}
                    >
                      <motion.img
                        src={result.imageUrl}
                        alt=""
                        className="max-w-full max-h-full object-contain rounded-lg"
                        draggable={false}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={appear(0.08)}
                      />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "rounded-xl border-2 p-5",
                        isDark ? "border-white/8 bg-black/20" : "border-slate-100 bg-slate-50",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <motion.div
                          className={cn(
                            "w-14 h-14 rounded-xl flex items-center justify-center shrink-0",
                            isEncrypt ? "bg-blue-600" : "bg-emerald-600",
                          )}
                          style={{ boxShadow: isEncrypt ? "0 4px 16px rgba(37,99,235,0.4)" : "0 4px 16px rgba(16,185,129,0.4)" }}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={appear(0.1)}
                        >
                          {isEncrypt ? <Lock className="h-7 w-7 text-white" /> : <FileText className="h-7 w-7 text-white" />}
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-sm mb-1", mutedTextClass(isDark))}>الملف الناتج:</p>
                          <p
                            className={cn("truncate", isDark ? "text-slate-200" : "text-slate-800")}
                            dir="auto"
                            title={result.fileName}
                          >
                            {result.fileName}
                          </p>
                          <p className={cn("text-xs mt-1", mutedTextClass(isDark))}>{formatBytes(result.bytes?.length ?? 0)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {!result.imageUrl && <div className="flex-1" />}
                  <div>
                    <Button
                      onClick={onSave}
                      className={cn(
                        "rounded-xl py-3 h-auto w-full text-white shadow-lg transition-colors duration-300",
                        accentButton,
                      )}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Download className="h-5 w-5 anim-bob-sm" />
                        {result.kind === "image" && !isEncrypt ? "حفظ الصورة" : "حفظ الملف"}
                      </span>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Parameters */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={appear(0.06)} className={cardClass}>
            <div className={cardHeaderClass}>
              <div className={badgeClass}>
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className={cn("text-base", isDark ? "text-slate-200" : "text-slate-700")}>
                معلومات {isEncrypt ? "التشفير" : "فك التشفير"}
              </h2>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <InfoRow label="مفتاح التشفير" value={result.key} id="key" copiedId={copiedId} onCopy={copy} delay={0.06} />
              <InfoRow label="Nonce" value={result.nonce} id="nonce" copiedId={copiedId} onCopy={copy} delay={0.09} />
              {isEncrypt && result.tag && (
                <InfoRow
                  label="Authentication Tag"
                  value={result.tag}
                  id="tag"
                  copiedId={copiedId}
                  onCopy={copy}
                  accent
                  delay={0.12}
                />
              )}
              {result.associatedData && (
                <motion.div className="space-y-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={appear(0.15)}>
                  <label className={cn("text-sm", mutedTextClass(isDark))}>البيانات المرتبطة</label>
                  <div
                    dir="auto"
                    className={cn(
                      "px-3 py-2.5 rounded-xl border-2 text-sm break-words",
                      isDark ? "border-white/6 bg-black/30 text-slate-300" : "border-slate-100 bg-slate-50 text-slate-700",
                    )}
                  >
                    {result.associatedData}
                  </div>
                </motion.div>
              )}

              {isEncrypt && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={appear(0.17)}
                  className={cn(
                    "rounded-xl p-4 border-2",
                    isDark ? "bg-amber-950/25 border-amber-700/40" : "bg-amber-50 border-amber-200",
                  )}
                >
                  <div className="flex items-start gap-3" dir="rtl">
                    <span className="shrink-0 mt-0.5 anim-pulse-soft">
                      <AlertCircle className={cn("h-5 w-5", isDark ? "text-amber-400" : "text-amber-500")} />
                    </span>
                    <p className={cn("text-sm leading-relaxed", isDark ? "text-amber-300/90" : "text-amber-800")}>
                      احفظ المفتاح والـ Nonce والـ Tag في مكان آمن. ستحتاجها لفك التشفير لاحقاً، ولا تستخدم نفس الـ Nonce مرتين مع
                      نفس المفتاح.
                    </p>
                  </div>
                </motion.div>
              )}

              {isEncrypt && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={appear(0.21)}>
                  <Button
                    onClick={() => void exportSession()}
                    variant="outline"
                    className={cn(
                      "w-full rounded-xl py-3 h-auto border-2 transition-colors duration-300 dark:bg-transparent",
                      isDark
                        ? "border-indigo-700/40 text-indigo-400 hover:bg-indigo-900/20 hover:border-indigo-600/60"
                        : "border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300",
                    )}
                  >
                    <PackageOpen className="h-4 w-4" />
                    تصدير الجلسة JSON
                  </Button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** A check mark that draws itself inside a circle. */
function SuccessCheck() {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={appear(0.12)}
      aria-hidden
    >
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        fill="rgba(255,255,255,0.15)"
        stroke="#86efac"
        strokeWidth="1.8"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.3, duration: 0.45, ease: "easeOut" }}
      />
      <motion.path
        d="M7.5 12.5l3 3 6-6.5"
        fill="none"
        stroke="#bbf7d0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.65, duration: 0.35, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  id: string;
  copiedId: string | null;
  onCopy: (text: string, id: string) => void;
  accent?: boolean;
  delay?: number;
}

function InfoRow({ label, value, id, copiedId, onCopy, accent = false, delay = 0 }: InfoRowProps) {
  const { isDark } = useTheme();
  const copied = copiedId === id;
  return (
    <motion.div className="space-y-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={appear(delay)}>
      <div className="flex items-center justify-between gap-2">
        <label className={cn("text-sm", mutedTextClass(isDark))}>{label}</label>
        <button
          type="button"
          onClick={() => onCopy(value, id)}
          className={cn(
            "flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors duration-200",
            copied
              ? isDark
                ? "border-green-600/60 bg-green-900/30 text-green-400"
                : "border-green-300 bg-green-50 text-green-600"
              : isDark
                ? "border-white/10 text-slate-400 hover:border-blue-500/40 hover:text-blue-400 hover:bg-blue-900/20"
                : "border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "check" : "copy"}
              className="flex"
              initial={{ scale: 0, rotate: copied ? -90 : 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ scale: 0 }}
              transition={POP}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            </motion.span>
          </AnimatePresence>
          <span>{copied ? "تم النسخ" : "نسخ"}</span>
        </button>
      </div>
      <div
        dir="ltr"
        className={cn(
          "px-3 py-2.5 rounded-xl border-2 font-mono text-xs break-all select-all",
          accent
            ? isDark
              ? "border-amber-700/50 bg-amber-950/30 text-amber-300"
              : "border-amber-200 bg-amber-50/80 text-amber-800"
            : isDark
              ? "border-white/6 bg-black/30 text-slate-300"
              : "border-slate-100 bg-slate-50 text-slate-700",
        )}
      >
        {value || "—"}
      </div>
    </motion.div>
  );
}
