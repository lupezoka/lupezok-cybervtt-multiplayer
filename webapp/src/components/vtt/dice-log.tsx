"use client";

import React from "react";

interface DiceLogProps {
  isLogMinimized: boolean;
  setIsLogMinimized: (minimized: boolean) => void;
  rollLog: any[];
}

export function DiceLog({
  isLogMinimized,
  setIsLogMinimized,
  rollLog,
}: DiceLogProps) {
  return (
    <div
      className={`absolute bottom-4 left-4 z-40 transition-all duration-300 flex flex-col ${isLogMinimized ? "w-40 h-8" : "w-64 h-64"
        }`}
    >
      <div className={`flex items-center justify-between p-2 bg-black/90 border border-amber-500/30 backdrop-blur-md transition-all ${
        isLogMinimized ? "rounded-full px-3 h-full" : "rounded-t-xl"
      }`}>
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-[9px] font-black tracking-widest text-amber-500/80 uppercase truncate">
            {isLogMinimized ? "Log" : "Matrix Log"}
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
        </div>
        <button
          onClick={() => setIsLogMinimized(!isLogMinimized)}
          className="text-amber-500/60 hover:text-amber-400 text-xs px-2"
        >
          {isLogMinimized ? "+" : "−"}
        </button>
      </div>

      {!isLogMinimized && (
        <div className="flex-1 bg-black/80 border-x border-b border-amber-500/20 rounded-b-xl overflow-y-auto custom-scrollbar p-2 space-y-2 backdrop-blur-sm">
          {(!rollLog || rollLog.length === 0) ? (
            <div className="h-full flex items-center justify-center italic text-[9px] text-amber-500/20 uppercase tracking-widest">
              Sem registros na rede...
            </div>
          ) : (
            rollLog.map((roll: any, idx: number) => (
              <div
                key={idx}
                className="p-2 border border-amber-500/10 bg-amber-500/[0.02] rounded-lg animate-in fade-in slide-in-from-left-2 duration-300"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-amber-400/80 truncate">
                    {roll.label?.split(":")[0] || "USER"}: {roll.notation}
                  </span>
                  <span className="text-[8px] text-amber-600/50 font-mono tracking-tighter">{roll.time}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-amber-100 drop-shadow-[0_0_5px_rgba(251,191,36,0.3)]">
                    {roll.total}
                  </span>
                  <span className="text-[9px] text-amber-500/40 font-mono italic truncate">
                    [{roll.results.join(", ")}]{roll.modifier !== 0 ? ` ${roll.modifier > 0 ? "+" : ""}${roll.modifier}` : ""}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
