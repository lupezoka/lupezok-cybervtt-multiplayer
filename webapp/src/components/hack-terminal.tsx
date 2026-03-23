"use client";

import { useState, useRef, useEffect } from "react";
import type { PlayerSheet } from "@/lib/mock-data";

type Difficulty = "easy" | "medium" | "hard";
type GamePhase = "idle" | "difficulty_set" | "rolling" | "success" | "failure";

type TermLine = {
  id: number;
  text: string;
  color?: string;
  bold?: boolean;
};

const DIFFICULTY_TARGET: Record<Difficulty, number> = {
  easy: 8,
  medium: 10,
  hard: 12,
};

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "FACIL (alvo: 8)",
  medium: "MEDIO (alvo: 10)",
  hard: "DIFICIL (alvo: 12)",
};

const MAX_BASE_ROLLS = 3;

function rollD12() {
  return Math.floor(Math.random() * 12) + 1;
}

let _gid = 0;
function mkLine(text: string, color?: string, bold?: boolean): TermLine {
  return { id: ++_gid, text, color, bold };
}

function makeBootLines(): TermLine[] {
  return [
    mkLine(""),
    mkLine("═══════════════════════════════════════════", "#33ff88"),
    mkLine("  NEURAL LINK OS v4.7.1 // HACK MODULE", "#88ffcc", true),
    mkLine("═══════════════════════════════════════════", "#33ff88"),
    mkLine(""),
    mkLine("  Modulo de intrusao inicializado.", "#88ffcc"),
    mkLine("  Conexao cifrada estabelecida.", "#88ffcc"),
    mkLine(""),
    mkLine("  Selecione a dificuldade da operacao:", "#aaffdd"),
    mkLine("  > set hacking dificult easy", "#55ff99"),
    mkLine("  > set hacking dificult medium", "#55ff99"),
    mkLine("  > set hacking dificult hard", "#55ff99"),
    mkLine(""),
    mkLine("  Digite 'help' para ver todos os comandos.", "#666"),
    mkLine(""),
  ];
}

function makeHelpLines(): TermLine[] {
  return [
    mkLine(""),
    mkLine("  COMANDOS DISPONIVEIS:", "#aaffdd", true),
    mkLine("  ─────────────────────────────────────────", "#336"),
    mkLine("  set hacking dificult easy     alvo: 8", "#88ffcc"),
    mkLine("  set hacking dificult medium   alvo: 10", "#88ffcc"),
    mkLine("  set hacking dificult hard     alvo: 12", "#88ffcc"),
    mkLine("  roll hack                     rolar d12 + skill", "#88ffcc"),
    mkLine("  clear                         limpar terminal", "#88ffcc"),
    mkLine("  reset                         reiniciar minigame", "#88ffcc"),
    mkLine("  status                        ver estado atual", "#88ffcc"),
    mkLine(""),
  ];
}

