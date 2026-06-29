import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LinkIcon, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="text-center max-w-md animate-fade-in">
        {/* Broken link icon */}
        <div className="mx-auto mb-8 w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
          <LinkIcon className="w-12 h-12 text-blue-500 opacity-50" />
        </div>

        {/* Big 404 */}
        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 mb-4 leading-none">
          404
        </h1>

        <h2 className="text-2xl font-bold text-foreground mb-3">
          Link not found
        </h2>

        <p className="text-muted-foreground mb-8 leading-relaxed">
          This short link doesn&apos;t exist or has been deactivated.
          Double-check the URL and try again.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link href="/">
              <Home className="w-4 h-4" />
              Go Home
            </Link>
          </Button>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          Powered by{" "}
          <span className="font-semibold text-blue-500">ShortLink</span>
        </p>
      </div>
    </div>
  );
}
