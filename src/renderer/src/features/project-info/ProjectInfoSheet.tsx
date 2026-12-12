import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  GraduationCap,
  Keyboard,
  Lightbulb,
  Lock,
  Menu,
  Unlock,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import { PROJECT_INFO } from "./project-info";
import { appear, POP } from "@/lib/motion";

const SHORTCUTS: [string, string][] = [
  ["Ctrl + Enter", "تنفيذ التشفير / فك التشفير"],
  ["F11", "ملء الشاشة"],
  ["Esc", "إغلاق النافذة / الخروج من ملء الشاشة"],
];

type Accent = "blue" | "emerald" | "amber" | "purple";

const ACCENTS: Record<Accent, { light: string; icon: [string, string]; title: [string, string]; border: string }> = {
  blue: {
    light: "to-blue-50 border-blue-100",
    icon: ["bg-blue-500/20 text-blue-300", "bg-blue-100 text-blue-700"],
    title: ["text-blue-200", "text-blue-900"],
    border: "#1e40af",
  },
  emerald: {
    light: "to-emerald-50 border-emerald-100",
    icon: ["bg-emerald-500/20 text-emerald-300", "bg-emerald-100 text-emerald-700"],
    title: ["text-emerald-200", "text-emerald-900"],
    border: "#059669",
  },
  amber: {
    light: "to-amber-50 border-amber-100",
    icon: ["bg-amber-500/20 text-amber-300", "bg-amber-100 text-amber-700"],
    title: ["text-amber-200", "text-amber-900"],
    border: "#d97706",
  },
  purple: {
    light: "to-purple-50 border-purple-100",
    icon: ["bg-purple-500/20 text-purple-300", "bg-purple-100 text-purple-700"],
    title: ["text-purple-200", "text-purple-900"],
    border: "#9333ea",
  },
};

function Section({
  title,
  icon: Icon,
  accent,
  delay,
  children,
}: {
  title: string;
  icon: LucideIcon;
  accent: Accent;
  delay: number;
  children: ReactNode;
}) {
  const { isDark } = useTheme();
  const a = ACCENTS[accent];
  const i = isDark ? 0 : 1;
  return (
    <motion.section
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={appear(delay)}
      className={cn(
        "rounded-2xl p-6 border shadow-lg",
        isDark ? "bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700" : `bg-gradient-to-br from-white ${a.light}`,
      )}
    >
      <div
        className="flex items-center gap-4 mb-5 border-b border-dashed pb-4"
        style={{ borderColor: isDark ? "rgba(148,163,184,0.25)" : `${a.border}33` }}
      >
        <div className={cn("p-3 rounded-xl", a.icon[i])}>
          <Icon className="w-6 h-6" />
        </div>
        <h3 className={cn("text-xl font-bold", a.title[i])}>{title}</h3>
      </div>
      {children}
    </motion.section>
  );
}

function Avatar({ initials, size, tone }: { initials: string; size: "lg" | "md"; tone: "blue" | "emerald" }) {
  return (
    <motion.div
      transition={POP}
      className={cn(
        "rounded-full flex items-center justify-center shrink-0 font-bold text-white shadow-md",
        size === "lg" ? "w-16 h-16 text-xl" : "w-12 h-12 text-lg",
        tone === "blue" ? "bg-gradient-to-br from-blue-500 to-indigo-700" : "bg-gradient-to-br from-emerald-500 to-teal-700",
      )}
    >
      {initials}
    </motion.div>
  );
}

