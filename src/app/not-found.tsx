"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const COLS = 6;
const ROWS = 3;
const START_BALL = { x: 50, y: 70, dx: 0.7, dy: -1.1 };

const newGame = () => ({ ball: START_BALL, bricks: Array<boolean>(COLS * ROWS).fill(true), lives: 3, score: 0 });
const clamp = (x: number) => Math.min(89, Math.max(11, x));

export default function NotFound() {
  const [game, setGame] = useState(newGame);
  const [started, setStarted] = useState(false);
  const [paddle, setPaddle] = useState(50);
  const paddleRef = useRef(50);
  const won = game.score === COLS * ROWS;
  const over = game.lives === 0 || won;
  const running = started && !over;

  const movePaddle = (x: number) => {
    paddleRef.current = clamp(x);
    setPaddle(paddleRef.current);
  };

  // Game loop
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setGame((g) => {
        let { x, y, dx, dy } = g.ball;
        let { lives, score } = g;
        const bricks = [...g.bricks];
        x += dx;
        y += dy;

        // Walls
        if (x < 2 || x > 98) dx = -dx;
        if (y < 2) dy = Math.abs(dy);

        // Paddle: where the ball hits changes its angle
        const hit = x - paddleRef.current;
        if (dy > 0 && y >= 89 && y <= 93 && Math.abs(hit) <= 13) {
          dy = -Math.abs(dy);
          dx = hit / 10;
        }

        // Blocks
        const col = Math.floor(x / (100 / COLS));
        const row = Math.floor((y - 14) / 7);
        const i = row * COLS + col;
        if (row >= 0 && row < ROWS && bricks[i]) {
          bricks[i] = false;
          score += 1;
          dy = -dy;
        }

        // Ball missed
        if (y > 100) return { ...g, lives: lives - 1, ball: START_BALL };

        return { ball: { x, y, dx, dy }, bricks, lives, score };
      });
    }, 30);
    return () => clearInterval(id);
  }, [running]);

  // Arrow keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") movePaddle(paddleRef.current - 8);
      if (e.key === "ArrowRight") movePaddle(paddleRef.current + 8);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    movePaddle(((e.clientX - box.left) / box.width) * 100);
  };

  const start = () => {
    setGame(newGame());
    setStarted(true);
  };

  const face = won ? "🤩" : game.lives === 0 ? "😭" : game.lives === 1 ? "😰" : "😎";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center">
      <h1 className="font-heading text-8xl font-bold text-primary sm:text-9xl">
        4<span className="inline-block animate-bounce">{face}</span>4
      </h1>
      <p className="mt-2 font-heading text-3xl font-bold sm:text-5xl">This page bounced!</p>
      <p className="mt-3 text-muted">Break all the blocks while you are here.</p>

      <div
        onPointerMove={move}
        onPointerDown={move}
        className="relative mt-8 h-96 touch-none select-none overflow-hidden rounded-2xl border border-default bg-surface"
      >
        {running ? (
          <>
            <div className="flex justify-between px-4 py-3 text-sm font-semibold">
              <span>Score: {game.score}</span>
              <span>{"❤️".repeat(game.lives)}</span>
            </div>

            {game.bricks.map((alive, i) =>
              alive ? (
                <span
                  key={i}
                  className="absolute h-[5%] rounded-md bg-primary"
                  style={{
                    left: `${(i % COLS) * (100 / COLS) + 1}%`,
                    top: `${14 + Math.floor(i / COLS) * 7}%`,
                    width: `${100 / COLS - 2}%`,
                    opacity: 1 - Math.floor(i / COLS) * 0.25,
                  }}
                />
              ) : null
            )}

            <span
              className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
              style={{ left: `${game.ball.x}%`, top: `${game.ball.y}%` }}
            />
            <span
              className="absolute top-[92%] h-3 w-[22%] -translate-x-1/2 rounded-full bg-primary"
              style={{ left: `${paddle}%` }}
            />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-4">
            {over && <p className="font-heading text-3xl font-bold">{won ? "You win! 🏆" : `Score: ${game.score}`}</p>}
            <button onClick={start} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:scale-105">
              {started ? "Play again 🔁" : "Start game 🏓"}
            </button>
            <p className="text-xs text-muted">Use your mouse, finger or arrow keys</p>
          </div>
        )}
      </div>

      <Link href="/" className="mt-8 inline-flex rounded-full border border-default px-6 py-3 text-sm font-semibold hover:border-primary">
        Back to the blog
      </Link>
    </div>
  );
}