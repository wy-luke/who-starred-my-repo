import { Link } from "@tanstack/react-router";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/i18n";

export function NotFound() {
  const t = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 font-sans text-slate-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-slate-200/80 bg-white/80 backdrop-blur-sm shadow-xl shadow-blue-500/5">
        <CardContent className="pt-10 pb-8 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-50 ring-8 ring-blue-50">
            <Search className="h-8 w-8 text-blue-500" />
          </div>
          <h2 className="text-6xl font-black tracking-tighter bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            404
          </h2>
          <h3 className="mt-2 text-xl font-semibold text-slate-700">{t("pageNotFound")}</h3>
          <p className="mt-3 text-slate-500 leading-relaxed">{t("pageNotFoundDesc")}</p>
          <div className="mt-8">
            <Button
              asChild
              className="bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all hover:shadow-xl hover:shadow-slate-900/25 hover:-translate-y-0.5"
            >
              <Link to="/">
                <Home className="mr-2 h-4 w-4" />
                {t("backToHome")}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