function Steps({
  title,
  icon: Icon,
  color,
  steps,
}: {
  title: string;
  icon: LucideIcon;
  color: "amber" | "emerald";
  steps: string[];
}) {
  const { isDark } = useTheme();
  const tone =
    color === "amber" ? (isDark ? "text-amber-300" : "text-amber-700") : isDark ? "text-emerald-300" : "text-emerald-700";
  return (
    <div className={cn("rounded-xl p-4", isDark ? "bg-slate-800/50" : "bg-white/60")}>
      <h4 className={cn("mb-3 font-bold flex items-center gap-2", tone)}>
        <Icon className="h-4 w-4" /> {title}
      </h4>
      <ol className={cn("space-y-2 text-sm", isDark ? "text-slate-300" : "text-slate-700")}>
        {steps.map((step, index) => (
          <li key={index} className="flex gap-2">
            <span className={cn("font-bold", color === "amber" ? "text-amber-500" : "text-emerald-500")}>{index + 1}.</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ProjectInfoSheet() {
  const { isDark } = useTheme();
  const { supervisor, students, university } = PROJECT_INFO;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="inline-flex">
          <Button
            type="button"
            title="معلومات المشروع"
            className={cn(
              "rounded-xl px-4 py-4 h-auto transition-colors duration-300 shadow-lg hover:shadow-xl",
              isDark
                ? "bg-white/8 hover:bg-white/14 text-white border border-white/10"
                : "bg-gradient-to-br from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white shadow-blue-700/20",
            )}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </SheetTrigger>
      <SheetContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        side="right"
        dir="rtl"
        className={cn(
          "w-[50vw] !max-w-[50vw] border-l overflow-y-auto p-0 gap-0 [&>button]:text-white [&>button]:right-auto [&>button]:left-4 [&>button]:hover:bg-white/15",
          isDark ? "bg-[#070e1c] border-l-indigo-500/30 text-slate-100" : "bg-white border-l-blue-200 text-slate-900",
        )}
      >
        <div
          className={cn(
            "px-6 py-8",
            isDark
              ? "bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950"
              : "bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800",
          )}
        >
          <SheetHeader className="space-y-3 p-0">
            <SheetTitle className="text-3xl font-bold text-center text-white">معلومات المشروع</SheetTitle>
            <SheetDescription className="text-center text-blue-100 text-lg">
              دليل شامل لاستخدام نظام التشفير <bdi>ChaCha20-Poly1305</bdi>
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="p-6 space-y-8 pb-12">
          <Section title="المشرف على المشروع" icon={UserRound} accent="blue" delay={0.22}>
            <motion.div
              className="flex items-center gap-4 px-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={appear(0.3)}
            >
              <Avatar initials={supervisor.initials} size="lg" tone="blue" />
              <div>
                <p className={cn("text-lg font-semibold", isDark ? "text-white" : "text-gray-900")} dir="ltr">
                  {supervisor.name}
                </p>
                <p className={cn("text-sm", isDark ? "text-slate-400" : "text-slate-500")}>{university}</p>
              </div>
            </motion.div>
          </Section>

          <Section title="إعداد الطلاب" icon={Users} accent="emerald" delay={0.28}>
            <div className="space-y-3">
              {students.map((student, index) => (
                <motion.div
                  key={student.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={appear(0.36 + index * 0.05)}
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-xl transition-colors duration-150",
                    isDark ? "hover:bg-slate-800" : "hover:bg-emerald-50/60",
                  )}
                >
                  <Avatar initials={student.initials} size="md" tone="emerald" />
                  <p className={cn("text-lg font-medium", isDark ? "text-gray-200" : "text-gray-800")}>{student.name}</p>
                </motion.div>
              ))}
            </div>
          </Section>

          <Section title="آلية الاستخدام" icon={Lightbulb} accent="amber" delay={0.34}>
            <div className="space-y-5">
              <Steps
                title="خطوات التشفير"
                icon={Lock}
                color="amber"
                steps={[
                  'اختر وضع "التشفير".',
                  "اختر نوع البيانات (نص، صورة، ملف).",
                  'اضغط "توليد" لإنشاء المفتاح والـ Nonce، أو اشتق المفتاح من كلمة مرور.',
                  'أدخل البيانات واضغط "تشفير"، ثم احفظ المفتاح والـ Nonce والـ Tag أو صدّر الجلسة.',
                ]}
              />
              <Steps
                title="خطوات فك التشفير"
                icon={Unlock}
                color="emerald"
                steps={[
                  'اختر وضع "فك التشفير".',
                  "أدخل المفتاح والـ Nonce والـ Tag (أو استورد ملف الجلسة).",
                  "أدخل النص المشفر أو اختر الملف المشفر (.enc).",
                  'اضغط "فك التشفير" ثم احفظ الناتج.',
                ]}
              />
              <div className={cn("rounded-xl p-4", isDark ? "bg-slate-800/50" : "bg-white/60")}>
                <h4 className={cn("mb-3 font-bold flex items-center gap-2", isDark ? "text-sky-300" : "text-sky-700")}>
                  <Keyboard className="h-4 w-4" /> اختصارات لوحة المفاتيح
                </h4>
                <ul className={cn("space-y-2 text-sm", isDark ? "text-slate-300" : "text-slate-700")}>
                  {SHORTCUTS.map(([keys, action]) => (
                    <li key={keys} className="flex items-center justify-between gap-4">
                      <span>{action}</span>
                      <kbd
                        dir="ltr"
                        className={cn(
                          "font-mono text-xs px-2 py-0.5 rounded-md border",
                          isDark
                            ? "border-slate-600 bg-slate-900 text-slate-200"
                            : "border-slate-300 bg-white text-slate-700 shadow-sm",
                        )}
                      >
                        {keys}
                      </kbd>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          <Section title="آلية عمل ChaCha20-Poly1305" icon={BookOpen} accent="purple" delay={0.4}>
            <div className={cn("space-y-4 text-sm", isDark ? "text-gray-300" : "text-gray-700")}>
              <p>
                <bdi>ChaCha20-Poly1305</bdi> نظام تشفير مُصادَق (AEAD) معياري وفق <bdi>RFC 8439</bdi> يجمع بين خوارزميتين:
              </p>
              <div className={cn("rounded-xl p-4 space-y-3", isDark ? "bg-slate-800/50" : "bg-white/60")}>
                <div className="flex gap-3">
                  <span className="text-blue-500 font-bold shrink-0">ChaCha20:</span>
                  <span>خوارزمية تشفير تيار (Stream Cipher) تستخدم لتشفير البيانات بسرعة وأمان عالٍ.</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-emerald-500 font-bold shrink-0">Poly1305:</span>
                  <span>دالة مصادقة (MAC) تضمن سلامة البيانات وتكشف أي تعديل عليها.</span>
                </div>
              </div>
              <div className={cn("rounded-xl p-4", isDark ? "bg-slate-800/50" : "bg-white/60")}>
                <p className="mb-3 font-bold text-purple-600 dark:text-purple-400 flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" /> المكونات الأساسية:
                </p>
                <ol className="space-y-2">
                  <li className="flex gap-2">
                    <span className="text-violet-500 font-bold">1.</span>
                    <span>
                      <strong>
                        المفتاح (<bdi>Key</bdi>):
                      </strong>{" "}
                      256 بت لضمان أمان قوي.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-violet-500 font-bold">2.</span>
                    <span>
                      <strong>
                        <bdi>Nonce</bdi>:
                      </strong>{" "}
                      96 بت رقم عشوائي يُستخدم مرة واحدة فقط مع نفس المفتاح.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-violet-500 font-bold">3.</span>
                    <span>
                      <strong>
                        <bdi>Auth Tag</bdi>:
                      </strong>{" "}
                      128 بت للتحقق من صحة البيانات وسلامتها.
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          </Section>

          <p className={cn("text-center text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
            الإصدار <bdi dir="ltr">{__APP_VERSION__}</bdi> — {PROJECT_INFO.university} · {PROJECT_INFO.college}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
