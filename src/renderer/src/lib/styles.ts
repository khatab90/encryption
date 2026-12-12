/**
 * Shared class sets for the visual language of the app. Centralising them keeps
 * every input, panel and button consistent between light and dark mode.
 */
export const fieldClass = (isDark: boolean): string =>
  isDark
    ? "border-2 border-white/8 focus:border-blue-500/60 bg-black/30 text-slate-100 placeholder:text-slate-600"
    : "border-2 border-blue-100 focus:border-blue-400 bg-white/80 focus:bg-white text-slate-900 placeholder:text-slate-400";

export const labelClass = (isDark: boolean): string => (isDark ? "text-slate-200" : "text-blue-900");

export const mutedTextClass = (isDark: boolean): string => (isDark ? "text-slate-400" : "text-slate-500");

export const panelClass = (isDark: boolean): string =>
  isDark
    ? "bg-[#080f1e] border-white/8 shadow-[0_4px_24px_rgba(0,0,0,0.5)] card-hover-dark"
    : "bg-white border-blue-100 shadow-[0_4px_24px_rgba(59,130,246,0.08)]";

export const emptyStateClass = (isDark: boolean): string =>
  isDark ? "border-white/10 bg-black/20" : "border-blue-300 bg-blue-50";

export const iconClearButtonClass = (isDark: boolean): string =>
  isDark
    ? "border-white/10 text-slate-400 hover:bg-white/5 hover:text-slate-200 hover:border-white/20"
    : "border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600 hover:border-red-300";

export const smallOutlineButtonClass = (isDark: boolean): string =>
  isDark
    ? "border-indigo-700/50 text-indigo-400 hover:bg-indigo-900/20 hover:border-indigo-600/60"
    : "border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300";

export const PRIMARY_GRADIENT =
  "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md hover:shadow-lg shadow-blue-500/20";

export const ENCRYPT_HEADER = "bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700";
export const DECRYPT_HEADER = "bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700";

export const headerShadow = (isEncrypt: boolean): string =>
  isEncrypt
    ? "0 4px 20px rgba(37,99,235,0.4), inset 0 1px 0 rgba(255,255,255,0.12)"
    : "0 4px 20px rgba(16,185,129,0.4), inset 0 1px 0 rgba(255,255,255,0.12)";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} كيلوبايت`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} ميغابايت`;
}
