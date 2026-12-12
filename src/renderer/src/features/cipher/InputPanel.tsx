import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileLock2, FileText, ImageIcon, Trash2, Upload, type LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/lib/cn";
import {
  DECRYPT_HEADER,
  ENCRYPT_HEADER,
  PRIMARY_GRADIENT,
  emptyStateClass,
  fieldClass,
  formatBytes,
  headerShadow,
  labelClass,
  panelClass,
} from "@/lib/styles";
import type { CipherSession } from "./useCipherSession";
import type { DataKind, SelectedInput } from "./types";
import { APPEAR, MODE_FADE, spring } from "@/lib/motion";

export function InputPanel({ session }: { session: CipherSession }) {
  const { isDark } = useTheme();
  const isEncrypt = session.mode === "encrypt";

  const tabTrigger = cn(
    "relative rounded-lg py-2.5 h-auto transition-colors duration-200 border-transparent data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent dark:data-[state=active]:border-transparent dark:text-slate-400 dark:data-[state=active]:text-white",
    isDark ? "text-slate-400 data-[state=active]:text-white" : "text-slate-600 data-[state=active]:text-blue-700",
  );
  const tabLabel = (value: DataKind, label: string) => (
    <>
      {session.kind === value && (
        <motion.span
          layoutId="input-tab-pill"
          transition={spring(380, 32)}
          className={cn(
            "absolute inset-0 rounded-lg shadow-md",
            isDark ? "bg-gradient-to-br from-slate-700 to-slate-800" : "bg-gradient-to-br from-white to-blue-50",
          )}
        />
      )}
      <span className="relative z-10">{label}</span>
    </>
  );

  return (
    <section className={cn("rounded-2xl border-2 flex flex-col overflow-hidden card-hover min-h-0", panelClass(isDark))}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={session.mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={MODE_FADE}
          className={cn(
            "text-white px-6 py-4 flex items-center justify-center relative overflow-hidden shrink-0",
            isEncrypt ? ENCRYPT_HEADER : DECRYPT_HEADER,
          )}
          style={{ boxShadow: headerShadow(isEncrypt) }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
          <h2 className="text-lg text-center relative z-10">البيانات المراد {isEncrypt ? "تشفيرها" : "فك تشفيرها"}</h2>
        </motion.div>
      </AnimatePresence>

      <div className="p-5 flex-1 flex flex-col min-h-0">
        <Tabs
          value={session.kind}
          onValueChange={(v) => session.setKind(v as DataKind)}
          className="w-full flex-1 flex flex-col min-h-0"
        >
          <TabsList
            className={cn(
              "grid w-full grid-cols-3 mb-5 p-1.5 rounded-xl h-auto shrink-0",
              isDark ? "bg-black/30 shadow-inner border border-white/5" : "bg-blue-50/80 shadow-inner border border-blue-100",
            )}
          >
            <TabsTrigger value="text" className={tabTrigger}>
              {tabLabel("text", "نص")}
            </TabsTrigger>
            <TabsTrigger value="image" className={tabTrigger}>
              {tabLabel("image", "صورة")}
            </TabsTrigger>
            <TabsTrigger value="file" className={tabTrigger}>
              {tabLabel("file", "ملف")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="flex-1 flex flex-col mt-0 min-h-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={session.mode}
                className="flex-1 flex flex-col min-h-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={MODE_FADE}
              >
                <label className={cn("mb-2", labelClass(isDark))} dir="rtl">
                  {isEncrypt ? "أدخل النص المراد تشفيره:" : "أدخل النص المراد فك تشفيره:"}
                </label>
                <Textarea
                  value={session.inputText}
                  onChange={(e) => session.setInputText(e.target.value)}
                  dir={isEncrypt ? "auto" : "ltr"}
                  placeholder={isEncrypt ? "اكتب النص هنا..." : "الصق النص المشفر (Hex) هنا..."}
                  spellCheck={false}
                  className={cn(
                    "rounded-xl flex-1 resize-none font-mono text-sm min-h-40 transition-colors duration-300",
                    fieldClass(isDark),
                  )}
                />
              </motion.div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="image" className="flex-1 flex flex-col gap-4 mt-0 min-h-0">
            <FilePickerTab
              selected={session.image}
              accept={isEncrypt ? "image/*" : undefined}
              pickLabel={isEncrypt ? "رفع صورة" : "اختيار صورة مشفرة"}
              changeLabel={isEncrypt ? "تغيير الصورة" : "تغيير الملف"}
              emptyIcon={ImageIcon}
              emptyText={
                isEncrypt ? "لم يتم اختيار صورة — أو اسحبها وأفلتها هنا" : "اختر الصورة المشفرة (.enc) — أو اسحبها وأفلتها هنا"
              }
              onPick={(f) => void session.selectImage(f)}
              onClear={session.clearImage}
              renderSelected={(sel) =>
                sel.previewUrl ? (
                  <motion.div
                    key={sel.previewUrl}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={APPEAR}
                    className={cn(
                      "rounded-xl p-4 border-2 flex-1 flex items-center justify-center overflow-hidden min-h-0",
                      isDark ? "border-white/8 bg-black/20" : "border-blue-100 bg-blue-50/50",
                    )}
                  >
                    <img
                      src={sel.previewUrl}
                      alt=""
                      className="max-w-full max-h-full object-contain rounded-lg"
                      draggable={false}
                    />
                  </motion.div>
                ) : (
                  <FileCard selected={sel} icon={FileLock2} caption="بيانات صورة مشفرة" />
                )
              }
            />
          </TabsContent>

          <TabsContent value="file" className="flex-1 flex flex-col gap-4 mt-0 min-h-0">
            <FilePickerTab
              selected={session.file}
              pickLabel="اختيار ملف"
              changeLabel="تغيير الملف"
              emptyIcon={FileText}
              emptyText="لم يتم اختيار ملف — أو اسحبه وأفلته هنا"
              onPick={session.selectFile}
              onClear={session.clearFile}
              renderSelected={(sel) => <FileCard selected={sel} icon={FileText} caption="الملف المختار:" />}
            />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

interface FilePickerTabProps {
  selected: SelectedInput | null;
  accept?: string;
  pickLabel: string;
  changeLabel: string;
  emptyIcon: LucideIcon;
  emptyText: string;
  onPick: (file: File) => void;
  onClear: () => void;
  renderSelected: (selected: SelectedInput) => ReactNode;
}

function FilePickerTab({
  selected,
  accept,
  pickLabel,
  changeLabel,
  emptyIcon: EmptyIcon,
  emptyText,
  onPick,
  onClear,
  renderSelected,
}: FilePickerTabProps) {
  const { isDark } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onPick(dropped);
  };

  const clear = () => {
    onClear();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      className="flex-1 flex flex-col gap-4 min-h-0"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex-1">
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn("rounded-xl w-full h-10 transition-colors duration-300", PRIMARY_GRADIENT)}
          >
            <Upload className="h-5 w-5" />
            {selected ? changeLabel : pickLabel}
          </Button>
        </div>
        <AnimatePresence>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <Button
                type="button"
                variant="outline"
                onClick={clear}
                title="إزالة"
                className="rounded-xl h-10 border-2 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 dark:bg-transparent dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-950/30 px-4"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onPick(picked);
          e.target.value = "";
        }}
      />

      {selected ? (
        renderSelected(selected)
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={APPEAR}
          className={cn(
            "border-2 border-dashed rounded-xl p-8 flex-1 flex items-center justify-center transition-colors duration-300",
            emptyStateClass(isDark),
            isDragging && (isDark ? "border-blue-500/60 bg-blue-950/30" : "border-blue-500 bg-blue-100/70"),
          )}
        >
          <div className="text-center" dir="rtl">
            <div className="anim-bob">
              <EmptyIcon
                className={cn("h-16 w-16 mx-auto mb-3", isDark ? "text-slate-500" : "text-blue-300")}
                strokeWidth={1.5}
              />
            </div>
            <p className={isDark ? "text-slate-400" : "text-blue-500"}>{emptyText}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function FileCard({ selected, icon: Icon, caption }: { selected: SelectedInput; icon: LucideIcon; caption: string }) {
  const { isDark } = useTheme();
  return (
    <motion.div
      key={selected.file.name + selected.file.size}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={APPEAR}
      className={cn("rounded-xl p-5 border-2", isDark ? "border-white/10 bg-black/20" : "border-blue-300 bg-blue-50")}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn("w-14 h-14 rounded-xl flex items-center justify-center shrink-0", isDark ? "bg-blue-700" : "bg-blue-600")}
        >
          <Icon className="h-7 w-7 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn("mb-1.5", isDark ? "text-slate-200" : "text-blue-900")}>{caption}</p>
          <p className={cn("truncate", isDark ? "text-slate-300" : "text-blue-700")} dir="auto" title={selected.file.name}>
            {selected.file.name}
          </p>
          <p className={cn("text-xs mt-1.5", isDark ? "text-slate-400" : "text-blue-600")}>
            الحجم: {formatBytes(selected.file.size)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
