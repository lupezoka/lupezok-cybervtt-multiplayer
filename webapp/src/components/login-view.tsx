import { useEffect, useRef, useState } from "react";

import type { LoginProfile } from "@/lib/mock-data";

type Props = {
  loginHandle: string;
  loginSecret: string;
  setLoginHandle: (value: string) => void;
  setLoginSecret: (value: string) => void;
  loginProfile: LoginProfile;
  onConnect: () => void;
  loginError?: string | null;
};

const bootLines = [
  "[BOOT  ] Neural kernel loading...",
  "[DATA  ] Accessing mesa registry...",
  "[SCAN  ] Synaptic implants detected",
  "[NET   ] Quantum tunnel stabilizing",
  "[SEC   ] Firewall engaged",
  "[ACCESS] Terminal access granted",
];

export function LoginView({
  loginHandle,
  loginSecret,
  setLoginHandle,
  setLoginSecret,
  loginProfile,
  onConnect,
  loginError,
}: Props) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [bootDone, setBootDone] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [barWidth, setBarWidth] = useState(0);

  // Boot sequence typing animation
  useEffect(() => {
    if (visibleLines < bootLines.length) {
      const timer = setTimeout(() => setVisibleLines((v) => v + 1), 500);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setBootDone(true), 300);
    return () => clearTimeout(timer);
  }, [visibleLines]);

  // Ref para limpar o interval se o componente desmontar durante a animação
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, []);

  /**
   * Barra de progresso com glitch aleatório — adaptado de js.txt (planilha original).
   * Incrementa 0→100% com 10% de chance de pulo para trás a cada tick.
   */
  const handleConnect = () => {
    if (connecting) return;
    setConnecting(true);

    let progress = 0;
    progressRef.current = setInterval(() => {
      progress += 2;

      // 10% de chance de glitch — barra pula para trás
      if (Math.random() < 0.1) {
        setBarWidth(Math.max(0, progress - Math.random() * 10));
      } else {
        setBarWidth(progress);
      }

      if (progress >= 100) {
        if (progressRef.current) clearInterval(progressRef.current);
        progressRef.current = null;
        setBarWidth(100);
        setTimeout(() => {
          onConnect();
          setConnecting(false);
          setBarWidth(0);
        }, 200);
      }
    }, 25);
  };

  const statusMsg = connecting
    ? "Validando credenciais..."
    : loginError
      ? "ACESSO NEGADO"
      : null;

  return (
    <section className="panel panel-accent crt-frame mx-auto w-full max-w-4xl rounded-[32px] p-5 sm:p-6">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-green-300/20 bg-black/55 p-5">
            <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
              boot sequence
            </p>
            <h2
              className="glitch-title glow-text mt-3 text-3xl font-semibold tracking-[0.18em] text-green-100"
              data-text="NEURAL CYBERDECK"
            >
              NEURAL CYBERDECK
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-green-100/72">
              {loginProfile.routeHint}
            </p>
          </div>

          <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-4">
            <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
              boot log
            </p>
            <div className="glow-text mt-4 space-y-2 font-mono text-sm text-green-100/80">
              {bootLines.slice(0, visibleLines).map((line) => (
                <div
                  key={line}
                  className="animate-fade-in rounded-xl border border-green-500/10 bg-black/60 px-3 py-2"
                >
                  {line}
                </div>
              ))}
              {visibleLines < bootLines.length && (
                <span className="inline-block animate-pulse text-green-300">_</span>
              )}
            </div>
          </div>
        </div>

        <div
          className={[
            "terminal-glow rounded-[30px] border border-green-500/15 bg-black/70 p-5 transition-opacity duration-500",
            bootDone ? "opacity-100" : "pointer-events-none opacity-0",
          ].join(" ")}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-green-500/15 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
                access gate
              </p>
              <h3
                className="glitch-mono glow-text mt-2 text-2xl font-semibold tracking-[0.16em] text-green-100"
                data-text="Login"
              >
                Login
              </h3>
            </div>
            <span className="rounded-full border border-green-300/25 bg-green-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.35em] text-green-50">
              {loginProfile.handle}
            </span>
          </div>

          <div className="mt-5 grid gap-4">
            <Field label="USER" value={loginHandle} onChange={setLoginHandle} />
            <Field label="PASS" value={loginSecret} onChange={setLoginSecret} type="password" />
          </div>

          <div className="mt-5 rounded-[24px] border border-green-500/15 bg-black/50 p-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/60">
              access
            </p>
            <p className="mt-2 text-sm leading-6 text-green-100/80">{loginProfile.access}</p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="rounded-full border border-green-300/32 bg-gradient-to-b from-green-950/95 to-green-900/80 px-5 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-green-100 shadow-[0_0_14px_rgba(0,255,0,0.1)] transition hover:border-green-300/72 hover:shadow-[0_0_18px_rgba(0,255,0,0.18)] disabled:opacity-50"
            >
              {connecting ? "connecting..." : "connect"}
            </button>
          </div>

          {statusMsg ? (
            <div
              className={[
                "mt-4 rounded-[20px] border px-4 py-3 text-sm",
                statusMsg === "ACESSO NEGADO"
                  ? "border-red-400/30 bg-red-950/20 text-red-300"
                  : "border-green-300/18 bg-black/60 text-green-100/78",
              ].join(" ")}
            >
              {statusMsg}
            </div>
          ) : loginError ? (
            <div className="mt-4 rounded-[20px] border border-red-400/30 bg-red-950/20 px-4 py-3 text-sm text-red-300">
              {loginError}
            </div>
          ) : null}

          <div className="mt-5 h-2 rounded-full bg-green-950/80">
            <div
              className="h-2 rounded-full bg-green-300 shadow-[0_0_14px_rgba(0,255,0,0.45)] transition-all duration-700"
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] uppercase tracking-[0.35em] text-green-300/55">
            {barWidth > 0 ? `handshake ${barWidth}%` : "awaiting connection"}
          </p>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "password";
}>) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-[0.35em] text-green-300/60">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-green-300/28 bg-black/82 px-4 py-3 text-sm tracking-[0.1em] text-green-100 shadow-[0_0_0_1px_rgba(0,255,0,0.05)_inset,0_0_10px_rgba(0,255,0,0.08)] outline-none transition focus:border-green-300/72 focus:shadow-[0_0_0_2px_rgba(0,255,0,0.15)]"
      />
    </label>
  );
}
