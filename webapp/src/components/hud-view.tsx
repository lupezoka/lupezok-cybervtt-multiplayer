import { useState } from "react";

import type { HudEvent, PlayerSheet } from "@/lib/mock-data";

import { Panel, Pill, ProgressMeter } from "@/components/cyber-ui";

type Props = {
  sheet: PlayerSheet;
  sheets: PlayerSheet[];
  hudEvents: HudEvent[];
  onBroadcastEvent: (title: string, detail: string) => void;
  onSendHack: (handle: string, message: string) => void;
  onOpenSheet: () => void;
  onOpenDashboard: () => void;
  onLogout: () => void;
};

const quickActions = [
  "Broadcast alert",
  "Ping selected sheet",
  "Overclock team",
  "Reset status stack",
];

export function HudView({
  sheet,
  sheets,
  hudEvents,
  onBroadcastEvent,
  onSendHack,
  onOpenSheet,
  onOpenDashboard,
  onLogout,
}: Props) {
  const [msgTitle, setMsgTitle] = useState("");
  const [msgDetail, setMsgDetail] = useState("");

  const [hackTarget, setHackTarget] = useState<string>("all");
  const [hackMessage, setHackMessage] = useState<string>("");
  const [hackSent, setHackSent] = useState(false);

  const sendMessage = () => {
    const title = msgTitle.trim() || "GM Broadcast";
    const detail = msgDetail.trim();
    if (!detail) return;
    onBroadcastEvent(title, detail);
    setMsgTitle("");
    setMsgDetail("");
  };

  const sendHack = () => {
    if (!hackMessage.trim()) return;
    onSendHack(hackTarget, hackMessage);
    setHackSent(true);
    setHackMessage("");
    setTimeout(() => setHackSent(false), 3000);
  };

  // Only player sheets (exclude master)
  const playerSheets = sheets.filter((s) => s.handle !== "mestre");

  return (
    <Panel kicker="LIVE" title="HUD do mestre" hint="Eventos e respostas da mesa">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Pill tone="lime">master</Pill>
          <Pill tone="cyan">{sheet.character}</Pill>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-full border border-green-300/20 bg-black/60 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
        >
          logout
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.88fr]">
        {/* Left: message input + event feed */}
        <div className="space-y-4">
          {/* GM message broadcast */}
          <div className="rounded-[28px] border border-green-300/30 bg-black/55 p-5">
            <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
              broadcast message
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="Titulo (opcional)"
                className="w-full rounded-2xl border border-green-300/20 bg-black/80 px-4 py-2 text-sm text-green-100 placeholder-green-500/40 outline-none transition focus:border-green-300/60"
              />
              <textarea
                value={msgDetail}
                onChange={(e) => setMsgDetail(e.target.value)}
                placeholder="Mensagem para a mesa..."
                rows={3}
                className="w-full resize-none rounded-2xl border border-green-300/20 bg-black/80 px-4 py-3 text-sm leading-6 text-green-100 placeholder-green-500/40 outline-none transition focus:border-green-300/60"
              />
              <button
                type="button"
                onClick={sendMessage}
                className="w-full rounded-full border border-green-300/32 bg-gradient-to-b from-green-950/95 to-green-900/80 px-5 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-green-100 shadow-[0_0_14px_rgba(0,255,0,0.1)] transition hover:border-green-300/72 hover:shadow-[0_0_18px_rgba(0,255,0,0.18)]"
              >
                transmit
              </button>
            </div>
          </div>

          {/* Hack / Acesso Externo */}
          <div className="rounded-[28px] border border-green-400/20 bg-black/55 p-5">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
                acesso externo // hack
              </p>
              <span className="rounded-full border border-red-400/30 bg-red-950/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-red-300/80">
                override
              </span>
            </div>
            <p className="text-[10px] text-green-500/50 mb-4 leading-relaxed">
              Injeta uma anomalia neural na interface do operador alvo. O player verá
              um terminal de acesso externo com sua mensagem.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/55">
                  Alvo
                </label>
                <select
                  value={hackTarget}
                  onChange={(e) => setHackTarget(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-green-500/20 bg-black/60 px-3 py-2 text-sm text-green-100 outline-none focus:border-green-400 uppercase tracking-wide"
                >
                  <option value="all">BROADCAST GLOBAL — todos os players</option>
                  {playerSheets.map((s) => (
                    <option key={s.handle} value={s.handle}>
                      {s.character} ({s.handle})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/55">
                  Payload
                </label>
                <textarea
                  value={hackMessage}
                  onChange={(e) => setHackMessage(e.target.value)}
                  placeholder=">> INSIRA O PAYLOAD DA MENSAGEM..."
                  rows={3}
                  className="mt-1.5 block w-full resize-none rounded-lg border border-green-500/20 bg-black/60 px-3 py-3 font-mono text-sm text-green-300 placeholder-green-500/30 outline-none focus:border-green-400 uppercase tracking-wider leading-relaxed"
                />
              </div>
              <button
                type="button"
                onClick={sendHack}
                disabled={!hackMessage.trim()}
                className="w-full rounded-full border border-red-400/30 bg-red-950/30 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.35em] text-red-200 transition hover:border-red-400/60 hover:bg-red-950/50 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {hackSent ? "✔ OVERRIDE ENVIADO" : "EXECUTAR OVERRIDE"}
              </button>
            </div>
          </div>

          {/* Event feed */}
          <div className="rounded-[28px] border border-green-300/20 bg-black/55 p-5">
            <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
              Event feed
            </p>
            <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto">
              {hudEvents.map((event, i) => (
                <div
                  key={`${event.time}-${event.title}-${i}`}
                  className={[
                    "rounded-2xl border-l-2 px-4 py-4 transition-all",
                    i === 0
                      ? "message-highlight border border-green-300/30 border-l-green-400 bg-green-950/20 shadow-[0_0_18px_rgba(0,255,0,0.08)]"
                      : "border border-green-500/12 border-l-green-500/40 bg-black/70 hover:border-green-500/25 hover:bg-black/60",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    <Pill tone={event.tone}>{event.time}</Pill>
                    <div className="flex-1">
                      <p
                        className={[
                          "text-xs font-medium uppercase tracking-[0.18em]",
                          i === 0 ? "glow-text text-green-50" : "text-green-100",
                        ].join(" ")}
                      >
                        {event.title}
                      </p>
                      <p
                        className={[
                          "mt-2 text-sm leading-6",
                          i === 0 ? "glow-text-strong text-green-50" : "text-green-100/70",
                        ].join(" ")}
                      >
                        {event.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: quick control + sync */}
        <div className="space-y-4">
          <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
              Quick control
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => (
                <button
                  key={action}
                  type="button"
                  onClick={() => {
                    if (action === "Ping selected sheet") {
                      onOpenSheet();
                    } else if (action === "Overclock team") {
                      onOpenDashboard();
                    } else {
                      onBroadcastEvent(action, `${action} triggered by GM`);
                    }
                  }}
                  className="rounded-3xl border border-green-500/15 bg-black/60 px-4 py-4 text-left transition hover:border-green-300/45 hover:bg-green-950/55"
                >
                  <p className="text-sm font-medium text-green-50">{action}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.3em] text-green-300/50">
                    action
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
              Sync
            </p>
            <div className="mt-4 space-y-3">
              <ProgressMeter label="signal" value={94} max={100} tone="cyan" />
              <ProgressMeter label="events" value={hudEvents.length} max={50} tone="lime" />
              <ProgressMeter label="load" value={28} max={100} tone="amber" />
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
