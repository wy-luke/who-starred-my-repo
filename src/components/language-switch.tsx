import { Globe } from "lucide-react";
import { useLanguage } from "@/i18n";

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => setLanguage(language === "en" ? "zh" : "en")}
      className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:bg-white hover:text-slate-900 hover:shadow-md hover:border-slate-300"
      title={language === "en" ? "切换到中文" : "Switch to English"}
    >
      <Globe className="size-4" />
      <span>{language === "en" ? "中文" : "EN"}</span>
    </button>
  );
}
