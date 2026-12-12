import { useTheme } from "@/theme/ThemeProvider";
import universityLogo from "@/assets/university-logo.png";
import collegeLogo from "@/assets/college-logo.png";

function Logo({ src, alt, floatDelay }: { src: string; alt: string; floatDelay: string }) {
  return (
    <div className="flex items-center">
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-16 w-16 object-contain logo-float drop-shadow-lg"
        style={{ animationDelay: floatDelay }}
      />
    </div>
  );
}

export function AppHeader() {
  const { isDark } = useTheme();

  return (
    <header
      className="relative overflow-hidden text-white px-8 py-4 shadow-2xl border-b border-blue-900/30 shrink-0"
      style={{
        background: isDark
          ? "linear-gradient(135deg, #050e1f 0%, #0b1d3a 45%, #0d2247 75%, #050e1f 100%)"
          : "linear-gradient(135deg, #0c1d4a 0%, #1a3a8f 40%, #1e3fa5 70%, #0f2560 100%)",
      }}
    >
      <div className="header-grid absolute inset-0 pointer-events-none" />
      <div
        className="absolute -top-8 -left-8 w-48 h-48 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)" }}
      />
      <div
        className="absolute -top-8 -right-8 w-48 h-48 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)" }}
      />

      <div className="max-w-[1600px] mx-auto relative z-10 flex items-center justify-between">
        <Logo src={universityLogo} alt="جامعة المستنصرية" floatDelay="0s" />

        <div className="text-center flex-1 px-8">
          <h1 className="text-3xl mb-1 text-shimmer tracking-wide drop-shadow-md">ChaCha20-Poly1305 Encryption System</h1>
          <p className="text-blue-200/80 tracking-widest" dir="rtl">
            جامعة المستنصرية — كلية الهندسة
          </p>
        </div>

        <Logo src={collegeLogo} alt="كلية الهندسة" floatDelay="2s" />
      </div>
    </header>
  );
}
