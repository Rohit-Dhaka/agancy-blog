"use client";

import { Minus, Moon, Plus, Sun, Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";
type Width = "narrow" | "comfortable" | "wide";

interface Settings {
  theme: Theme;
  // 1 (smallest) to 5 (largest)
  size: number;
  width: Width;
}

interface ReadingSettingsProps {
  // Shows the controls directly (for a bottom sheet) instead of a button with a popover
  inline?: boolean;
}

const STORAGE_KEY = "reading-settings";
// Lets two copies of this component on one page stay in step
const SYNC_EVENT = "reading-settings-change";
const MIN_SIZE = 1;
const MAX_SIZE = 5;
const DEFAULTS: Settings = { theme: "light", size: 3, width: "comfortable" };

const WIDTHS: { id: Width; label: string }[] = [
  { id: "narrow", label: "Narrow" },
  { id: "comfortable", label: "Comfortable" },
  { id: "wide", label: "Wide" },
];

function readSaved(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;

    const data = JSON.parse(raw) as Partial<Settings>;
    const size = typeof data.size === "number" ? Math.round(data.size) : DEFAULTS.size;

    return {
      theme: data.theme === "dark" ? "dark" : "light",
      size: size >= MIN_SIZE && size <= MAX_SIZE ? size : DEFAULTS.size,
      width: WIDTHS.some((item) => item.id === data.width) ? (data.width as Width) : DEFAULTS.width,
    };
  } catch {
    return DEFAULTS;
  }
}

// The CSS in globals.css reads these attributes of the <html> tag
function apply(settings: Settings) {
  const root = document.documentElement;
  if (settings.theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  root.dataset.size = String(settings.size);
  root.dataset.width = settings.width;
}

const choice = (selected: boolean) =>
  `flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
    selected ? "border-primary bg-primary text-primary-foreground" : "border-default hover:border-primary hover:text-primary"
  }`;

export function ReadingSettings({ inline = false }: ReadingSettingsProps) {
  const [settings, setSettings] = useState<Settings>(() => (typeof window === "undefined" ? DEFAULTS : readSaved()));
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Another copy of this component changed a setting: show the same values here
  useEffect(() => {
    const onSync = (event: Event) => setSettings((event as CustomEvent<Settings>).detail);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  // Popover only: closes on a click outside or on Escape
  useEffect(() => {
    if (inline || !open) return;

    const onClick = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);

    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, inline]);

  function change(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    apply(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked: the choice works until the page is closed
    }
    window.dispatchEvent(new CustomEvent<Settings>(SYNC_EVENT, { detail: next }));
  }

  const controls = (
    <>
      <div>
        <p className="mb-2 text-sm font-semibold">Theme</p>
        <div className="flex gap-2">
          <button type="button" aria-pressed={settings.theme === "light"} onClick={() => change({ theme: "light" })} className={choice(settings.theme === "light")}>
            <Sun className="size-4" aria-hidden="true" />
            Light
          </button>
          <button type="button" aria-pressed={settings.theme === "dark"} onClick={() => change({ theme: "dark" })} className={choice(settings.theme === "dark")}>
            <Moon className="size-4" aria-hidden="true" />
            Dark
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Text size</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Smaller text"
            disabled={settings.size <= MIN_SIZE}
            onClick={() => change({ size: settings.size - 1 })}
            className="grid size-10 place-items-center rounded-xl border border-default hover:border-primary hover:text-primary disabled:opacity-30"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <div className="flex flex-1 justify-center gap-1.5" role="img" aria-label={`Size ${settings.size} of ${MAX_SIZE}`}>
            {Array.from({ length: MAX_SIZE }, (_, index) => (
              <span key={index} className={`h-1.5 w-6 rounded-full ${index < settings.size ? "bg-primary" : "bg-default"}`} />
            ))}
          </div>
          <button
            type="button"
            aria-label="Larger text"
            disabled={settings.size >= MAX_SIZE}
            onClick={() => change({ size: settings.size + 1 })}
            className="grid size-10 place-items-center rounded-xl border border-default hover:border-primary hover:text-primary disabled:opacity-30"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Reading width</p>
        <div className="flex gap-2">
          {WIDTHS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={settings.width === item.id}
              onClick={() => change({ width: item.id })}
              className={`${choice(settings.width === item.id)} px-1 text-xs`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => change(DEFAULTS)} className="w-full text-center text-sm text-muted hover:text-primary">
        Reset to default
      </button>
    </>
  );

  if (inline) {
    return (
      <div role="group" aria-label="Reading settings" className="space-y-5">
        {controls}
      </div>
    );
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label="Reading settings"
        aria-expanded={open}
        aria-controls="reading-settings-panel"
        onClick={() => setOpen((value) => !value)}
        className={`grid size-10 place-items-center rounded-lg hover:bg-surface ${open ? "bg-surface text-primary" : ""}`}
      >
        <Type className="size-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          id="reading-settings-panel"
          role="group"
          aria-label="Reading settings"
          className="fixed inset-x-4 z-40 mt-2 space-y-5 rounded-2xl border border-default bg-canvas p-4 shadow-xl sm:absolute sm:inset-x-auto sm:left-0 sm:w-72"
        >
          {controls}
        </div>
      )}
    </div>
  );
}