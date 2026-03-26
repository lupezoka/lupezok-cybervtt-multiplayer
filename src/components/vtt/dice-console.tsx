"use client";

import React from "react";
import { type RollResult, formatRollDetail } from "@/lib/dice";

interface DiceConsoleProps {
  showDiceConsole: boolean;
  setShowDiceConsole: (show: boolean) => void;
  diceConsolePos: { x: number; y: number };
  setDiceConsolePos: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  setIsDragging: (dragging: boolean) => void;
  setDragOffset: (offset: { x: number; y: number }) => void;
  isRolling: boolean;
  shuffleValue: number | string;
  rollError: string | null;
  lastRoll: RollResult | null;
  customRoll: string;
  setCustomRoll: (val: string) => void;
  handleRoll: (notation: string, rollLabel?: string) => void;
}

export function DiceConsole({
  showDiceConsole,
  setShowDiceConsole,
  diceConsolePos,
  setIsDragging,
  setDragOffset,
  isRolling,
  shuffleValue,
  rollError,
  lastRoll,
  customRoll,
  setCustomRoll,
  handleRoll,
}: DiceConsoleProps) {
  if (!showDiceConsole) return null;

  return (
    <div
      style={{
        left: diceConsolePos.x,
        top: diceConsolePos.y,
        background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(10,10,10,0.98) 100%)",
      }}
      className={`absolute z-[100] w-72 p-4 border rounded-2xl shadow-[0_0_30px_rgba(251,191,36,0.15)] animate-in zoom-in-95 duration-200 overflow-hidden ${isRolling ? "border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.3)]" : "border-amber-500/30"
        }`}
    >
      {/* Cyberpunk Scanlines Layer */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]" />
      </div>

      <div
        onMouseDown={(e) => {
          setIsDragging(true);
          setDragOffset({
            x: e.clientX - diceConsolePos.x,
            y: e.clientY - diceConsolePos.y,
          });
        }}
        className="flex items-center justify-between mb-4 pb-2 border-b border-amber-500/10 cursor-move relative z-10"
      >
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isRolling ? "bg-amber-400 animate-pulse" : "bg-amber-900"}`} />
          <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-amber-400 select-none">Dice Console v1.0</h4>
        </div>
        <button
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setShowDiceConsole(false)}
          className="text-amber-500/60 hover:text-amber-400 text-xs"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4 relative z-10">
        {["d4", "d6", "d8", "d10", "d12", "d20", "d100"].map(d => (
          <button
            key={d}
            disabled={isRolling}
            onClick={() => handleRoll(d, d.toUpperCase())}
            className="py-2 bg-amber-950/20 border border-amber-500/20 rounded hover:bg-amber-900/40 hover:border-amber-400/50 transition group disabled:opacity-50"
          >
            <span className="text-[11px] font-mono text-amber-200/80 group-hover:text-amber-100">{d.toUpperCase()}</span>
          </button>
        ))}
        <button
          onClick={() => setCustomRoll("")}
          className="py-2 border border-amber-500/10 rounded text-[9px] opacity-40 hover:opacity-100 transition"
        >
          CLR
        </button>
      </div>

      <div className="space-y-3 relative z-10">
        <div className="relative">
          <input
            type="text"
            value={customRoll}
            disabled={isRolling}
            onChange={(e) => setCustomRoll(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && customRoll && handleRoll(customRoll)}
            placeholder="Ex: 2d6+4"
            className={`w-full bg-black/40 border rounded px-3 py-2 text-sm text-amber-100 font-mono focus:border-amber-400 outline-none transition-all placeholder:text-amber-900 ${rollError ? "border-red-500 animate-pulse" : "border-amber-500/20"
              }`}
          />
          <button
            onClick={() => customRoll && handleRoll(customRoll)}
            disabled={isRolling}
            className="absolute right-2 top-1.5 px-2 py-1 bg-amber-500/10 text-amber-500 text-[10px] border border-amber-500/20 rounded hover:bg-amber-500/20 hover:text-amber-400 hover:border-amber-400/40 transition-all"
          >
            ROLL
          </button>
        </div>

        {rollError && (
          <div className="p-2 border border-red-500/30 bg-red-500/10 rounded flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
            <span className="text-red-500 text-[10px] animate-pulse">⚠</span>
            <span className="text-[9px] text-red-200 uppercase font-black tracking-widest">{rollError}</span>
          </div>
        )}

        {(lastRoll || isRolling) && !rollError && (
          <div className={`p-4 bg-amber-500/[0.03] border rounded-lg transition-all duration-300 ${isRolling ? "border-amber-400/40 animate-pulse bg-amber-400/5" : "border-amber-500/10"
            }`}>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-[8px] text-amber-500/40 uppercase tracking-[0.2em] font-bold">
                {isRolling ? "Calculating..." : lastRoll?.label || "Rolling"}
              </span>
              {!isRolling && lastRoll && (
                <span className="text-[9px] text-amber-600 font-mono">{lastRoll.time}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className={`text-4xl font-black tracking-tighter ${isRolling ? "text-amber-400/60 blur-[1px]" : "text-amber-100 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]"
                  }`}>
                  {isRolling ? shuffleValue : lastRoll?.total}
                </span>
                {!isRolling && lastRoll && (
                  <span className="text-[10px] text-amber-500/60 font-mono uppercase tracking-tighter self-end mb-1">
                    {lastRoll.notation}
                  </span>
                )}
              </div>
              {!isRolling && lastRoll && (
                <div className="text-right">
                  <span className="block text-[8px] text-amber-600 uppercase font-bold tracking-widest mb-0.5">Matrix Results</span>
                  <span className="text-[10px] text-amber-200/40 font-mono italic bg-white/5 px-1.5 py-0.5 rounded leading-none">{formatRollDetail(lastRoll)}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
