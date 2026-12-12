import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { copyText } from "@/services/platform";

/** Copies text to the clipboard and remembers which item was copied for ~2 seconds. */
export function useCopy(resetAfterMs = 2000) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string, id: string) => {
      try {
        await copyText(text);
        setCopiedId(id);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopiedId(null), resetAfterMs);
      } catch {
        toast.error("فشل النسخ");
      }
    },
    [resetAfterMs],
  );

  return { copiedId, copy };
}
