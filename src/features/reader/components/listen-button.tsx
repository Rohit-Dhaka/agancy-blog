"use client";

import { Headphones, Pause, Play, Square } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const RATES = [0.85, 1, 1.25, 1.5];
// Browsers stop reading very long texts, so the article is read in small parts
const MAX_CHUNK = 220;

type Status = "idle" | "playing" | "paused";

function splitText(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";

  const push = (part: string) => {
    if (part.trim()) chunks.push(part.trim());
  };

  for (const sentence of sentences) {
    if (sentence.length > MAX_CHUNK) {
      push(current);
      current = "";
      // A very long sentence is cut between words
      let line = "";
      for (const word of sentence.split(/\s+/)) {
        if (`${line} ${word}`.length > MAX_CHUNK) {
          push(line);
          line = word;
        } else {
          line = line ? `${line} ${word}` : word;
        }
      }
      push(line);
    } else if ((current + sentence).length > MAX_CHUNK) {
      push(current);
      current = sentence;
    } else {
      current += sentence;
    }
  }
  push(current);
  return chunks;
}

// Paragraphs, headings, list items and quotes. Code blocks are skipped.
function readArticle(root: HTMLElement): string[] {
  const texts: string[] = [];

  root.querySelectorAll<HTMLElement>("p, h2, h3, li, blockquote").forEach((element) => {
    if (element.closest("pre")) return;
    // A container is skipped, its inner paragraphs and items are read instead
    if (element.querySelector("p, li, blockquote")) return;

    const copy = element.cloneNode(true) as HTMLElement;
        copy.querySelectorAll(".heading-anchor, .glossary-tip").forEach((node) => node.remove());

    const text = (copy.textContent ?? "").replace(/\s+/g, " ").trim();
    // The full stop gives headings and list items a short pause
    if (text) texts.push(/[.!?:]$/.test(text) ? text : `${text}.`);
  });

  return texts.flatMap(splitText);
}

interface ListenButtonProps {
  // id of the element that holds the article text
  targetId: string;
  title: string;
}

const round =
  "grid size-9 place-items-center rounded-full hover:bg-canvas/15 focus-visible:outline-offset-0";

export function ListenButton({ targetId, title }: ListenButtonProps) {
  const supported = useSyncExternalStore(
    () => () => undefined,
    () => "speechSynthesis" in window,
    () => false,
  );

  const [status, setStatus] = useState<Status>("idle");
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);

  const queue = useRef<string[]>([]);
  const index = useRef(0);
  const rateRef = useRef(1);
  // Every start or stop gets a new number, so a part that ends late cannot restart the reading
  const run = useRef(0);

  // Stop the voice when the person leaves the page
  useEffect(() => {
    return () => {
      run.current += 1;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speakFrom(start: number) {
    const synth = window.speechSynthesis;
    synth.cancel();

    const id = ++run.current;
    index.current = start;

    const next = () => {
      if (id !== run.current) return;

      if (index.current >= queue.current.length) {
        setStatus("idle");
        setProgress(0);
        return;
      }

      setProgress(Math.round((index.current / queue.current.length) * 100));

      const utterance = new SpeechSynthesisUtterance(queue.current[index.current]);
      utterance.lang = "en-US";
      utterance.rate = rateRef.current;
      utterance.onend = () => {
        if (id !== run.current) return;
        index.current += 1;
        next();
      };
      utterance.onerror = (event) => {
        if (id !== run.current) return;
        if (event.error === "interrupted" || event.error === "canceled") return;
        setStatus("idle");
      };
      synth.speak(utterance);
    };

    setStatus("playing");
    next();
  }

  function start() {
    const root = document.getElementById(targetId);
    if (!root) return;

    const parts = readArticle(root);
    if (parts.length === 0) return;

    queue.current = [`${title}.`, ...parts];
    speakFrom(0);
  }

  // Pause keeps the place. Resume starts again from the part that was being read.
  function pause() {
    run.current += 1;
    window.speechSynthesis.cancel();
    setStatus("paused");
  }

  function stop() {
    run.current += 1;
    window.speechSynthesis.cancel();
    index.current = 0;
    setStatus("idle");
    setProgress(0);
  }

  function changeSpeed() {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    rateRef.current = next;
    setRate(next);
    if (status === "playing") speakFrom(index.current);
  }

  if (!supported) return null;

  if (status === "idle") {
    return (
      <button
        type="button"
        aria-label="Listen to article"
        title="Listen to article"
        onClick={start}
        className="inline-flex size-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition hover:bg-surface hover:text-primary sm:w-auto sm:px-2"
      >
        <Headphones className="size-5 sm:size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Listen to article</span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Article audio"
      className="inline-flex min-h-10 items-center gap-0.5 rounded-full bg-foreground p-0.5 pr-3 text-canvas"
    >
      <button
        type="button"
        aria-label={status === "playing" ? "Pause" : "Resume"}
        onClick={status === "playing" ? pause : () => speakFrom(index.current)}
        className={round}
      >
        {status === "playing" ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
      </button>
      <button type="button" aria-label="Stop" onClick={stop} className={round}>
        <Square className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Speed ${rate} times. Change speed`}
        onClick={changeSpeed}
        className="rounded-full px-2 py-1.5 text-sm font-semibold tabular-nums hover:bg-canvas/15"
      >
        {rate}x
      </button>
      <span className="ml-1 text-sm tabular-nums" role="status">
        {progress}%
      </span>
    </div>
  );
}