import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/theme/ThemeProvider";

export function Toaster() {
  const { isDark } = useTheme();
  return (
    <Sonner
      theme={isDark ? "dark" : "light"}
      position="top-center"
      expand={false}
      richColors
      closeButton={false}
      duration={3000}
      dir="rtl"
    />
  );
}
