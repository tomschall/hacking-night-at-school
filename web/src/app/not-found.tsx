import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center surface-inverse">
      <div className="container-page flex flex-col items-start gap-3">
        <p className="font-mono text-accent">$ cd /seite</p>
        <p className="font-mono text-fg-muted">→ 404: No such file or directory</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Diese Seite gibt es nicht.</h1>
        <Link href="/" className={buttonClasses("accent", "lg")}>
          Zur HackingNight@School
        </Link>
      </div>
    </main>
  );
}
