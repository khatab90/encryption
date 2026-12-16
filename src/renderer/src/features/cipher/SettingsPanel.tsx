import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileUp, KeyRound, Loader2, Lock, RefreshCw, ShieldCheck, Trash2, Unlock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sanitizeHexInput } from "@/core/encoding";
import { KEY_HEX_LENGTH, NONCE_HEX_LENGTH, TAG_HEX_LENGTH, generateKey, generateNonce } from "@/core/params";
import { parseSession } from "@/features/session/session-file";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import {
  DECRYPT_HEADER,
  ENCRYPT_HEADER,
  PRIMARY_GRADIENT,
  fieldClass,
  headerShadow,
  iconClearButtonClass,
  labelClass,
  panelClass,
  smallOutlineButtonClass,
} from "@/lib/styles";
import { KeyStrengthMeter } from "./KeyStrengthMeter";
import type { CipherSession } from "./useCipherSession";
import { afterLaunch, APPEAR, EASE_OUT, fieldEnter, iconSpin, modeContent, modeHeader } from "@/lib/motion";

interface SettingsPanelProps {
  session: CipherSession;
  onOpenPasswordKey: () => void;
}

export function SettingsPanel({ session, onOpenPasswordKey }: SettingsPanelProps) {
  const { isDark } = useTheme();
  const isEncrypt = session.mode === "encrypt";
  const locked = session.isKeyLocked;
  const sessionInputRef = useRef<HTMLInputElement>(null);
  const [keyFlash, setKeyFlash] = useState(0);
  const [nonceFlash, setNonceFlash] = useState(0);

  const importSession = async (file: File) => {
    try {
      session.applySession(parseSession(await file.text()));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر قراءة ملف الجلسة");
    }
  };

  const lockedField = isDark
    ? "bg-emerald-950/30 border-emerald-800/40 text-emerald-400/60 cursor-not-allowed border-2"
    : "bg-emerald-50 border-emerald-200 text-emerald-700/60 cursor-not-allowed border-2";

  return (
    <section className={cn("rounded-2xl border-2 card-hover self-start w-full overflow-hidden", panelClass(isDark))}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={session.mode}
          {...modeHeader}
          className={cn(
            "text-white px-6 py-4 flex items-center justify-center relative overflow-hidden",
            isEncrypt ? ENCRYPT_HEADER : DECRYPT_HEADER,
          )}
          style={{ boxShadow: headerShadow(isEncrypt) }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
          <h2 className="text-lg text-center relative z-10">إعدادات {isEncrypt ? "التشفير" : "فك التشفير"}</h2>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={session.mode} {...modeContent} className="p-5 space-y-4">
          {/* Key */}
          <Field
            delay={0.1}
            label={
              <>
                مفتاح التشفير <span className="opacity-60 text-xs">(32 بايت)</span>
              </>
            }
            action={
              isEncrypt ? (
                !locked && (
                  <SmallAction onClick={onOpenPasswordKey} icon={<KeyRound className="h-3 w-3" />}>
                    من كلمة مرور
                  </SmallAction>
                )
              ) : (
                <>
                  <SmallAction onClick={() => sessionInputRef.current?.click()} icon={<FileUp className="h-3 w-3" />}>
                    استيراد جلسة
                  </SmallAction>
                  <input
                    ref={sessionInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void importSession(f);
                      e.target.value = "";
                    }}
                  />
                </>
              )
            }
          >
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={session.key}
                  onChange={(e) => session.setKey(sanitizeHexInput(e.target.value, KEY_HEX_LENGTH))}
                  placeholder={isEncrypt ? "Generate or enter key (64 hex chars)" : "Enter encryption key (64 hex chars)"}
                  dir="ltr"
                  spellCheck={false}
                  disabled={locked}
                  className={cn("rounded-xl font-mono text-sm h-10", locked ? lockedField : fieldClass(isDark))}
                />
                <FlashRing trigger={keyFlash} />
              </div>
              {isEncrypt ? (
                <GenerateButton
                  disabled={locked}
                  onGenerate={() => {
                    session.setKey(generateKey());
                    setKeyFlash((n) => n + 1);
                  }}
                />
              ) : (
                <ClearButton
                  disabled={locked}
                  title={locked ? "المفتاح محمي — أوقف DH أولاً من شريط الأدوات" : "مسح المفتاح"}
                  onClick={() => session.setKey("")}
                  icon={
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={locked ? "locked" : "trash"} {...iconSpin} className="flex">
                        {locked ? <ShieldCheck className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                      </motion.span>
                    </AnimatePresence>
                  }
                />
              )}
            </div>
            {locked ? (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={APPEAR}
                className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium px-1 mt-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>تم التبادل الآمن للمفتاح</span>
              </motion.div>
            ) : (
              <KeyStrengthMeter keyValue={session.key} />
            )}
          </Field>

          {/* Nonce */}
          <Field
            delay={0.18}
            label={
              <span dir="ltr">
                Nonce <span className="opacity-60 text-xs">(12 بايت)</span>
              </span>
            }
          >
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={session.nonce}
                  onChange={(e) => session.setNonce(sanitizeHexInput(e.target.value, NONCE_HEX_LENGTH))}
                  placeholder={isEncrypt ? "Generate or enter Nonce (24 hex chars)" : "Enter Nonce (24 hex chars)"}
                  dir="ltr"
                  spellCheck={false}
                  className={cn("rounded-xl font-mono text-sm h-10", fieldClass(isDark))}
                />
                <FlashRing trigger={nonceFlash} />
              </div>
              {isEncrypt ? (
                <GenerateButton
                  onGenerate={() => {
                    session.setNonce(generateNonce());
                    setNonceFlash((n) => n + 1);
                  }}
                />
              ) : (
                <ClearButton title="مسح" onClick={() => session.setNonce("")} icon={<Trash2 className="h-4 w-4" />} />
              )}
            </div>
          </Field>

          {/* Associated data */}
          <Field
            delay={0.26}
            label={
              <>
                البيانات المرتبطة <span className="opacity-60 text-xs">(اختياري)</span>
              </>
            }
          >
            <Input
              value={session.associatedData}
              onChange={(e) => session.setAssociatedData(e.target.value)}
              placeholder="بيانات إضافية للمصادقة"
              dir="auto"
              className={cn("rounded-xl h-10", fieldClass(isDark))}
            />
          </Field>

          {/* Auth tag (decryption only) */}
          {!isEncrypt && (
            <Field
              delay={0.34}
              label={
                <span dir="ltr">
                  Authentication Tag <span className="opacity-60 text-xs">(للتحقق)</span>
                </span>
              }
            >
              <div className="flex gap-2">
                <Input
                  value={session.tag}
                  onChange={(e) => session.setTag(sanitizeHexInput(e.target.value, TAG_HEX_LENGTH))}
                  placeholder="Authentication Tag (32 hex chars)"
                  dir="ltr"
                  spellCheck={false}
                  className={cn("rounded-xl font-mono text-sm flex-1 h-10", fieldClass(isDark))}
                />
                <ClearButton title="مسح" onClick={() => session.setTag("")} icon={<Trash2 className="h-4 w-4" />} />
              </div>
            </Field>
          )}

          {/* Actions */}
          <div className="pt-2">
            <Button
              onClick={() => void session.process()}
              disabled={session.isProcessing}
              title="Ctrl + Enter"
              className={cn(
                "w-full rounded-xl py-5 text-lg text-white transition-colors duration-300 disabled:opacity-80",
                isEncrypt
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 btn-glow-blue"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 btn-glow-green",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {session.isProcessing ? (
                  <motion.span
                    key="processing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <Loader2 className="h-5 w-5 animate-spin" />
                    جاري المعالجة...
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center justify-center gap-2"
                  >
                    {isEncrypt ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
                    {isEncrypt ? "تشفير" : "فك التشفير"}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>

          <div>
            <Button
              onClick={session.clearAll}
              type="button"
              variant="outline"
              className={cn(
                "w-full rounded-xl py-4 border-2 transition-colors duration-300 dark:bg-transparent",
                locked
                  ? isDark
                    ? "border-amber-500/50 text-amber-400 hover:bg-amber-900/15 hover:border-amber-400/70"
                    : "border-amber-400/70 text-amber-600 hover:bg-amber-50 hover:border-amber-500"
                  : isDark
                    ? "border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/20 hover:text-slate-200"
                    : "border-red-200 text-red-500 hover:bg-red-50/80 hover:border-red-300 hover:text-red-600",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={locked ? "locked" : "normal"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-center gap-2"
                >
                  {locked ? <ShieldCheck className="h-5 w-5" /> : <Trash2 className="h-5 w-5" />}
                  <span>مسح الكل</span>
                  {locked && (
                    <span className="text-xs opacity-70 border rounded-md px-1.5 py-0.5 border-current">المفتاح محمي</span>
                  )}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function Field({ label, action, children, delay }: { label: ReactNode; action?: ReactNode; children: ReactNode; delay: number }) {
  const { isDark } = useTheme();
  const enter = fieldEnter(delay);
  return (
    <motion.div className="space-y-2" {...enter} initial={afterLaunch(enter.initial)}>
      <div className="flex items-center justify-between min-h-7">
        <label className={labelClass(isDark)} dir="rtl">
          {label}
        </label>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>
      {children}
    </motion.div>
  );
}

/** A brief glowing ring around a field, replayed every time `trigger` increases. */
function FlashRing({ trigger }: { trigger: number }) {
  if (!trigger) return null;
  return (
    <motion.span
      key={trigger}
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.45)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
    />
  );
}

function SmallAction({ onClick, icon, children }: { onClick: () => void; icon: ReactNode; children: ReactNode }) {
  const { isDark } = useTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-colors duration-200",
        smallOutlineButtonClass(isDark),
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function GenerateButton({ onGenerate, disabled = false }: { onGenerate: () => void; disabled?: boolean }) {
  const { isDark } = useTheme();
  const [spin, setSpin] = useState(0);
  return (
    <div>
      <Button
        type="button"
        disabled={disabled}
        onClick={() => {
          onGenerate();
          setSpin((n) => n + 1);
        }}
        className={cn(
          "rounded-xl whitespace-nowrap px-4 h-10 transition-colors duration-300",
          disabled
            ? isDark
              ? "bg-emerald-900/30 text-emerald-600/50 border border-emerald-800/30"
              : "bg-emerald-50 text-emerald-500/60 border border-emerald-200"
            : PRIMARY_GRADIENT,
        )}
      >
        <motion.span
          key={spin}
          initial={spin ? { rotate: 0 } : false}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="flex"
        >
          <RefreshCw className="h-4 w-4" />
        </motion.span>
        <span>توليد</span>
      </Button>
    </div>
  );
}

function ClearButton({
  onClick,
  icon,
  title,
  disabled = false,
}: {
  onClick: () => void;
  icon: ReactNode;
  title: string;
  disabled?: boolean;
}) {
  const { isDark } = useTheme();
  return (
    <div>
      <Button
        type="button"
        variant="outline"
        title={title}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          "rounded-xl border-2 px-4 h-10 transition-colors duration-300 dark:bg-transparent",
          disabled
            ? isDark
              ? "border-emerald-800/40 text-emerald-600/50 bg-emerald-950/20"
              : "border-emerald-200 text-emerald-500/60 bg-emerald-50"
            : iconClearButtonClass(isDark),
        )}
      >
        {icon}
      </Button>
    </div>
  );
}
