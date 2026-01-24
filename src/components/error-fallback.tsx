import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";
import { type FallbackProps, getErrorMessage } from "react-error-boundary";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/i18n";

export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const t = useTranslation();
  const errorMessage = getErrorMessage(error) || t("errorDefault");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50 font-sans text-slate-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-slate-200/80 bg-white/80 backdrop-blur-sm shadow-xl shadow-red-500/5">
        <CardContent className="pt-10 pb-8 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-red-100 to-red-50 ring-8 ring-red-50">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">{t("somethingWentWrong")}</h2>
          <p className="mt-3 text-slate-500 leading-relaxed">{errorMessage}</p>
          <div className="mt-8 flex gap-3 justify-center">
            <Button
              onClick={resetErrorBoundary}
              className="bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all hover:shadow-xl hover:shadow-slate-900/25 hover:-translate-y-0.5"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("tryAgain")}
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="border-slate-200 hover:bg-slate-50 transition-all hover:-translate-y-0.5"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {t("refreshPage")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
