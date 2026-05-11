import { useState, useRef } from "react";

interface Lap {
  split: number;
  lap: number;
}

function formatTime(ms: number): { main: string; centiseconds: string } {
  const total = Math.floor(ms);
  const min = Math.floor(total / 60000);
  const sec = Math.floor((total % 60000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  return {
    main: `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`,
    centiseconds: `.${String(cs).padStart(2, "0")}`,
  };
}

export default function StopWatch() {
  const [displayMs, setDisplayMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);

  const startTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startPause() {
    if (!running) {
      startTimeRef.current = performance.now();
      setRunning(true);

      intervalRef.current = setInterval(() => {
        const total =
          elapsedRef.current + (performance.now() - startTimeRef.current!);
        setDisplayMs(total);
      }, 10);
    } else {
      elapsedRef.current += performance.now() - startTimeRef.current!;
      clearInterval(intervalRef.current!);
      setRunning(false);
    }
  }

  function lap() {
    if (!running) return;
    const total =
      elapsedRef.current + (performance.now() - startTimeRef.current!);
    setLaps((prev) => {
      const prevSplit = prev.length > 0 ? prev[prev.length - 1].split : 0;
      return [...prev, { split: total, lap: total - prevSplit }];
    });
  }

  function reset() {
    clearInterval(intervalRef.current!);
    setRunning(false);
    elapsedRef.current = 0;
    startTimeRef.current = null;
    setDisplayMs(0);
    setLaps([]);
  }

  const formatted = formatTime(displayMs);
  const lapTimes = laps.map((l) => l.lap);
  const bestLap = laps.length > 1 ? Math.min(...lapTimes) : null;
  const worstLap = laps.length > 1 ? Math.max(...lapTimes) : null;

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="text-7xl font-mono tracking-tight">
          {formatted.main}
          <span className="text-4xl text-gray-400">
            {formatted.centiseconds}
          </span>
        </div>
        <div className="text-xs tracking-widest text-gray-400 uppercase mt-2">
          {running ? "running" : displayMs > 0 ? "paused" : "ready"}
        </div>
      </div>

      <div className="flex gap-3 justify-center mb-6">
        <button
          onClick={startPause}
          className="px-8 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {running ? "Pause" : displayMs > 0 ? "Resume" : "Start"}
        </button>
        <button
          onClick={lap}
          disabled={!running}
          className="px-8 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Lap
        </button>
        <button
          onClick={reset}
          disabled={displayMs === 0}
          className="px-8 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Reset
        </button>
      </div>

      {laps.length > 0 && (
        <div className="border border-gray-100 rounded-xl overflow-hidden max-h-52 overflow-y-auto">
          {[...laps].reverse().map((l, i) => {
            const idx = laps.length - 1 - i;
            const f = formatTime(l.lap);
            const isBest = l.lap === bestLap;
            const isWorst = l.lap === worstLap;
            return (
              <div
                key={idx}
                className="flex justify-between items-center px-4 py-2.5 text-sm border-b border-gray-100 last:border-b-0 even:bg-gray-50"
              >
                <span className="text-gray-400">Lap {idx + 1}</span>
                <span
                  className={`font-mono font-medium ${
                    isBest
                      ? "text-green-500"
                      : isWorst
                        ? "text-red-400"
                        : "text-gray-700"
                  }`}
                >
                  {f.main}
                  {f.centiseconds}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
