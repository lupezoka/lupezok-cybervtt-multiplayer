"use client";

import { useState, useEffect, useRef } from "react";

const HACK_LINES = [
  ">> INITIALIZING EXTERNAL ACCESS PROTOCOL...",
  ">> SCANNING NODE: 192.168.0.REDACTED",
  ">> BYPASSING FIREWALL... [████░░░░] 42%",
  ">> FIREWALL BYPASSED. LAYER 1 CLEAR.",
  ">> DECRYPTING HASH: SHA-256 / NEURAL-LINK-KEY",
  ">> HASH DECRYPTED. AUTH TOKEN ACQUIRED.",
  ">> INJECTING PAYLOAD INTO NEURAL INTERFACE...",
  ">> OVERRIDE SECURITY MATRIX: ACTIVE",
  ">> ACCESSING CORE COMMS LAYER...",
  ">> CORE ACCESS: GRANTED",
  ">> ESTABLISHING BACKCHANNEL LINK...",
  ">> BACKCHANNEL: STABLE — CNR LOCKED",
  ">> EXECUTING OVERRIDE SEQUENCE...",
  ">> FINAL OUTPUT INCOMING:",
];

const GLITCH_CHARS = "!@#$%&*<>/\\[]{}|~^";

function glitch(text: string, intensity = 0.1): string {
  return text
    .split("")
    .map((c) =>
      Math.random() < 0.1
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : c
    )
    .join("");
}

type Line = { id: number; text: string; isGlitch: boolean; color?: string };

