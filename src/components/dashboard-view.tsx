import { useState } from "react";

import { campaign, type PlayerSheet, type Tone } from "@/lib/mock-data";

import { Avatar, Panel, Pill } from "@/components/cyber-ui";

type Props = {
  sheets: PlayerSheet[];
  onPickSheet: (sheet: PlayerSheet) => void;
  onLogout: () => void;
  onPlayerCreate: (handle: string, password: string, character: string, role: string, tone: Tone) => void;
  onPlayerDelete: (handle: string) => void;
  onExportBackup?: () => void;
  onImportBackup?: (jsonString: string) => void;
  onSendHack: (handle: string, message: string) => void;
};

const toneOptions: Tone[] = ["cyan", "lime", "magenta", "amber"];

function MiniResourceBar({ label, current, max }: { label: string; current: number; max: number }) {
  const ratio = max > 0 ? current / max : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-[8px] uppercase tracking-[0.15em] text-green-400/50 truncate">{label}</span>
      <div className="h-1.5 flex-1 rounded-full bg-green-950/60">
        <div
          className={`h-1.5 rounded-full ${
            ratio > 0.6 ? "bg-green-400/70" : ratio > 0.3 ? "bg-amber-400/70" : "bg-red-400/70"
          }`}
          style={{ width: `${Math.min(100, ratio * 100)}%` }}
        />
      </div>
      <span className="w-8 text-right text-[8px] text-green-300/50">{current}</span>
    </div>
  );
}

function MiniNeuralBar({ current, max, sweetSpot, isUnstable }: { current: number; max: number; sweetSpot: number; isUnstable: boolean }) {
  const ratio = max > 0 ? current / max : 0;
  const sweetRatio = max > 0 ? sweetSpot / max : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-[8px] uppercase tracking-[0.15em] text-cyan-400/50 truncate">carga</span>
      <div className="h-1.5 flex-1 rounded-full bg-green-950/60 relative mt-1">
        {/* Sweet spot background */}
        <div 
          className="absolute h-full bg-green-900/30"
          style={{ width: `${Math.min(100, sweetRatio * 100)}%` }}
        />
        {/* Sweet spot cursor */}
        <div 
          className="absolute h-[8px] w-px bg-amber-400/80 -top-[1px]"
          style={{ left: `${Math.min(100, sweetRatio * 100)}%` }}
        />
        {/* Fill bar */}
        <div
          className={`absolute h-full rounded-full ${
            isUnstable ? "bg-red-400/80" : "bg-cyan-400/80"
          }`}
          style={{ width: `${Math.min(100, ratio * 100)}%` }}
        />
      </div>
      <span className="w-8 text-right text-[8px] text-cyan-300/50">{current}</span>
    </div>
  );
}