export function HackTerminal({
  sheet,
  onBroadcastEvent,
}: {
  sheet: PlayerSheet;
  onBroadcastEvent: (title: string, detail: string) => void;
}) {
  const [lines, setLines] = useState<TermLine[]>(makeBootLines());
  const [input, setInput] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [rollsUsed, setRollsUsed] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const termRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hacking skill level (0–5)
  const hackSkill =
    sheet.skills.find(
      (s) => s.name.toLowerCase() === "hacking"
    )?.level ?? 0;

  // Level 5 skill doubles max rolls
  const maxRolls = hackSkill >= 5 ? MAX_BASE_ROLLS * 2 : MAX_BASE_ROLLS;

  const rollsLeft = maxRolls - rollsUsed;

  const append = (newLines: TermLine[]) => {
    setLines((prev) => [...prev, ...newLines]);
  };

  useEffect(() => {
    if (termRef.current) {
      termRef.current.scrollTop = termRef.current.scrollHeight;
    }
  }, [lines]);

  const resetGame = () => {
    _gid = 0;
    setLines(makeBootLines());
    setDifficulty(null);
    setPhase("idle");
    setRollsUsed(0);
  };

  const processCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    // add to history
    setHistory((h) => [raw, ...h]);
    setHistIdx(-1);

    // echo input
    append([mkLine(`> ${raw}`, "#aaffdd")]);

    // ── Commands ──────────────────────────────────────────
    if (cmd === "help") {
      append(makeHelpLines());
      return;
    }

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    if (cmd === "reset") {
      resetGame();
      return;
    }

    if (cmd === "status") {
      const diffLabel = difficulty ? DIFFICULTY_LABEL[difficulty] : "NAO DEFINIDA";
      const target = difficulty ? DIFFICULTY_TARGET[difficulty] : "—";
      append([
        mkLine(""),
        mkLine("  STATUS DA OPERACAO:", "#aaffdd", true),
        mkLine(`  Operador  : ${sheet.handle.toUpperCase()}`, "#88ffcc"),
        mkLine(`  Skill hack: ${hackSkill}/5${hackSkill >= 5 ? " [ELITE — dados dobrados]" : ""}`, "#88ffcc"),
        mkLine(`  Dificuldade: ${diffLabel}`, "#88ffcc"),
        mkLine(`  Alvo      : ${target}`, "#88ffcc"),
        mkLine(`  Tentativas: ${rollsUsed}/${maxRolls}`, "#88ffcc"),
        mkLine(`  Fase      : ${phase.toUpperCase()}`, "#88ffcc"),
        mkLine(""),
      ]);
      return;
    }

    // set hacking dificult easy/medium/hard
    const setMatch = cmd.match(/^set hacking dificult (easy|medium|hard)$/);
    if (setMatch) {
      const diff = setMatch[1] as Difficulty;
      if (phase === "success" || phase === "failure") {
        append([mkLine("  ! Operacao ja encerrada. Use 'reset' para reiniciar.", "#ff6060")]);
        return;
      }
      setDifficulty(diff);
      setPhase("difficulty_set");
      const target = DIFFICULTY_TARGET[diff];
      append([
        mkLine(""),
        mkLine(`  [OK] Dificuldade definida: ${DIFFICULTY_LABEL[diff]}`, "#88ffcc", true),
        mkLine(`  Voce precisa rolar ${target} ou mais no d12 + skill.`, "#aaffdd"),
        mkLine(`  Skill Hacking: +${hackSkill}${hackSkill >= 5 ? " (ELITE — ${maxRolls} tentativas)" : ""}`, "#aaffdd"),
        mkLine(`  Tentativas disponiveis: ${maxRolls}`, "#aaffdd"),
        mkLine(""),
        mkLine("  Use 'roll hack' para rolar o dado.", "#55ff99"),
        mkLine(""),
      ]);
      return;
    }

    // roll hack
    if (cmd === "roll hack") {
      if (!difficulty) {
        append([
          mkLine(""),
          mkLine("  ! Defina a dificuldade primeiro:", "#ffaa40"),
          mkLine("    set hacking dificult easy / medium / hard", "#55ff99"),
          mkLine(""),
        ]);
        return;
      }
      if (phase === "success") {
        append([mkLine("  ! Hackathon ja concluido com SUCESSO.", "#88ffcc")]);
        return;
      }
      if (phase === "failure") {
        append([mkLine("  ! Operacao encerrada. Use 'reset' para reiniciar.", "#ff6060")]);
        return;
      }

      const target = DIFFICULTY_TARGET[difficulty];
      const die = rollD12();
      const total = die + hackSkill;
      const newUsed = rollsUsed + 1;
      const remaining = maxRolls - newUsed;
      const success = total >= target;

      setRollsUsed(newUsed);

      const dieColor =
        die === 12 ? "#ffff55" : die >= 8 ? "#88ffcc" : die <= 3 ? "#ff4444" : "#aaffdd";

      append([
        mkLine(""),
        mkLine(`  >> ROLANDO d12... [tentativa ${newUsed}/${maxRolls}]`, "#55ff99", true),
        mkLine(`     Dado     : ${die}${die === 12 ? " ★ CRITICO!" : ""}`, dieColor, die === 12),
        mkLine(`     + Skill  : ${hackSkill}`, "#aaffdd"),
        mkLine(`     ─────────────────`, "#336"),
        mkLine(`     Total    : ${total}  vs  Alvo: ${target}`, total >= target ? "#88ffcc" : "#ff6060", true),
        mkLine(""),
      ]);

      if (success) {
        setPhase("success");
        onBroadcastEvent(
          "SUCESSO NO HACKING",
          `O operador ${sheet.character.toUpperCase()} (` +
          `${sheet.handle}) assumiu o controle de um terminal (${DIFFICULTY_LABEL[difficulty].split(" ")[0]}).`
        );
        append([
          mkLine("  ██ ACESSO CONCEDIDO ██", "#33ff88", true),
          mkLine("  Breaching complete — sistema comprometido.", "#88ffcc"),
          mkLine("  Backdoor instalado. Logs apagados.", "#88ffcc"),
          mkLine(""),
          mkLine("  Use 'reset' para nova operacao.", "#555"),
          mkLine(""),
        ]);
      } else if (remaining <= 0) {
        setPhase("failure");
        onBroadcastEvent(
          "INTRUSAO BLOQUEADA",
          `O operador ${sheet.character.toUpperCase()} (` +
          `${sheet.handle}) ativou contra-medidas do ICE tentando hackear um terminal (${DIFFICULTY_LABEL[difficulty].split(" ")[0]}).`
        );
        append([
          mkLine("  !! INTRUSAO BLOQUEADA !!", "#ff4444", true),
          mkLine("  Todas as tentativas esgotadas.", "#ff6060"),
          mkLine("  Firewall contra-atacou — conexao encerrada.", "#ff6060"),
          mkLine("  Risco de rastreamento: ALTO", "#ffaa40"),
          mkLine(""),
          mkLine("  Use 'reset' para tentar novamente.", "#555"),
          mkLine(""),
        ]);
      } else {
        append([
          mkLine(`  ! FALHA — ${total} nao atingiu ${target}.`, "#ffaa40"),
          mkLine(`  Tentativas restantes: ${remaining}`, remaining === 1 ? "#ff6060" : "#ffaa40"),
          mkLine("  Tente novamente: roll hack", "#55ff99"),
          mkLine(""),
        ]);
      }
      return;
    }

    // Unknown
    append([
      mkLine(`  Comando nao reconhecido: '${raw}'`, "#ff6060"),
      mkLine("  Digite 'help' para ver os comandos disponiveis.", "#666"),
      mkLine(""),
    ]);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      processCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(next);
      setInput(history[next] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(histIdx - 1, -1);
      setHistIdx(next);
      setInput(next === -1 ? "" : history[next] ?? "");
    }
  };

  // Status bar color
  const statusColor =
    phase === "success"
      ? "#33ff88"
      : phase === "failure"
      ? "#ff4444"
      : difficulty
      ? "#ffaa40"
      : "#555";

  const statusLabel =
    phase === "success"
      ? "SUCESSO"
      : phase === "failure"
      ? "BLOQUEADO"
      : difficulty
      ? `${difficulty.toUpperCase()} | ${rollsLeft} tentativa${rollsLeft !== 1 ? "s" : ""}`
      : "AGUARDANDO DIFICULDADE";

  return (
    <div
      className="flex flex-col rounded-[28px] border border-green-500/20 bg-black overflow-hidden"
      style={{ height: "calc(100vh - 180px)", minHeight: 480 }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Title bar */}
      <div className="flex items-center justify-between shrink-0 border-b border-green-500/20 px-5 py-3 bg-green-950/20">
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-[0.4em] text-green-400/60">
            neural_link // hack_shell v4.7
          </span>
          {hackSkill >= 5 && (
            <span className="rounded-full border border-amber-400/40 bg-amber-950/30 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-amber-300">
              elite — dados dobrados
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: statusColor }}
          />
          <span className="text-[10px] uppercase tracking-[0.3em]" style={{ color: statusColor }}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Skill info bar */}
      <div className="shrink-0 border-b border-green-500/10 bg-black/60 px-5 py-2 flex gap-6 text-[10px] uppercase tracking-[0.25em] text-green-500/50">
        <span>
          operador: <span className="text-green-300/70">{sheet.handle}</span>
        </span>
        <span>
          hacking skill:{" "}
          <span className="text-green-300/70">
            {hackSkill}/5{hackSkill >= 5 ? " ★" : ""}
          </span>
        </span>
        <span>
          bonus dado: <span className="text-green-300/70">+{hackSkill}</span>
        </span>
        {difficulty && (
          <span>
            alvo: <span className="text-amber-300/70">{DIFFICULTY_TARGET[difficulty]}</span>
          </span>
        )}
      </div>

      {/* Terminal output */}
      <div
        ref={termRef}
        className="flex-1 overflow-y-auto px-5 py-4 text-sm leading-6 font-mono"
        style={{ minHeight: 0 }}
      >
        {lines.map((line) => (
          <div
            key={line.id}
            style={{
              color: line.color ?? "#4ade80",
              fontWeight: line.bold ? 700 : 400,
              whiteSpace: "pre-wrap",
            }}
          >
            {line.text}
          </div>
        ))}
      </div>

      {/* Input row */}
      <div className="shrink-0 flex items-center border-t border-green-500/20 bg-green-950/10 px-5 py-3 gap-3">
        <span className="text-green-400/60 text-sm font-mono shrink-0">
          {sheet.handle}@neural_link:~$
        </span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          className="flex-1 bg-transparent text-sm font-mono text-green-200 outline-none placeholder-green-500/30 caret-green-400"
          placeholder="digite um comando..."
          spellCheck={false}
          autoComplete="off"
          disabled={false}
        />
      </div>
    </div>
  );
}