export function HackOverlay({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const [progress, setProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [rebooting, setRebooting] = useState(false);
  const [rebootLines, setRebootLines] = useState<Line[]>([]);
  const [tick, setTick] = useState(0);
  const [shakeStyle, setShakeStyle] = useState({});
  const terminalRef = useRef<HTMLDivElement>(null);
  const lineId = useRef(0);

  const REBOOT_LINES = [
    { text: ">> FIREWALL BREACH DETECTED — INITIATING RESPONSE...", color: "#ff6060" },
    { text: ">> ISOLATING EXTERNAL NODE...", color: "#ff6060" },
    { text: ">> TERMINATING UNAUTHORIZED SESSION...", color: "#ffaa40" },
    { text: ">> FLUSHING NEURAL BUFFER...", color: "#ffaa40" },
    { text: ">> REBOOTING SECURITY MATRIX...", color: "#ffaa40" },
    { text: ">> FIREWALL LAYER 1: RESTORED ✓", color: "#88ffcc" },
    { text: ">> FIREWALL LAYER 2: RESTORED ✓", color: "#88ffcc" },
    { text: ">> ACCESS BLOCKED. CONNECTION SEVERED.", color: "#88ffcc" },
  ];

  const handleReboot = async () => {
    if (rebooting) return;
    setRebooting(true);
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    // Clear terminal and show reboot sequence
    setLines([]);
    setShowMessage(false);
    setShowClose(false);
    setShowProgress(false);
    setRebootLines([]);
    await wait(150);

    let rid = lineId.current;
    for (const rl of REBOOT_LINES) {
      rid += 1;
      setRebootLines((prev) => [...prev, { id: rid, text: rl.text, isGlitch: false, color: rl.color }]);
      await wait(180 + Math.random() * 120);
    }

    await wait(400);
    // Flash screen white briefly then close
    const el = document.getElementById("hack-overlay-root");
    if (el) {
      el.style.backgroundColor = "#ffffff";
      await wait(80);
      el.style.backgroundColor = "#000000";
      await wait(60);
      el.style.backgroundColor = "#ffffff";
      await wait(60);
      el.style.backgroundColor = "#000000";
      await wait(80);
    }
    onClose();
  };

  // Periodic tick for glitch re-render + shake
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
      if (Math.random() < 0.07) {
        const x = (Math.random() - 0.5) * 8;
        const y = (Math.random() - 0.5) * 5;
        setShakeStyle({ transform: `translate(${x}px, ${y}px)` });
        setTimeout(() => setShakeStyle({}), 80);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  // Force page to top when overlay appears
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Scroll to bottom when lines change
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines, rebootLines, showProgress, showMessage]);

  // Run hack sequence — no guard so StrictMode double-invoke works correctly
  useEffect(() => {
    // Reset state on each real mount (handles StrictMode cleanup→remount)
    setLines([]);
    setProgress(0);
    setShowProgress(false);
    setShowMessage(false);
    setShowClose(false);
    lineId.current = 0;

    let alive = true;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const addLine = (text: string, isGlitch = false) => {
      if (!alive) return;
      lineId.current += 1;
      const id = lineId.current;
      setLines((prev) => [...prev, { id, text, isGlitch }]);
    };

    (async () => {
      await wait(300);
      for (const line of HACK_LINES) {
        if (!alive) return;
        const isGlitch =
          line.includes("DECRYPTING") ||
          line.includes("INJECTING") ||
          line.includes("OVERRIDE") ||
          line.includes("BYPASSING");
        addLine(line, isGlitch);
        await wait(200 + Math.random() * 200);
      }

      await wait(200);
      if (!alive) return;
      setShowProgress(true);

      for (let i = 0; i <= 100; i += 3) {
        if (!alive) return;
        setProgress(Math.min(i, 100));
        await wait(30);
      }
      setProgress(100);
      await wait(400);

      if (!alive) return;
      addLine(">> ──────────────────────────────────────");
      addLine(">> MENSAGEM INTERCEPTADA:", true);
      // 3 glitched echoes with increasing corruption
      addLine(">> " + glitch(message.toUpperCase(), 0.2), true);
      await wait(200);
      addLine(">> " + glitch(message.toUpperCase(), 0.4), true);
      await wait(200);
      addLine(">> " + glitch(message.toUpperCase(), 0.6), true);
      await wait(300);
      addLine(">> ──────────────────────────────────────");
      await wait(500);

      if (!alive) return;
      setShowMessage(true);
      setShowClose(true);
    })();

    return () => {
      alive = false;
    };
  }, [message]);

  // consumed to force re-render of glitch lines
  void tick;

  return (
    <div
      id="hack-overlay-root"
      className="fixed inset-0 z-[999] bg-black font-mono text-green-400 overflow-hidden select-none"
      style={shakeStyle}
    >
      {/* Scanlines overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(0,0,0,0.2) 3px, rgba(0,0,0,0.2) 4px)",
        }}
      />

      {/* Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.8) 100%)",
        }}
      />

      {/* Main content — position absolute to fill screen, no flex-1 tricks */}
      <div className="absolute inset-0 z-20 flex flex-col p-6 md:p-10 gap-4">
        {/* Header — fixed height */}
        <div className="shrink-0">
          <p className="text-[10px] uppercase tracking-[0.5em] text-green-500/60 mb-1">
            neural_link // external_access
          </p>
          <h1
            className="text-2xl font-bold uppercase tracking-[0.2em] text-green-300"
            style={{ textShadow: "0 0 10px #00ff88, 0 0 30px #00ff8844" }}
          >
            ⚠ ACESSO EXTERNO DETECTADO ⚠
          </h1>
        </div>

        {/* Terminal scroll area — takes remaining space */}
        <div
          ref={terminalRef}
          className="grow overflow-y-auto text-sm leading-6 space-y-0.5"
          style={{ minHeight: 0 }}
        >
          {lines.map((line) => (
            <div
              key={line.id}
              style={{ color: line.color ?? (line.isGlitch ? "#88ffcc" : "rgba(74,222,128,0.75)"),
                textShadow: line.isGlitch ? "0 0 6px #00ff88" : undefined }}
            >
              {line.isGlitch ? glitch(line.text) : line.text}
            </div>
          ))}

          {/* Reboot sequence lines */}
          {rebootLines.map((line) => (
            <div key={line.id} style={{ color: line.color, fontWeight: 600 }}>
              {line.text}
            </div>
          ))}

          {/* Progress bar */}
          {showProgress && (
            <div className="mt-4 pb-2">
              <p className="text-[11px] uppercase tracking-[0.3em] text-green-500/60 mb-1">
                OVERRIDE PROGRESS
              </p>
              <div className="h-2 w-full rounded-full bg-green-950 overflow-hidden">
                <div
                  className="h-full rounded-full bg-green-400"
                  style={{
                    width: `${progress}%`,
                    transition: "width 0.05s linear",
                    boxShadow: "0 0 10px #00ff88",
                  }}
                />
              </div>
              <p className="mt-0.5 text-right text-[10px] text-green-500/50">
                {progress.toFixed(0)}%
              </p>
            </div>
          )}

          {/* Final message + inline close button */}
          {showMessage && (
            <div
              className="mt-4 rounded-lg border border-green-400/40 bg-green-950/30 p-4"
              style={{ boxShadow: "0 0 20px rgba(0,255,136,0.1)" }}
            >
              <p className="text-[10px] uppercase tracking-[0.4em] text-green-500/60 mb-2">
                mensagem do sistema externo
              </p>
              <p
                className="text-lg font-bold uppercase tracking-[0.1em] text-green-200 animate-pulse"
                style={{ textShadow: "0 0 12px #00ff88, 0 0 30px #00ff8866" }}
              >
                {message}
              </p>

              {showClose && (
                <div className="mt-5 pt-4 border-t border-green-500/20">
                  <button
                    type="button"
                    onClick={handleReboot}
                    disabled={rebooting}
                    className="w-full rounded-lg border border-red-400/40 bg-red-950/20 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.4em] text-red-200 transition hover:bg-red-950/40 hover:border-red-400/70 disabled:opacity-60 disabled:cursor-wait animate-pulse hover:animate-none"
                    style={{ boxShadow: "0 0 12px rgba(255,80,80,0.15)" }}
                  >
                    {rebooting ? "⬛ bloqueando acesso..." : "⟳ reiniciar firewall"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes hackFlicker {
          0%, 94%, 100% { opacity: 1; }
          95% { opacity: 0.8; }
          96% { opacity: 1; }
          97% { opacity: 0.6; }
          98% { opacity: 1; }
        }
      `}} />
    </div>
  );
}
