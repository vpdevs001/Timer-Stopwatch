import { useState } from "react";
import Alarm from "./screens/Alarm";
import StopWatch from "./screens/StopWatch";

type Tab = "alarm" | "stopwatch";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("alarm");

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-lg mx-auto pt-10 px-4">
        <div className="flex border-b border-gray-100 mb-2">
          {(["alarm", "stopwatch"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-xs font-medium tracking-widest uppercase transition-colors ${
                activeTab === tab
                  ? "border-b-2 border-black text-black"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "alarm" && <Alarm />}
        {activeTab === "stopwatch" && <StopWatch />}
      </div>
    </div>
  );
}
