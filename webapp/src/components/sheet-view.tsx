import { useState } from "react";

import {
  deriveTotalAttributeBudget,
  deriveTotalSkillBudget,
  sumImplantBonus,
  type CromosEntry,
  type GameResource,
  type HudEvent,
  type LoginProfile,
  type PlayerSheet,
  type Reputation,
  type ResourceKey,
  type StatKey,
  type BonusTargetKey,
  BONUS_TARGET_LABELS,
} from "@/lib/mock-data";

import { Panel, Pill, ProgressMeter } from "@/components/cyber-ui";

type Props = {
  sheet: PlayerSheet;
  isMaster: boolean;
  cromosItems: CromosEntry[];
  hudEvents: HudEvent[];
  onBack: () => void;
  onOpenHud: () => void;
  onOpenCromos: () => void;
  canOpenHud?: boolean;
  onLogout: () => void;
  onStatChange: (key: StatKey, delta: number) => void;
  onResourceChange: (resource: ResourceKey, delta: number, allowOverflow?: boolean) => void;
  onResetStats: () => void;
  onSkillChange: (skillName: string, delta: number) => void;
  onReputationChange: (key: keyof Reputation, delta: number) => void;
  onCyberwareInstall: (trackingCode: string) => void;
  onCyberwareRemove: (trackingCode: string) => void;
  onSheetUpdate: (fields: Partial<PlayerSheet>) => void;
  onCreditsChange: (delta: number) => void;
  onInventoryAddItem: (item: CromosEntry, quantity: number) => void;
  onInventoryRemoveItem: (trackingCode: string, quantity: number) => void;
  onProfileUpdate: (fields: Partial<LoginProfile>) => void;
  activeHandle: string;
  onKnowledgeChange: (knowledgeName: string, acquired: boolean) => void;
};

function getResourceStatus(res: GameResource, sweetSpot: number): string | null {
  const ratio = res.max > 0 ? res.current / res.max : 0;

  switch (res.key) {
    case "vida":
      if (ratio >= 1) return "<<SAUDE ESTAVEL>>";
      if (ratio > 0.75) return "<<DANO LEVE>>";
      if (ratio > 0.5) return "<<DANO MODERADO>>";
      if (ratio > 0.25) return "<<DANO GRAVE>>";
      if (ratio > 0) return "<<ESTADO TERMINAL>>";
      return "<<FALHA TOTAL — INCONSCIENTE>>";
    case "sanidade":
      if (ratio >= 1) return "System.log...ok Neural.connect...ok";
      if (ratio > 0.75) return "<<INSTABILIDADE DETECTADA>>";
      if (ratio > 0.5) return "<<DATAFOG — PERCEPCAO REDUZIDA>>";
      if (ratio > 0.25) return "<<CYBERPSICOSE IMINENTE>>";
      if (ratio > 0) return "<<CYBERPSICOSE>>";
      return "<<COLAPSO NEURAL>>";
    case "pe":
      if (ratio >= 1) return "<<ENERGIA COMPLETA>>";
      if (ratio > 0.5) return "<<ENERGIA MODERADA>>";
      if (ratio > 0.25) return "<<ENERGIA BAIXA>>";
      if (ratio > 0) return "<<RESERVA CRITICA>>";
      return "<<SEM ENERGIA>>";
    case "pc":
      if (ratio >= 1) return "<<FIREWALL INTACTO>>";
      if (ratio > 0.5) return "<<FIREWALL PARCIAL>>";
      if (ratio > 0) return "<<FIREWALL CRITICO>>";
      return "<<FIREWALL OFFLINE>>";
    case "pd":
      if (ratio >= 1) return "<<DEFESAS OPERACIONAIS>>";
      if (ratio > 0.5) return "<<DEFESAS PARCIAIS>>";
      if (ratio > 0) return "<<DEFESAS CRITICAS>>";
      return "<<SEM DEFESAS>>";
    case "cn": {
      const used = res.max - res.current;
      if (used <= 0) return "System.log...ok Neural.connect...ok Status: Limpo";
      if (used <= sweetSpot * 0.6) return "System.log...ok Neural.connect...ok";
      if (used <= sweetSpot) return "<<CARGA NEURAL ESTAVEL>>";
      if (used <= sweetSpot + (res.max - sweetSpot) * 0.5) return "<<OVERCLOCK — INSTABILIDADE NEURAL>>";
      if (used < res.max) return "<<RISCO DE CYBERPSICOSE — DANO NEURAL>>";
      return "<<COLAPSO NEURAL IMINENTE>>";
    }
  }
}

function getResourceTone(res: GameResource, sweetSpot: number): "cyan" | "lime" | "magenta" | "amber" {
  const ratio = res.max > 0 ? res.current / res.max : 0;

  if (res.key === "cn") {
    const used = res.max - res.current;
    if (used > sweetSpot) return "magenta";
    if (used > sweetSpot * 0.8) return "amber";
    return "lime";
  }

  if (ratio >= 0.7) return "lime";
  if (ratio >= 0.4) return "amber";
  return "magenta";
}

