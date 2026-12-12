import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { AppHeader } from "@/features/layout/AppHeader";
import { Toolbar } from "@/features/layout/Toolbar";
import { InputPanel } from "@/features/cipher/InputPanel";
import { SettingsPanel } from "@/features/cipher/SettingsPanel";
import { useCipherSession } from "@/features/cipher/useCipherSession";
import { ResultDialog } from "@/features/result/ResultDialog";
import { DiffieHellmanModal } from "@/features/key-exchange/DiffieHellmanModal";
import { PasswordKeyModal } from "@/features/password-key/PasswordKeyModal";
import { useFullScreen } from "@/hooks/useFullScreen";

export default function App() {
  const session = useCipherSession();
  const [isKeyExchangeOpen, setIsKeyExchangeOpen] = useState(false);
  const [isPasswordKeyOpen, setIsPasswordKeyOpen] = useState(false);
  const fullScreen = useFullScreen();

  // Keyboard shortcuts on the main screen (ignored while a dialog is open):
  //   Ctrl+Enter → run the operation, Esc → leave full screen.
  const { isFullScreen, toggle: toggleFullScreen } = fullScreen;
  const shortcuts = useRef({ process: session.process, isFullScreen, toggleFullScreen });
  shortcuts.current = { process: session.process, isFullScreen, toggleFullScreen };
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector("[role=dialog]")) return;
      const s = shortcuts.current;
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        void s.process();
      } else if (e.key === "Escape" && s.isFullScreen) {
        e.preventDefault();
        s.toggleFullScreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleKeyExchangeClick = () => {
    if (session.isKeyLocked) {
      session.unlockKey();
      toast.info("تم إلغاء تفعيل Diffie-Hellman وحذف المفتاح");
    } else {
      setIsKeyExchangeOpen(true);
    }
  };

  return (
    <>
      <div className="h-screen flex flex-col overflow-hidden">
        <Toaster />
        <AppHeader />
        <Toolbar
          mode={session.mode}
          onModeChange={session.setMode}
          isKeyExchanged={session.isKeyLocked}
          onKeyExchangeClick={handleKeyExchangeClick}
          isFullScreen={isFullScreen}
          onToggleFullScreen={toggleFullScreen}
        />

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-8 py-5">
          <div className="max-w-[1600px] mx-auto min-h-full grid grid-cols-2 gap-6">
            <InputPanel session={session} />
            <SettingsPanel session={session} onOpenPasswordKey={() => setIsPasswordKeyOpen(true)} />
          </div>
        </main>

        <ResultDialog
          result={session.result}
          open={session.isResultOpen}
          onOpenChange={session.setIsResultOpen}
          onSave={() => void session.saveResult()}
        />
        <PasswordKeyModal
          isOpen={isPasswordKeyOpen}
          onClose={() => setIsPasswordKeyOpen(false)}
          onApplyKey={(key) => {
            session.setKey(key);
            toast.success("تم تطبيق المفتاح المشتق من كلمة المرور");
          }}
        />
        <DiffieHellmanModal
          isOpen={isKeyExchangeOpen}
          onClose={() => setIsKeyExchangeOpen(false)}
          onSharedKey={session.lockKeyFromExchange}
        />
      </div>
    </>
  );
}
