"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const suggestions = [
  "Mujhe business website banwani hai",
  "Mobile app ka cost kitna hoga?",
  "SEO aur marketing help chahiye",
  "Project timeline kitni lagti hai?",
];

type Props = {
  /** true = popover nahi, seedha input box dikhao (mobile menu ke liye) */
  inline?: boolean;
  /** Apna AI backend yahan connect karo. Na doge to /contact?ai=... par bhej dega */
  onAsk?: (question: string) => void;
  /** menu band karne ke liye (optional) */
  onNavigate?: () => void;
};

function AskBox({ onAsk, onNavigate, className }: { onAsk?: (q: string) => void; onNavigate?: () => void; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  const submit = (text: string) => {
    const value = text.trim();
    if (!value) return;
    if (onAsk) onAsk(value);
    else router.push(`/contact?ai=${encodeURIComponent(value)}`);
    setQ("");
    onNavigate?.();
  };

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-fuchsia-500 text-primary-foreground">
          <Sparkles size={16} />
        </span>
        <div>
          <p className="text-sm font-semibold text-canvas">Ask AI</p>
          <p className="text-xs text-canvas/60">Apne project ke baare mein kuch bhi poochho</p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
        className="mt-4 flex items-center gap-2 rounded-full border border-canvas/10 bg-canvas/5 py-1.5 pl-4 pr-1.5 focus-within:border-primary/60"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type your question..."
          className="min-w-0 flex-1 bg-transparent text-sm text-canvas outline-none placeholder:text-canvas/40"
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90"
        >
          <ArrowUp size={16} />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            className="rounded-full border border-canvas/10 px-3 py-1 text-left text-xs text-canvas/70 transition hover:border-primary/50 hover:bg-primary/10 hover:text-canvas"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AskAI({ inline, onAsk, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // bahar click ya Esc par band
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (inline) {
    return (
      <AskBox
        onAsk={onAsk}
        onNavigate={onNavigate}
        className="rounded-2xl border border-canvas/10 bg-canvas/5 p-4"
      />
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Ask AI"
        className={cn(
          "group flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-primary/10 p-0 text-sm font-medium text-canvas transition hover:bg-primary/20 sm:h-auto sm:w-auto sm:justify-start sm:gap-2 sm:py-1.5 sm:pl-1.5 sm:pr-4",
          open && "bg-primary/20"
        )}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-fuchsia-500 text-primary-foreground transition-transform duration-300 group-hover:rotate-12">
          <Sparkles size={15} />
        </span>
        <span className="hidden sm:inline">Ask AI</span>
      </button>

      <div
        className={cn(
          "fixed inset-x-4 top-[5.25rem] z-50 origin-top rounded-3xl border border-canvas/10 bg-foreground/95 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-200 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-4 sm:w-[22rem] sm:origin-top-right",
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        )}
      >
        <AskBox onAsk={onAsk} onNavigate={() => setOpen(false)} />
      </div>
    </div>
  );
}