export function SheetView({
  sheet,
  isMaster,
  cromosItems,
  hudEvents,
  onBack,
  onOpenHud,
  onOpenCromos,
  canOpenHud = false,
  onLogout,
  onStatChange,
  onResourceChange,
  onResetStats,
  onSkillChange,
  onReputationChange,
  onCyberwareInstall,
  onCyberwareRemove,
  onSheetUpdate,
  onCreditsChange,
  onInventoryAddItem,
  onInventoryRemoveItem,
  onProfileUpdate,
  activeHandle,
  onKnowledgeChange,
}: Props) {
  const [healDmg, setHealDmg] = useState<Record<string, number>>({});
  const [usedAbilities, setUsedAbilities] = useState<Record<string, boolean>>({});
  const [editingInfo, setEditingInfo] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [showImplantPicker, setShowImplantPicker] = useState(false);
  const [implantSearch, setImplantSearch] = useState("");
  const [implantFilterType, setImplantFilterType] = useState<string>("todos");

  const [showInventoryPicker, setShowInventoryPicker] = useState(false);
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryFilterType, setInventoryFilterType] = useState<string>("todos");
  const [creditChange, setCreditChange] = useState<string>("");
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [isSkillsCollapsed, setIsSkillsCollapsed] = useState(false);
  const [isCromosCollapsed, setIsCromosCollapsed] = useState(false);
  const [isReputationCollapsed, setIsReputationCollapsed] = useState(false);
  const [isKnowledgeCollapsed, setIsKnowledgeCollapsed] = useState(false);
  const [isInventoryCollapsed, setIsInventoryCollapsed] = useState(false);

  // Editable fields
  const [editCharacter, setEditCharacter] = useState(sheet.character);
  const [editRole, setEditRole] = useState(sheet.role);
  const [editStatus, setEditStatus] = useState(sheet.status);
  const [editPrompt, setEditPrompt] = useState(sheet.prompt);
  const [editAge, setEditAge] = useState(sheet.age);
  const [editOrigin, setEditOrigin] = useState(sheet.origin);
  const [editLevel, setEditLevel] = useState(sheet.level);

  const getAmount = (key: string) => healDmg[key] ?? 0;
  const setAmount = (key: string, value: number) =>
    setHealDmg((prev) => ({ ...prev, [key]: Math.max(0, value) }));

  const applyHeal = (key: ResourceKey) => {
    const amount = getAmount(key);
    if (amount > 0) {
      onResourceChange(key, amount);
      setAmount(key, 0);
    }
  };

  const applyBonus = (key: ResourceKey) => {
    const amount = getAmount(key);
    if (amount > 0) {
      onResourceChange(key, amount, true);
      setAmount(key, 0);
    }
  };

  const applyDamage = (key: ResourceKey) => {
    const amount = getAmount(key);
    if (amount > 0) {
      onResourceChange(key, -amount);
      setAmount(key, 0);
    }
  };

  const handleUseAbility = (abilityName: string, peCost: number) => {
    onResourceChange("pe", -peCost);
    setUsedAbilities((prev) => ({ ...prev, [abilityName]: true }));
    setTimeout(() => {
      setUsedAbilities((prev) => ({ ...prev, [abilityName]: false }));
    }, 2000);
  };

  const handleInventoryAdd = (entry: CromosEntry, isGrant: boolean = false) => {
    if (!isGrant && sheet.credits < entry.price) return;
    
    if (isGrant) {
      onInventoryAddItem(entry, 1);
    } else {
      const existingIndex = sheet.inventory.findIndex(i => i.trackingCode === entry.trackingCode);
      const newInventory = [...sheet.inventory];
      if (existingIndex >= 0) {
        newInventory[existingIndex] = { ...newInventory[existingIndex], quantity: newInventory[existingIndex].quantity + 1 };
      } else {
        newInventory.push({
          trackingCode: entry.trackingCode,
          value: entry.price,
          name: entry.name,
          manufacturer: entry.manufacturer,
          description: entry.description,
          classification: entry.classification,
          quantity: 1
        });
      }
      onSheetUpdate({ credits: sheet.credits - entry.price, inventory: newInventory });
    }
  };

  const handleInventoryRemove = (trackingCode: string, refund: boolean = false) => {
    const existingIndex = sheet.inventory.findIndex(i => i.trackingCode === trackingCode);
    if (existingIndex === -1) return;
    
    const item = sheet.inventory[existingIndex];
    if (refund) {
      onCreditsChange(item.value);
    }
    onInventoryRemoveItem(trackingCode, 1);
  };

  const saveInfo = () => {
    onSheetUpdate({
      character: editCharacter.trim() || sheet.character,
      role: editRole.trim() || sheet.role,
      status: editStatus.trim() || sheet.status,
      prompt: editPrompt.trim(),
      age: editAge,
      origin: editOrigin.trim() || sheet.origin,
      level: editLevel,
    });
    setEditingInfo(false);
  };

  const cancelInfoEdit = () => {
    setEditCharacter(sheet.character);
    setEditRole(sheet.role);
    setEditStatus(sheet.status);
    setEditPrompt(sheet.prompt);
    setEditAge(sheet.age);
    setEditOrigin(sheet.origin);
    setEditLevel(sheet.level);
    setEditingInfo(false);
  };

  const addNote = () => {
    const text = newNote.trim();
    if (!text) return;
    onSheetUpdate({ notes: [...sheet.notes, text] });
    setNewNote("");
  };

  const removeNote = (index: number) => {
    onSheetUpdate({ notes: sheet.notes.filter((_, i) => i !== index) });
  };

  const cnResource = sheet.resources.find((r) => r.key === "cn");
  const cnUsed = cnResource ? cnResource.max - cnResource.current : 0;
  const isNeuralUnstable = cnUsed > sheet.sweetSpot;

  return (
    <Panel kicker="PLAYER" title="Ficha do jogador" hint="Estado atual do personagem">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Pill tone={sheet.tone}>{sheet.status}</Pill>
          {isNeuralUnstable && (
            <Pill tone="magenta">NEURAL INSTAVEL</Pill>
          )}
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
        {/* Left column */}
        <div className="space-y-4">
          {/* Character info — editable */}
          <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                active sheet
              </p>
              {!editingInfo ? (
                <div className="flex gap-2">
                  {(isMaster || activeHandle === sheet.handle) && (
                    <button
                      type="button"
                      onClick={() => setShowProfileEditor(!showProfileEditor)}
                      className="rounded-full border border-amber-500/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-amber-300/50 transition hover:border-amber-500/30 hover:text-amber-200"
                      title="Configurações de Conta"
                    >
                      {showProfileEditor ? "fechar" : "conta"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingInfo(true)}
                    className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
                  >
                    editar
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveInfo}
                    className="rounded-full border border-green-300/30 bg-green-950/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-100 transition hover:bg-green-900/50"
                  >
                    salvar
                  </button>
                  <button
                    type="button"
                    onClick={cancelInfoEdit}
                    className="rounded-full border border-green-500/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/30"
                  >
                    cancelar
                  </button>
                </div>
              )}
            </div>

            {!editingInfo ? (
              <>
                <h3 className="glow-text mt-3 text-2xl font-semibold tracking-[0.14em] text-green-50">
                  {sheet.character}
                </h3>
                <p className="mt-2 text-sm text-green-100/70">{sheet.role}</p>
                <div className="mt-4 space-y-1 font-mono text-xs text-green-300/70">
                  <p>User.Age..........[<span className="text-green-50">{sheet.age}</span>]</p>
                  <p>User.Origin.......[<span className="text-green-50">{sheet.origin}</span>]</p>
                  <p>User.Level........[<span className="text-green-50">{sheet.level}</span>]</p>
                </div>
                {sheet.prompt && (
                  <p className="mt-3 text-[11px] italic text-green-400/50">
                    Objetivo: {sheet.prompt}
                  </p>
                )}

                {showProfileEditor && (
                  <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-950/10 p-4 animate-fade-in shadow-[0_0_15px_rgba(245,158,11,0.05)]">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-amber-400/60 mb-3">
                      Segurança da Conta
                    </p>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] uppercase tracking-[0.2em] text-amber-200/50 block mb-1">Nova Senha</label>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••"
                            className="form-input !border-amber-500/20 focus:!border-amber-500/40 !bg-black/60"
                          />
                          <button
                            type="button"
                            disabled={!newPassword.trim()}
                            onClick={() => {
                              onProfileUpdate({ password: newPassword });
                              setNewPassword("");
                              setShowProfileEditor(false);
                            }}
                            className="rounded-full border border-amber-400/30 bg-amber-950/40 px-4 py-1 text-[9px] uppercase tracking-[0.2em] text-amber-100 transition hover:bg-amber-900/60 disabled:opacity-30"
                          >
                            atualizar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Personagem</label>
                  <input
                    type="text"
                    value={editCharacter}
                    onChange={(e) => setEditCharacter(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Funcao</label>
                  <input
                    type="text"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Status</label>
                  <input
                    type="text"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Objetivo / Prompt</label>
                  <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Idade</label>
                  <input
                    type="number"
                    min={1}
                    value={editAge}
                    onChange={(e) => setEditAge(Math.max(1, parseInt(e.target.value) || 1))}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Origem</label>
                  <input
                    type="text"
                    value={editOrigin}
                    onChange={(e) => setEditOrigin(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-green-300/50">Level</label>
                  <input
                    type="number"
                    min={1}
                    value={editLevel}
                    onChange={(e) => setEditLevel(Math.max(1, parseInt(e.target.value) || 1))}
                    className="form-input"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reputacao */}
          <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                reputacao
              </p>
              <button
                type="button"
                onClick={() => setIsReputationCollapsed(!isReputationCollapsed)}
                className="flex h-5 w-5 items-center justify-center rounded-full border border-green-500/20 bg-black/40 text-[9px] text-green-300/60 transition hover:border-green-400/50 hover:text-green-200"
                title={isReputationCollapsed ? "Expandir" : "Minimizar"}
              >
                {isReputationCollapsed ? "▼" : "▲"}
              </button>
            </div>
            {!isReputationCollapsed && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {([
                  { key: "corp", label: "CORP" },
                  { key: "rua", label: "RUA" },
                  { key: "net", label: "NET" },
                  { key: "militar", label: "MILITAR" },
                ] as const).map((rep) => (
                  <div
                    key={rep.key}
                    className="rounded-2xl border border-green-500/10 bg-black/60 px-4 py-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.3em] text-green-300/60">
                        {rep.label}
                      </span>
                      <span className="glow-text text-lg font-semibold text-green-50">
                        {sheet.reputation[rep.key]}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-end gap-2">
                      <SmallButton label="-1" onClick={() => onReputationChange(rep.key, -1)} variant="danger" />
                      <SmallButton label="+1" onClick={() => onReputationChange(rep.key, 1)} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conhecimentos */}
          {(() => {
            const intValue = sheet.stats.find(s => s.key === "int")?.value || 0;
            const maxKnowledge = 1 + Math.floor(intValue / 5);
            const acquiredCount = sheet.knowledges.filter((k) => k.acquired).length;
            const canAcquireMore = acquiredCount < maxKnowledge;

            return (
              <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                    conhecimentos
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-green-500/20 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-green-300/60">
                      {acquiredCount}/{maxKnowledge}
                    </span>
                    {canAcquireMore && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-950/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-300">
                        + {maxKnowledge - acquiredCount} livre
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsKnowledgeCollapsed(!isKnowledgeCollapsed)}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-green-500/20 bg-black/40 text-[9px] text-green-300/60 transition hover:border-green-400/50 hover:text-green-200"
                      title={isKnowledgeCollapsed ? "Expandir" : "Minimizar"}
                    >
                      {isKnowledgeCollapsed ? "▼" : "▲"}
                    </button>
                  </div>
                </div>
                {!isKnowledgeCollapsed && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {sheet.knowledges.map((k) => (
                      <button
                        key={k.name}
                        type="button"
                        onClick={() => onKnowledgeChange(k.name, !k.acquired)}
                        disabled={!k.acquired && !canAcquireMore}
                        className={
                          "rounded-xl border px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] text-left truncate transition-colors " +
                          (k.acquired
                            ? "border-green-400/30 bg-green-950/30 text-green-200 hover:border-red-400/30 hover:bg-red-950/30"
                            : ("border-green-500/8 bg-black/40 text-green-500/40 " + (canAcquireMore ? "hover:border-green-400/30 hover:bg-green-900/40 hover:text-green-300 cursor-pointer" : "opacity-50 cursor-not-allowed")))
                        }
                      >
                        {k.acquired ? "+" : "-"} {k.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Stats with +/- */}
          {(() => {
            const budget = deriveTotalAttributeBudget(sheet.level);
            const statSum = sheet.stats.reduce((sum, s) => sum + s.value, 0);
            return (
              <>
                <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                      atributos
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-green-500/20 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-green-300/60">
                        {statSum}/{budget}
                      </span>
                      {sheet.availableAttributePoints > 0 && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-950/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-300">
                          +{sheet.availableAttributePoints} pontos
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {sheet.stats.map((stat) => {
                    const bonus = sumImplantBonus(sheet.cyberware, stat.key as BonusTargetKey);
                    const effectiveValue = stat.value + bonus;
                    return (
                    <div
                      key={stat.key}
                      className="rounded-3xl border border-green-500/15 bg-black/55 p-4"
                    >
                      <div className="flex items-baseline justify-between">
                        <p className="text-xs uppercase tracking-[0.35em] text-green-300/60">
                          {stat.label}
                        </p>
                        <p className="glow-text text-xl font-semibold text-green-50">
                          {stat.value} {bonus > 0 ? <span className="text-green-400/80">[+{bonus}]</span> : null}
                        </p>
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-green-950/80">
                        <div
                          className="h-2 rounded-full bg-green-300 shadow-[0_0_12px_rgba(0,255,0,0.55)]"
                          style={{ width: `${Math.min(100, (effectiveValue / 50) * 100)}%` }}
                        />
                      </div>
                      <div className="mt-3 flex justify-end gap-2">
                        <SmallButton label="-1" onClick={() => onStatChange(stat.key, -1)} variant="danger" />
                        <SmallButton label="+1" onClick={() => onStatChange(stat.key, 1)} disabled={sheet.availableAttributePoints <= 0} />
                      </div>
                    </div>
                  );
                  })}
                </div>
              </>
            );
          })()}

          {/* Resources grid */}
          <div className="rounded-[28px] border border-green-500/15 bg-black/45 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                status do sistema
              </p>
              <button
                type="button"
                onClick={() => {
                  const newResources = sheet.resources.map(r => 
                    r.key !== 'cn' ? { ...r, current: r.max } : r
                  );
                  onSheetUpdate({ resources: newResources });
                }}
                className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
              >
                resetar
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {sheet.resources.filter(r => r.key !== "cn").map((res) => {
                const status = getResourceStatus(res, sheet.sweetSpot);
                const tone = getResourceTone(res, sheet.sweetSpot);
                return (
                  <div key={res.key} className={res.key === "vida" ? "sm:col-span-2" : ""}>
                    <ProgressMeter label={res.label} value={res.current} max={res.max} tone={tone} />
                    {status && (
                      <p className={`mt-1 px-2 text-[9px] uppercase tracking-[0.2em] ${
                        tone === "magenta" ? "text-red-400/80" :
                        tone === "amber" ? "text-amber-400/70" :
                        "text-green-400/60"
                      }`}>
                        {status}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Neural Capacity Custom Tracker */}
            {cnResource && (
              <div className="mt-6 pt-5 border-t border-green-500/15">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                    capacidade neural
                  </p>
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] uppercase tracking-[0.3em] ${
                    isNeuralUnstable
                      ? "border-red-500/30 bg-red-950/20 text-red-300"
                      : "border-green-500/20 bg-green-950/20 text-green-300"
                  }`}>
                    {getResourceStatus(cnResource, sheet.sweetSpot)}
                  </span>
                </div>

                <div className="relative mt-8 pt-6 pb-2">
                  {/* Values row */}
                  <div className="absolute top-0 w-full flex text-[10px] font-mono tracking-widest text-green-300/70">
                    <span className="absolute left-0 -translate-x-1/2">0</span>
                    
                    {/* Sweet spot marker */}
                    <span 
                      className="absolute -translate-x-1/2 flex flex-col items-center top-[-6px]"
                      style={{ left: `${(sheet.sweetSpot / cnResource.max) * 100}%` }}
                    >
                      <span className="text-amber-400/90 font-bold mb-1">{sheet.sweetSpot}</span>
                      <div className="w-px h-[28px] bg-amber-400/70" />
                    </span>
                    
                    <span className="absolute right-0 translate-x-1/2 font-bold text-green-100">{cnResource.max}</span>
                  </div>

                  {/* Main empty bar */}
                  <div className="h-2 w-full rounded-full bg-green-950/50 mt-3 relative overflow-visible">
                    {/* Sweet Spot boundary segment background */}
                    <div 
                      className="absolute h-full bg-green-900/30 border-r border-amber-400/30"
                      style={{ width: `${(sheet.sweetSpot / cnResource.max) * 100}%` }}
                    />
                    
                    {/* Fill bar (Carga Atual = cnUsed) */}
                    <div
                      className={`absolute h-full rounded-full transition-all ${
                        isNeuralUnstable 
                          ? "bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.5)]" 
                          : "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                      }`}
                      style={{ width: `${Math.min(100, (cnUsed / cnResource.max) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center mt-4 text-[10px] uppercase tracking-[0.2em] px-1">
                  <span className="text-green-500/60">CARGA: <span className="text-green-50 glow-text text-xs ml-1">{cnUsed}</span></span>
                  <span className="text-green-500/60 text-right">LIVRE: <span className="text-green-50 glow-text text-xs ml-1">{cnResource.max - cnUsed}</span></span>
                </div>
              </div>
            )}
          </div>

          {/* Heal / Damage panel — disponível para todos (player e master) */}
          <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
              heal / damage / bonus
            </p>
            <div className="mt-4 space-y-3">
              {sheet.resources
                .filter((res) => res.key !== "cn")
                .map((res) => (
                  <div
                    key={res.key}
                    className="flex items-center gap-2 rounded-2xl border border-green-500/10 bg-black/60 px-3 py-2"
                  >
                    <span className="w-24 shrink-0 text-xs uppercase tracking-[0.2em] text-green-300/60 truncate">
                      {res.label}
                    </span>
                    <span className="glow-text min-w-[60px] text-center text-sm font-semibold text-green-50 whitespace-nowrap">
                      {Math.min(res.current, res.max)} {res.current > res.max ? <span className="text-green-400/80">[+{res.current - res.max}]</span> : null}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setAmount(res.key, Math.max(0, getAmount(res.key) - 1))}
                        className="flex h-7 w-5 items-center justify-center rounded-l-lg border border-green-500/25 bg-black/80 text-[9px] text-green-400/70 transition hover:border-green-400/50 hover:text-green-300 hover:shadow-[0_0_6px_rgba(0,255,0,0.15)]"
                      >
                        ▼
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={getAmount(res.key) || ""}
                        onChange={(e) => setAmount(res.key, parseInt(e.target.value) || 0)}
                        placeholder="0"
                        className="cyber-stepper h-7 w-10 border-y border-green-500/25 bg-black/80 text-center text-sm text-green-100 outline-none transition focus:border-green-300/60"
                      />
                      <button
                        type="button"
                        onClick={() => setAmount(res.key, getAmount(res.key) + 1)}
                        className="flex h-7 w-5 items-center justify-center rounded-r-lg border border-green-500/25 bg-black/80 text-[9px] text-green-400/70 transition hover:border-green-400/50 hover:text-green-300 hover:shadow-[0_0_6px_rgba(0,255,0,0.15)]"
                      >
                        ▲
                      </button>
                    </div>
                    <SmallButton label="+ heal" onClick={() => applyHeal(res.key)} />
                    <SmallButton label="+ bonus" onClick={() => applyBonus(res.key)} variant="bonus" />
                    <SmallButton label="- dmg" onClick={() => applyDamage(res.key)} variant="danger" />
                  </div>
                ))}
            </div>
          </div>


          {/* Reset */}
          {isMaster && (
            <button
              type="button"
              onClick={onResetStats}
              className="w-full rounded-full border border-red-400/25 bg-black/60 px-4 py-3 text-sm font-medium uppercase tracking-[0.2em] text-red-300/80 transition hover:border-red-400/50 hover:bg-red-950/30"
            >
              reset attributes (base 1)
            </button>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Pericias */}
          {(() => {
            const skillBudget = deriveTotalSkillBudget(sheet.level);
            const skillSum = sheet.skills.reduce((sum, s) => sum + s.level, 0);
            return (
              <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                      pericias
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSkillsCollapsed(!isSkillsCollapsed)}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-green-500/20 bg-black/40 text-[9px] text-green-300/60 transition hover:border-green-400/50 hover:text-green-200"
                      title={isSkillsCollapsed ? "Expandir" : "Minimizar"}
                    >
                      {isSkillsCollapsed ? "▼" : "▲"}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-green-500/20 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-green-300/60">
                      {skillSum}/{skillBudget}
                    </span>
                    {sheet.availableSkillPoints > 0 && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-950/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-300">
                        +{sheet.availableSkillPoints} pontos
                      </span>
                    )}
                  </div>
                </div>
                {!isSkillsCollapsed && (
                  <div className="mt-3 space-y-1">
                    {sheet.skills.map((skill) => {
                      const bonus = sumImplantBonus(sheet.cyberware, skill.name as BonusTargetKey);
                      const effectiveLevel = skill.level + bonus;
                      return (
                      <div
                        key={skill.name}
                        className="flex items-center justify-between border-b border-green-500/8 py-1.5"
                      >
                        <span className="text-[10px] uppercase tracking-[0.15em] text-green-300/60 truncate">
                          {skill.name}
                        </span>
                        <span className="ml-2 flex shrink-0 items-center gap-3">
                          <SmallButton label="-" onClick={() => onSkillChange(skill.name, -1)} variant="danger" />
                          <span className="glow-text min-w-[90px] text-center text-sm font-semibold text-green-50 whitespace-nowrap">
                             {skill.level} {bonus > 0 ? <span className="text-green-400/80">[+{bonus}] ={effectiveLevel}</span> : null}
                          </span>
                          <span className="text-xs font-medium w-6 text-right text-green-400/60">{skill.diceCount}d</span>
                          <SmallButton label="+" onClick={() => onSkillChange(skill.name, 1)} disabled={sheet.availableSkillPoints <= 0} />
                        </span>
                      </div>
                    );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Chrome — Implantes (enriched from CROMOS catalog) */}
          {(() => {
            const implantTypes = new Set(["optico", "protese", "armadura", "neural", "chip"]);
            const availableImplants = sheet.inventory
              .map((item) => cromosItems.find((c) => c.trackingCode === item.trackingCode))
              .filter((c): c is CromosEntry => c !== undefined && implantTypes.has(c.type));
            const cnAvailable = cnResource?.current ?? 0;

            return (
              <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                      chrome — implantes
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCromosCollapsed(!isCromosCollapsed)}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-green-500/20 bg-black/40 text-[9px] text-green-300/60 transition hover:border-green-400/50 hover:text-green-200"
                      title={isCromosCollapsed ? "Expandir" : "Minimizar"}
                    >
                      {isCromosCollapsed ? "▼" : "▲"}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    {!showImplantPicker && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowImplantPicker(true);
                          setImplantSearch("");
                          setImplantFilterType("todos");
                        }}
                        className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
                      >
                        instalar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onOpenCromos}
                      className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
                    >
                      catalogo
                    </button>
                  </div>
                </div>

                {!isCromosCollapsed && (
                  <>
                    {/* Installed implants */}
                    <div className="mt-3 space-y-2">
                  {sheet.cyberware.length === 0 && (
                    <p className="py-2 text-center text-[10px] text-green-500/40">
                      Nenhum implante instalado
                    </p>
                  )}
                  {sheet.cyberware.map((impl) => {
                    const catalogEntry = cromosItems.find((c) => c.trackingCode === impl.trackingCode);
                    return (
                      <div
                        key={impl.trackingCode}
                        className="rounded-2xl border border-green-500/10 bg-black/60 px-4 py-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-[0.15em] text-green-50">
                            {catalogEntry?.name ?? impl.name}
                          </span>
                          <span className="flex items-center gap-2">
                            {catalogEntry && (
                              <Pill tone={
                                catalogEntry.classification === "SECRETO" ? "magenta" :
                                catalogEntry.classification === "MILITAR" ? "amber" :
                                catalogEntry.classification === "COMERCIAL" ? "lime" : "cyan"
                              }>
                                {catalogEntry.classification}
                              </Pill>
                            )}
                            <span className="rounded-lg border border-green-500/20 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-green-400/60">
                              {impl.type}
                            </span>
                            <span className="text-[10px] text-amber-400/70">CN:{catalogEntry?.cnCost ?? impl.cnCost}</span>
                          </span>
                        </div>
                        {catalogEntry?.manufacturer && (
                          <p className="mt-0.5 text-[10px] text-green-300/40">
                            {catalogEntry.manufacturer}
                          </p>
                        )}
                        <p className="mt-1.5 text-[11px] leading-4 text-green-100/55">
                          {catalogEntry?.description ?? impl.description}
                        </p>
                        {catalogEntry?.bonusType ? (
                          <p className="mt-1 text-[10px] font-semibold text-green-300/80">
                            +{catalogEntry.bonusValue} {BONUS_TARGET_LABELS[catalogEntry.bonusType]}
                          </p>
                        ) : impl.bonusType ? (
                          <p className="mt-1 text-[10px] font-semibold text-green-300/80">
                            +{impl.bonusValue} {BONUS_TARGET_LABELS[impl.bonusType]}
                          </p>
                        ) : null}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {catalogEntry && (
                              <span className="text-[10px] text-amber-400/60">
                                ¢{catalogEntry.price.toLocaleString()}
                              </span>
                            )}
                            <span className="font-mono text-[8px] text-green-500/40">
                              {impl.trackingCode}
                              {catalogEntry?.serial ? ` / ${catalogEntry.serial}` : ""}
                            </span>
                          </div>
                          <SmallButton
                            label="remover"
                            variant="danger"
                            onClick={() => onCyberwareRemove(impl.trackingCode)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Install picker */}
                {showImplantPicker && (
                  <div className="mt-4 rounded-2xl border border-green-300/20 bg-black/70 p-3">
                    <div className="flex flex-col gap-2 mb-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-green-300/60">
                          implantes disponiveis — CN livre: <span className="text-green-50">{cnAvailable}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowImplantPicker(false)}
                          className="rounded-full border border-green-300/40 bg-green-950/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-100 transition hover:bg-green-900/50 hover:border-green-300/60"
                        >
                          confirmar
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="BUSCAR IMPLANTE..."
                        value={implantSearch}
                        onChange={(e) => setImplantSearch(e.target.value)}
                        className="w-full rounded-lg border border-green-500/20 bg-black/50 px-3 py-2 text-xs text-green-100 placeholder-green-500/40 outline-none transition focus:border-green-300/50"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {["todos", "optico", "protese", "armadura", "neural", "chip"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setImplantFilterType(t)}
                            className={`rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] transition ${
                              implantFilterType === t
                                ? "border-green-300/40 bg-green-950/40 text-green-100"
                                : "border-green-500/10 bg-black/40 text-green-500/50 hover:border-green-500/30 hover:text-green-400/80"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                      {(() => {
                        const filtered = availableImplants.filter((entry) => {
                          const matchesType = implantFilterType === "todos" || entry.type === implantFilterType;
                          const term = implantSearch.toLowerCase().trim();
                          const matchesSearch = term === "" 
                            || entry.name.toLowerCase().includes(term)
                            || entry.description.toLowerCase().includes(term)
                            || (entry.manufacturer && entry.manufacturer.toLowerCase().includes(term));
                          return matchesType && !!matchesSearch;
                        });

                        if (filtered.length === 0) {
                          return (
                            <p className="py-2 text-center text-[10px] text-green-500/40">
                              Nenhum implante encontrado
                            </p>
                          );
                        }

                        return filtered.map((entry) => {
                          const canAfford = cnAvailable >= entry.cnCost;
                          return (
                            <div
                              key={entry.trackingCode}
                              className={`rounded-2xl border px-4 py-3 ${
                                canAfford
                                  ? "border-green-500/15 bg-black/50"
                                  : "border-red-500/10 bg-black/50 opacity-50"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium uppercase tracking-[0.15em] text-green-50">
                                  {entry.name}
                                </span>
                                <span className="flex items-center gap-2">
                                  <Pill tone={
                                    entry.classification === "SECRETO" ? "magenta" :
                                    entry.classification === "MILITAR" ? "amber" :
                                    entry.classification === "COMERCIAL" ? "lime" : "cyan"
                                  }>
                                    {entry.classification}
                                  </Pill>
                                  <span className="rounded-lg border border-green-500/20 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-green-400/60">
                                    {entry.type}
                                  </span>
                                  <span className={`text-[10px] ${canAfford ? "text-amber-400/70" : "text-red-400/70"}`}>
                                    CN:{entry.cnCost}
                                  </span>
                                </span>
                              </div>
                              <p className="mt-0.5 text-[10px] text-green-300/40">
                                {entry.manufacturer}
                              </p>
                              <p className="mt-1 text-[11px] leading-4 text-green-100/55">
                                {entry.description}
                              </p>
                              {entry.bonusType && (
                                <p className="mt-1 text-[10px] font-semibold text-green-300/80">
                                  +{entry.bonusValue} {BONUS_TARGET_LABELS[entry.bonusType]}
                                </p>
                              )}
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-[10px] text-amber-400/60">
                                  ¢{entry.price.toLocaleString()}
                                </span>
                                <SmallButton
                                  label="instalar"
                                  onClick={() => {
                                    onCyberwareInstall(entry.trackingCode);
                                  }}
                                  disabled={!canAfford}
                                />
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                )}
                  </>
                )}
              </div>
            );
          })()}



          {/* Inventario + Creditos */}
          {(() => {
            const inventoryTypes = new Set(["arma", "util", "optico", "protese", "armadura", "neural", "chip"]);
            const availableItems = cromosItems.filter((c) => inventoryTypes.has(c.type));

            return (
              <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                      inventario
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsInventoryCollapsed(!isInventoryCollapsed)}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-green-500/20 bg-black/40 text-[9px] text-green-300/60 transition hover:border-green-400/50 hover:text-green-200"
                      title={isInventoryCollapsed ? "Expandir" : "Minimizar"}
                    >
                      {isInventoryCollapsed ? "▼" : "▲"}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="glow-text text-sm font-semibold text-amber-300">
                      ¢{sheet.credits.toLocaleString()}
                    </span>
                    {isMaster && (
                      <div className="flex items-center gap-1.5 ml-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={creditChange}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^-0-9]/g, "");
                            // Ensure only one minus sign at the start
                            const sanitized = val.startsWith("-") 
                              ? "-" + val.slice(1).replace(/-/g, "")
                              : val.replace(/-/g, "");
                            setCreditChange(sanitized);
                          }}
                          placeholder="0"
                          className="h-6 w-14 rounded border border-green-500/25 bg-black/80 px-2 text-center text-[10px] text-green-100 outline-none focus:border-green-300/50"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const num = parseInt(creditChange) || 0;
                            onCreditsChange(num);
                            setCreditChange("");
                          }}
                          className="rounded-lg border border-amber-400/30 bg-amber-950/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-amber-300 transition hover:bg-amber-900/40 hover:border-amber-400/50"
                        >
                          aplicar
                        </button>
                      </div>
                    )}
                    <div className="flex gap-2">
                      {!showInventoryPicker && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowInventoryPicker(true);
                            setInventorySearch("");
                            setInventoryFilterType("todos");
                          }}
                          className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
                        >
                          comprar
                        </button>
                      )}
                      {isMaster && !showInventoryPicker && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowInventoryPicker(true);
                            setInventorySearch("");
                            setInventoryFilterType("todos");
                          }}
                          className="rounded-full border border-amber-400/25 bg-amber-950/20 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-amber-300 transition hover:border-amber-400/45 hover:bg-amber-900/30"
                        >
                          conceder
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {!isInventoryCollapsed && (
                  <>
                    <div className="mt-3 space-y-2">
                  {sheet.inventory.length === 0 && (
                    <p className="py-2 text-center text-[10px] text-green-500/40">
                      Nenhum item no inventario
                    </p>
                  )}
                  {sheet.inventory.map((item) => {
                    const catalogEntry = cromosItems.find((c) => c.trackingCode === item.trackingCode);
                    return (
                    <div
                      key={item.trackingCode}
                      className="flex flex-col gap-2 rounded-2xl border border-green-500/10 bg-black/60 px-3 py-3"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-green-50 uppercase tracking-[0.1em]">{item.name}</span>
                            {item.quantity > 1 && (
                              <span className="rounded bg-green-900/40 px-1.5 py-0.5 text-[9px] text-green-300/80">x{item.quantity}</span>
                            )}
                            <Pill tone={
                              item.classification === "SECRETO" ? "magenta" :
                              item.classification === "MILITAR" ? "amber" :
                              item.classification === "COMERCIAL" ? "lime" : "cyan"
                            }>
                              {item.classification}
                            </Pill>
                          </div>
                          {item.manufacturer && (
                            <p className="mt-0.5 text-[10px] text-green-300/40">
                              {item.manufacturer}
                            </p>
                          )}
                          <p className="mt-1 text-[10px] leading-3.5 text-green-100/50">{item.description}</p>
                          {catalogEntry?.bonusType && (
                            <p className="mt-1 text-[10px] font-semibold text-green-300/80">
                              +{catalogEntry.bonusValue} {BONUS_TARGET_LABELS[catalogEntry.bonusType]}
                            </p>
                          )}
                        </div>
                        <span className="ml-2 text-[10px] text-amber-400/60 whitespace-nowrap mt-0.5">¢{item.value}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[8px] text-green-500/40">
                          {item.trackingCode}
                        </span>
                        <div className="flex gap-2">
                          <SmallButton
                            label="vender"
                            onClick={() => handleInventoryRemove(item.trackingCode, true)}
                          />
                          <SmallButton
                            label="descartar"
                            variant="danger"
                            onClick={() => handleInventoryRemove(item.trackingCode, false)}
                          />
                        </div>
                      </div>
                    </div>
                  )})}
                </div>

                {/* Inventory Picker */}
                {showInventoryPicker && (
                  <div className="mt-4 rounded-2xl border border-green-300/20 bg-black/70 p-3">
                    <div className="flex flex-col gap-2 mb-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-green-300/60">
                          itens disponiveis
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowInventoryPicker(false)}
                          className="rounded-full border border-green-300/40 bg-green-950/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-100 transition hover:bg-green-900/50 hover:border-green-300/60"
                        >
                          fechar
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="BUSCAR ITEM..."
                        value={inventorySearch}
                        onChange={(e) => setInventorySearch(e.target.value)}
                        className="w-full rounded-lg border border-green-500/20 bg-black/50 px-3 py-2 text-xs text-green-100 placeholder-green-500/40 outline-none transition focus:border-green-300/50"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {["todos", "arma", "util", "optico", "protese", "armadura", "neural", "chip"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setInventoryFilterType(t)}
                            className={`rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] transition ${
                              inventoryFilterType === t
                                ? "border-green-300/40 bg-green-950/40 text-green-100"
                                : "border-green-500/10 bg-black/40 text-green-500/50 hover:border-green-500/30 hover:text-green-400/80"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                      {(() => {
                        const filtered = availableItems.filter((entry) => {
                          const matchesType = inventoryFilterType === "todos" || entry.type === inventoryFilterType;
                          const term = inventorySearch.toLowerCase().trim();
                          const matchesSearch = term === ""
                            || entry.name.toLowerCase().includes(term)
                            || entry.description.toLowerCase().includes(term)
                            || (entry.manufacturer && entry.manufacturer.toLowerCase().includes(term));
                          return matchesType && !!matchesSearch;
                        });

                        if (filtered.length === 0) {
                          return (
                            <p className="py-2 text-center text-[10px] text-green-500/40">
                              Nenhum item encontrado
                            </p>
                          );
                        }

                        return filtered.map((entry) => {
                          const canAfford = sheet.credits >= entry.price;
                          return (
                            <div
                              key={entry.trackingCode}
                              className={`rounded-2xl border px-4 py-3 ${
                                canAfford
                                  ? "border-green-500/15 bg-black/50"
                                  : "border-red-500/10 bg-black/50 opacity-50"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium uppercase tracking-[0.15em] text-green-50">
                                  {entry.name}
                                </span>
                                <span className="flex items-center gap-2">
                                  <Pill tone={
                                    entry.classification === "SECRETO" ? "magenta" :
                                    entry.classification === "MILITAR" ? "amber" :
                                    entry.classification === "COMERCIAL" ? "lime" : "cyan"
                                  }>
                                    {entry.classification}
                                  </Pill>
                                  <span className="rounded-lg border border-green-500/20 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-green-400/60">
                                    {entry.type}
                                  </span>
                                </span>
                              </div>
                              <p className="mt-0.5 text-[10px] text-green-300/40">
                                {entry.manufacturer}
                              </p>
                              <p className="mt-1 text-[11px] leading-4 text-green-100/55">
                                {entry.description}
                              </p>
                              {entry.bonusType && (
                                <p className="mt-1 text-[10px] font-semibold text-green-300/80">
                                  +{entry.bonusValue} {BONUS_TARGET_LABELS[entry.bonusType]}
                                </p>
                              )}
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-[10px] text-amber-400/60">
                                  ¢{entry.price.toLocaleString()}
                                </span>
                                <SmallButton
                                  label={isMaster && showInventoryPicker ? "conceder" : "comprar"}
                                  onClick={() => handleInventoryAdd(entry, isMaster)}
                                  // No local condition to disable if isMaster is granting
                                  disabled={!isMaster && !canAfford}
                                />
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                )}
                  </>
                )}
              </div>
            );
          })()}

          {/* Habilidades */}
          {sheet.abilities.length > 0 && (
            <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                habilidades
              </p>
              <div className="mt-3 space-y-2">
                {sheet.abilities.map((ability) => {
                  const peResource = sheet.resources.find((r) => r.key === "pe");
                  const canUse = ability.type === "passiva" || (peResource && peResource.current >= ability.peCost);
                  return (
                    <div
                      key={ability.id ?? ability.name}
                      className={`rounded-2xl border px-4 py-3 ${
                        canUse
                          ? "border-green-500/15 bg-black/60"
                          : "border-red-500/15 bg-black/60 opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-[0.15em] text-green-50">
                          {ability.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-lg border px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] ${
                            ability.type === "passiva"
                              ? "border-green-400/30 text-green-400/70"
                              : "border-amber-400/30 text-amber-400/70"
                          }`}>
                            {ability.type}
                          </span>
                          {ability.peCost > 0 && (
                            <span className="text-[10px] text-amber-400/70">PE:{ability.peCost}</span>
                          )}
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-4 text-green-100/55">
                        {ability.description}
                      </p>
                      {ability.type === "ativa" && (
                        <div className="mt-2 flex items-center justify-end gap-3">
                          {usedAbilities[ability.name] && (
                            <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-400 glow-text animate-pulse">
                              &gt;&gt; PE DEDUZIDO
                            </span>
                          )}
                          <SmallButton
                            label={usedAbilities[ability.name] ? "✔ usado" : "usar"}
                            onClick={() => handleUseAbility(ability.name, ability.peCost)}
                            disabled={!canUse || usedAbilities[ability.name]}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes — editable */}
          <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
                Notes
              </p>
              <button
                type="button"
                onClick={() => setEditingNotes(!editingNotes)}
                className="rounded-full border border-green-300/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.3em] text-green-300/50 transition hover:border-green-300/40 hover:text-green-200"
              >
                {editingNotes ? "fechar" : "editar"}
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {sheet.notes.map((note, i) => (
                <div
                  key={`${note}-${i}`}
                  className="flex items-start gap-2 rounded-2xl border border-green-500/10 bg-black/60 px-4 py-3"
                >
                  <p className="flex-1 text-sm leading-6 text-green-100/74">
                    {note}
                  </p>
                  {editingNotes && (
                    <button
                      type="button"
                      onClick={() => removeNote(i)}
                      className="shrink-0 rounded-full border border-red-400/20 bg-black/40 px-2 py-0.5 text-[9px] text-red-300/60 transition hover:border-red-400/40 hover:text-red-300"
                    >
                      x
                    </button>
                  )}
                </div>
              ))}
            </div>
            {editingNotes && (
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addNote()}
                  placeholder="nova nota..."
                  className="form-input flex-1"
                />
                <button
                  type="button"
                  onClick={addNote}
                  disabled={!newNote.trim()}
                  className="shrink-0 rounded-full border border-green-300/25 bg-green-950/40 px-4 py-1 text-[10px] uppercase tracking-[0.3em] text-green-100 transition hover:bg-green-900/50 disabled:opacity-30"
                >
                  add
                </button>
              </div>
            )}
          </div>

          {/* Broadcast messages from GM */}
          {hudEvents.length > 0 && (
            <div className="rounded-[26px] border border-green-300/25 bg-black/45 p-4">
              <p className="text-[11px] uppercase tracking-[0.45em] text-green-300/60">
                broadcast messages
              </p>
              <div className="mt-4 max-h-[260px] space-y-3 overflow-y-auto">
                {hudEvents.map((event, i) => (
                  <div
                    key={`${event.time}-${event.title}-${i}`}
                    className={[
                      "rounded-2xl border-l-2 px-4 py-3 transition-all",
                      i === 0
                        ? "message-highlight border border-green-300/30 border-l-green-400 bg-green-950/20 shadow-[0_0_18px_rgba(0,255,0,0.08)]"
                        : "border border-green-500/12 border-l-green-500/40 bg-black/60 hover:border-green-500/25 hover:bg-black/50",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3">
                      <Pill tone={event.tone}>{event.time}</Pill>
                      <span className={[
                        "text-xs font-medium uppercase tracking-[0.18em]",
                        i === 0 ? "glow-text text-green-50" : "text-green-100",
                      ].join(" ")}>
                        {event.title}
                      </span>
                    </div>
                    <p
                      className={[
                        "mt-2 text-sm leading-6",
                        i === 0 ? "glow-text-strong text-green-50" : "text-green-100/70",
                      ].join(" ")}
                    >
                      {event.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-[26px] border border-green-500/15 bg-black/45 p-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
              Action
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={onBack}
                className="rounded-full border border-green-300/20 bg-black/60 px-4 py-3 text-sm font-medium uppercase tracking-[0.2em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/55"
              >
                back
              </button>
              {canOpenHud ? (
                <button
                  type="button"
                  onClick={onOpenHud}
                  className="terminal-button rounded-full px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition"
                >
                  open hud
                </button>
              ) : (
                <div className="rounded-full border border-green-300/12 bg-black/45 px-4 py-3 text-center text-sm font-medium uppercase tracking-[0.2em] text-green-300/50">
                  player only
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function SmallButton({
  label,
  onClick,
  variant = "default",
  disabled = false,
}: Readonly<{
  label: string;
  onClick: () => void;
  variant?: "default" | "danger" | "bonus";
  disabled?: boolean;
}>) {
  const base =
    "rounded-xl border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] transition disabled:opacity-30 disabled:cursor-not-allowed";
  
  let styles = "border-green-300/25 bg-black/60 text-green-200/80 hover:border-green-300/50 hover:bg-green-950/40";
  if (variant === "danger") {
    styles = "border-red-400/25 bg-black/60 text-red-300/80 hover:border-red-400/50 hover:bg-red-950/30";
  } else if (variant === "bonus") {
    styles = "border-amber-400/25 bg-black/60 text-amber-300/80 hover:border-amber-400/50 hover:bg-amber-950/30";
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {label}
    </button>
  );
}
