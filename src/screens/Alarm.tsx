import { useState, useEffect, useRef } from "react";

export default function Alarm() {
  const [currentTime, setCurrentTime] = useState("");
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [isRinging, setIsRinging] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const displayIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      const s = String(now.getSeconds()).padStart(2, "0");
      setCurrentTime(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  function startAlarm() {
    const totalMs = (minutes * 60 + seconds) * 1000;
    if (totalMs <= 0) {
      setStatus("Please set a time greater than 0.");
      return;
    }

    const deadline = performance.now() + totalMs;
    setIsRunning(true);
    setIsRinging(false);

    displayIntervalRef.current = setInterval(() => {
      const remaining = Math.max(0, deadline - performance.now());
      const totalSec = Math.ceil(remaining / 1000);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      setStatus(
        `⏰ Ringing in ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      );
      if (remaining <= 0) clearInterval(displayIntervalRef.current!);
    }, 200);

    timeoutRef.current = setTimeout(() => {
      clearInterval(displayIntervalRef.current!);
      setIsRunning(false);
      setIsRinging(true);
      setStatus("🔔 ALARM! Time is up!");
    }, totalMs);
  }

  function stopAlarm() {
    clearTimeout(timeoutRef.current!);
    clearInterval(displayIntervalRef.current!);
    setIsRunning(false);
    setIsRinging(false);
    setStatus(null);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="text-7xl font-mono tracking-tight">
          {currentTime || "00:00:00"}
        </div>
        <div className="text-xs tracking-widest text-gray-400 uppercase mt-2">
          current time
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-xs tracking-widest text-gray-400 uppercase mb-2">
          Set alarm for
        </label>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={0}
            max={999}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            disabled={isRunning}
            className="w-20 px-3 py-2 text-2xl font-mono text-center border border-gray-200 rounded-lg disabled:opacity-40 focus:outline-none focus:border-gray-400"
          />
          <span className="text-xl text-gray-500">min</span>
          <input
            type="number"
            min={0}
            max={59}
            value={seconds}
            onChange={(e) => setSeconds(Number(e.target.value))}
            disabled={isRunning}
            className="w-20 px-3 py-2 text-2xl font-mono text-center border border-gray-200 rounded-lg disabled:opacity-40 focus:outline-none focus:border-gray-400"
          />
          <span className="text-xl text-gray-500">sec</span>
        </div>
      </div>

      {status && (
        <div
          className={`px-4 py-3 rounded-lg text-sm mb-4 ${
            isRinging
              ? "bg-red-50 text-red-600 animate-pulse"
              : "bg-gray-50 text-gray-500"
          }`}
        >
          {status}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={startAlarm}
          disabled={isRunning}
          className="flex-1 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Set Alarm
        </button>
        <button
          onClick={stopAlarm}
          disabled={!isRunning && !isRinging}
          className="flex-1 py-2.5 text-sm font-medium border border-red-200 text-red-500 rounded-lg hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isRinging ? "Dismiss" : "Cancel"}
        </button>
      </div>
    </div>
  );
}