export function DashboardView({ sheets, onPickSheet, onLogout, onPlayerCreate, onPlayerDelete, onExportBackup, onImportBackup, onSendHack: _onSendHack }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [fHandle, setFHandle] = useState("");
  const [fPassword, setFPassword] = useState("");
  const [fCharacter, setFCharacter] = useState("");
  const [fRole, setFRole] = useState("");
  const [fTone, setFTone] = useState<Tone>("cyan");

  const resetForm = () => {
    setFHandle("");
    setFPassword("");
    setFCharacter("");
    setFRole("");
    setFTone("cyan");
    setShowForm(false);
  };

  const handleCreate = () => {
    const handle = fHandle.trim().toLowerCase();
    const password = fPassword.trim();
    const character = fCharacter.trim();
    const role = fRole.trim();
    if (!handle || !password || !character) return;
    const exists = sheets.some((s) => s.handle === handle);
    if (exists) return;
    onPlayerCreate(handle, password, character, role || "Operador", fTone);
    resetForm();
  };

  const handleDelete = (handle: string) => {
    onPlayerDelete(handle);
    setDeleteConfirm(null);
  };

  return (
    <Panel kicker="GM" title="Dashboard do mestre" hint="Linha de comando da mesa">
      <div className="flex flex-wrap items-center justify-end gap-3 border-b border-green-500/20 pb-4">
        <div className="flex gap-2">
          {onExportBackup && (
            <button
              type="button"
              onClick={onExportBackup}
              className="rounded-full border border-cyan-300/30 bg-cyan-950/40 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-cyan-100 transition hover:border-cyan-300/55 hover:bg-cyan-950/60"
            >
              exportar backup
            </button>
          )}
          {onImportBackup && (
            <label className="cursor-pointer rounded-full border border-cyan-300/30 bg-cyan-950/40 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-cyan-100 transition hover:border-cyan-300/55 hover:bg-cyan-950/60">
              importar
              <input 
                type="file" 
                accept="application/json" 
                className="hidden" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (re) => {
                    const content = re.target?.result;
                    if (typeof content === "string") onImportBackup(content);
                  };
                  reader.readAsText(file);
                }} 
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="rounded-full border border-green-300/30 bg-green-950/40 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/55 hover:bg-green-950/60"
          >
            {showForm ? "cancelar" : "+ novo player"}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-full border border-green-300/20 bg-black/60 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
          >
            logout
          </button>
        </div>
      </div>

      <>
        {/* Create player form */}
          {showForm && (
            <div className="mt-4 rounded-[24px] border border-green-300/25 bg-black/70 p-5">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                novo operador
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Handle (login)</label>
                  <input
                    type="text"
                    value={fHandle}
                    onChange={(e) => setFHandle(e.target.value)}
                    placeholder="handle unico"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Senha</label>
                  <input
                    type="text"
                    value={fPassword}
                    onChange={(e) => setFPassword(e.target.value)}
                    placeholder="senha do player"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Personagem</label>
                  <input
                    type="text"
                    value={fCharacter}
                    onChange={(e) => setFCharacter(e.target.value)}
                    placeholder="Nome // Codinome"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Funcao</label>
                  <input
                    type="text"
                    value={fRole}
                    onChange={(e) => setFRole(e.target.value)}
                    placeholder="ex: Infiltrador, Suporte"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Tom visual</label>
                  <div className="mt-2 flex gap-2">
                    {toneOptions.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFTone(t)}
                        className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition ${
                          fTone === t
                            ? "border border-green-300/50 bg-green-950/60 text-green-100"
                            : "border border-green-500/15 bg-black/40 text-green-300/50 hover:border-green-300/30"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={!fHandle.trim() || !fPassword.trim() || !fCharacter.trim()}
                  className="rounded-full border border-green-300/35 bg-green-950/50 px-6 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/60 hover:bg-green-900/60 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  criar player
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-green-500/15 bg-black/40 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-300/60 transition hover:border-green-300/30"
                >
                  cancelar
                </button>
              </div>
            </div>
          )}

          {/* Player cards grid */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {sheets.map((sheet) => {
              const cnResource = sheet.resources.find((r) => r.key === "cn");
              const cnUsed = cnResource ? cnResource.max - cnResource.current : 0;
              const isNeuralUnstable = cnUsed > sheet.sweetSpot;
              const isDeleting = deleteConfirm === sheet.handle;

              return (
                <div
                  key={sheet.handle}
                  className="rounded-[26px] border border-green-500/15 bg-black/55 p-4 transition hover:border-green-300/30"
                >
                  {/* Click to view sheet */}
                  <button
                    type="button"
                    onClick={() => onPickSheet(sheet)}
                    className="w-full text-left"
                  >
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <Avatar tone={sheet.tone} label={sheet.handle} />
                      <div className="flex-1 min-w-0">
                        <p className="glow-text truncate text-sm font-medium uppercase tracking-[0.18em] text-green-50">
                          {sheet.character}
                        </p>
                        <p className="truncate text-[10px] text-green-100/55">{sheet.role}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Pill tone={sheet.tone}>{sheet.status}</Pill>
                        {isNeuralUnstable && (
                          <span className="text-[8px] uppercase tracking-[0.2em] text-red-400/70">neural instavel</span>
                        )}
                      </div>
                    </div>

                    {/* Info line */}
                    <div className="mt-3 font-mono text-[9px] text-green-400/50">
                      Lv.{sheet.level} / {sheet.origin} / Age:{sheet.age}
                    </div>

                    {/* Resource bars */}
                    <div className="mt-3 space-y-1">
                      {sheet.resources.slice(0, 3).map((res) => (
                        <MiniResourceBar key={res.key} label={res.label.split(" ")[0]} current={res.current} max={res.max} />
                      ))}
                      {cnResource && (
                        <MiniNeuralBar current={cnUsed} max={cnResource.max} sweetSpot={sheet.sweetSpot} isUnstable={isNeuralUnstable} />
                      )}
                    </div>

                    {/* Attributes inline */}
                    <div className="mt-3 flex gap-2">
                      {sheet.stats.map((stat) => (
                        <div key={stat.key} className="flex-1 rounded-lg border border-green-500/10 bg-black/40 px-2 py-1 text-center">
                          <p className="text-[7px] uppercase tracking-[0.2em] text-green-400/50">{stat.label.slice(0, 3)}</p>
                          <p className="glow-text text-sm font-semibold text-green-50">{stat.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Reputation */}
                    <div className="mt-2 flex gap-3 text-[8px] uppercase tracking-[0.15em] text-green-400/45">
                      <span>C:{sheet.reputation.corp}</span>
                      <span>R:{sheet.reputation.rua}</span>
                      <span>N:{sheet.reputation.net}</span>
                      <span>M:{sheet.reputation.militar}</span>
                    </div>
                  </button>

                  {/* Action buttons */}
                  <div className="mt-3 flex items-center justify-between border-t border-green-500/10 pt-3">
                    <button
                      type="button"
                      onClick={() => onPickSheet(sheet)}
                      className="rounded-full border border-green-300/20 bg-black/50 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-200/70 transition hover:border-green-300/45"
                    >
                      editar ficha
                    </button>
                    {!isDeleting ? (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(sheet.handle)}
                        className="rounded-full border border-red-400/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-red-300/50 transition hover:border-red-400/40 hover:text-red-300/80"
                      >
                        remover
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase tracking-[0.2em] text-red-400/70">confirmar?</span>
                        <button
                          type="button"
                          onClick={() => handleDelete(sheet.handle)}
                          className="rounded-full border border-red-400/40 bg-red-950/30 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-red-300 transition hover:bg-red-900/40"
                        >
                          sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(null)}
                          className="rounded-full border border-green-500/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/30"
                        >
                          nao
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live summary */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-green-500/10 bg-black/60 px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/55">mission</p>
              <p className="mt-2 text-sm text-green-50">{campaign.mission}</p>
            </div>
            <div className="rounded-2xl border border-green-500/10 bg-black/60 px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/55">threat</p>
              <p className="mt-2 text-sm text-green-50">{campaign.threat}</p>
            </div>
            <div className="rounded-2xl border border-green-500/10 bg-black/60 px-4 py-3">
              <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/55">location</p>
              <p className="mt-2 text-sm text-green-50">{campaign.location}</p>
            </div>
          </div>
        </>
    </Panel>
  );
}
