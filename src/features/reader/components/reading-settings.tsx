"use client";

import { Moon, RotateCcw, Sun, Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

interface Settings {
  theme: Theme;
  // 1 (smallest) to 5 (largest)
  size: number;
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
const DEFAULTS: Settings = { theme: "light", size: 3 };
const SIZE_LABELS = ["Smallest", "Small", "Medium", "Large", "Largest"];

const THEMES: { id: Theme; label: string; Icon: typeof Sun }[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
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
  // Reading width is no longer a setting; keep the layout at its default
  root.dataset.width = "comfortable";
}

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

  const isDefault = settings.theme === DEFAULTS.theme && settings.size === DEFAULTS.size;
  // Position of the slider thumb, 0 to 100
  const percent = ((settings.size - MIN_SIZE) / (MAX_SIZE - MIN_SIZE)) * 100;

  const controls = (
    <div className="space-y-4">
      {/* Theme: two options in one pill */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Theme</p>
        <div role="group" aria-label="Theme" className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
          {THEMES.map(({ id, label, Icon }) => {
            const selected = settings.theme === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => change({ theme: id })}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
                  selected ? "bg-canvas text-foreground shadow-sm" : "text-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Text size: slider with ticks and a live label */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Text size</p>
          <p className="text-xs font-medium text-primary" role="status">
            {SIZE_LABELS[settings.size - MIN_SIZE]}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="text-xs font-semibold text-muted">
            A
          </span>

          <div className="relative mx-2.5 h-6 flex-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-primary">
            {/* Track and filled part */}
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-default" />
            <div
              className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary transition-[width] duration-150"
              style={{ width: `${percent}%` }}
            />

            {/* Tick dots */}
            {Array.from({ length: MAX_SIZE }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={`absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  index + MIN_SIZE <= settings.size ? "bg-primary-foreground/70" : "bg-muted/50"
                }`}
                style={{ left: `${(index / (MAX_SIZE - MIN_SIZE)) * 100}%` }}
              />
            ))}

            {/* Thumb */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-canvas bg-primary shadow-md transition-[left] duration-150"
              style={{ left: `${percent}%` }}
            />

            {/* The real slider sits on top, invisible, so touch and keyboard still work */}
            <input
              type="range"
              min={MIN_SIZE}
              max={MAX_SIZE}
              step={1}
              value={settings.size}
              onChange={(event) => change({ size: Number(event.target.value) })}
              aria-label="Text size"
              aria-valuetext={SIZE_LABELS[settings.size - MIN_SIZE]}
              className="absolute -inset-x-2.5 inset-y-0 h-full w-[calc(100%+1.25rem)] cursor-pointer opacity-0"
            />
          </div>

          <span aria-hidden="true" className="text-xl font-semibold leading-none text-muted">
            A
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={isDefault}
        onClick={() => change(DEFAULTS)}
        className="flex w-full items-center justify-center gap-1.5 text-xs font-medium text-muted transition hover:text-primary disabled:pointer-events-none disabled:opacity-40"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset to default
      </button>
    </div>
  );

  if (inline) {
    return (
      <div role="group" aria-label="Reading settings">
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
          className="fixed inset-x-4 z-40 mt-2 rounded-2xl border border-default bg-canvas p-4 shadow-xl sm:absolute sm:inset-x-auto sm:left-0 sm:w-72"
        >
          <p className="mb-3 font-heading text-sm font-bold text-foreground">Reading settings</p>
          {controls}
        </div>
      )}
    </div>
  );
}