"use client";

import { useState } from "react";

import {
  type BonusTargetKey,
  type CromosClassification,
  type CromosEntry,
  type CromosType,
} from "@/lib/mock-data";

import { Panel, Pill } from "@/components/cyber-ui";

const BONUS_TARGETS: { label: string; value: BonusTargetKey }[] = [
  { label: "Vitalidade", value: "vit" },
  { label: "Agilidade", value: "agi" },
  { label: "Inteligencia", value: "int" },
  { label: "Forca", value: "for" },
  { label: "Vida Maxima", value: "vida" },
  { label: "Sanidade Maxima", value: "sanidade" },
  { label: "Energia Maxima (PE)", value: "pe" },
  { label: "Cyberdefesa Maxima (PC)", value: "pc" },
  { label: "Defesa Maxima (PD)", value: "pd" },
  { label: "Combate", value: "Combate" },
  { label: "Defesa/Esquiva", value: "Defesa/Esquiva" },
  { label: "Pilotagem", value: "Pilotagem" },
  { label: "Hacking", value: "Hacking" },
  { label: "Atletismo", value: "Atletismo" },
  { label: "Sobrevivencia", value: "Sobrevivencia" },
  { label: "Carisma", value: "Carisma" },
  { label: "Cyberseguranca", value: "Cyberseguranca" },
  { label: "Intimidacao", value: "Intimidacao" },
  { label: "Investigacao", value: "Investigacao" },
  { label: "Percepcao", value: "Percepcao" },
  { label: "Furtividade", value: "Furtividade" },
  { label: "Dronagem", value: "Dronagem" },
  { label: "Enganacao", value: "Enganacao" },
  { label: "Mira", value: "Mira" },
  { label: "Enfermagem", value: "Enfermagem" },
  { label: "Medicina", value: "Medicina" },
  { label: "Politica Corporativa", value: "Politica Corporativa" },
  { label: "Streetwise", value: "Streetwise" },
  { label: "Militar", value: "Militar" },
  { label: "Engenharia", value: "Engenharia" },
  { label: "Tecnologia", value: "Tecnologia" },
  { label: "Historia", value: "Historia" },
  { label: "Cultura", value: "Cultura" },
];

const TYPE_LABELS: Record<CromosType, string> = {
  optico: "Optico",
  protese: "Protese",
  armadura: "Armadura",
  neural: "Neural",
  chip: "Chip",
  arma: "Arma",
  util: "Utilidade",
};

const CLASS_TONE: Record<CromosClassification, "cyan" | "lime" | "magenta" | "amber"> = {
  PADRAO: "cyan",
  COMERCIAL: "lime",
  MILITAR: "amber",
  SECRETO: "magenta",
};

const ALL_TYPES: CromosType[] = ["optico", "protese", "armadura", "neural", "chip", "arma", "util"];
const ALL_CLASSES: CromosClassification[] = ["PADRAO", "COMERCIAL", "MILITAR", "SECRETO"];

function emptyEntry(): CromosEntry {
  return {
    trackingCode: "",
    type: "util",
    name: "",
    manufacturer: "",
    cnCost: 0,
    description: "",
    bonusType: null,
    bonusValue: 0,
    classification: "COMERCIAL",
    price: 0,
    serial: `NL-2084-${Math.random().toString(16).slice(2, 6).toUpperCase()}`,
  };
}

type Props = {
  items: CromosEntry[];
  onBack: () => void;
  readOnly?: boolean;
  onCreate?: (item: CromosEntry) => void;
  onUpdate?: (trackingCode: string, item: CromosEntry) => void;
  onDelete?: (trackingCode: string) => void;
};

export function CromosView({ items, onBack, readOnly = false, onCreate, onUpdate, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<CromosType | "all">("all");
  const [classFilter, setClassFilter] = useState<CromosClassification | "all">("all");
  const [editing, setEditing] = useState<CromosEntry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = items.filter((item) => {
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    if (classFilter !== "all" && item.classification !== classFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.trackingCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const countByType = (t: CromosType) => items.filter((i) => i.type === t).length;
  const countByClass = (c: CromosClassification) => items.filter((i) => i.classification === c).length;

  const handleStartCreate = () => {
    if (readOnly) return;
    setEditing(emptyEntry());
    setIsNew(true);
  };

  const handleStartEdit = (item: CromosEntry) => {
    if (readOnly) return;
    setEditing({ ...item });
    setIsNew(false);
  };

  const handleSave = () => {
    if (!editing || !editing.name.trim() || !editing.trackingCode.trim()) return;
    if (isNew) {
      onCreate?.(editing);
    } else {
      onUpdate?.(editing.trackingCode, editing);
    }
    setEditing(null);
    setIsNew(false);
  };

  const handleCancel = () => {
    setEditing(null);
    setIsNew(false);
  };

  const handleDelete = (code: string) => {
    if (readOnly) return;
    if (deleteConfirm === code) {
      onDelete?.(code);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(code);
    }
  };

  return (
    <Panel kicker="DATABASE" title="CROMOS" hint="Catalogo de implantes, armas e utilidades">
      {/* Editor modal (master only) */}
      {!readOnly && editing && (
        <CromosForm
          entry={editing}
          isNew={isNew}
          onChange={setEditing}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      {/* Search + filters */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, fabricante, codigo..."
            className="flex-1 rounded-2xl border border-green-300/20 bg-black/80 px-4 py-2.5 text-sm text-green-100 placeholder:text-green-500/40 outline-none focus:border-green-300/60 transition"
          />
          {!readOnly && (
            <button
              type="button"
              onClick={handleStartCreate}
              className="terminal-button rounded-2xl px-5 py-2.5 text-[10px] uppercase tracking-[0.35em] font-semibold transition"
            >
              + novo
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="rounded-2xl border border-green-300/20 bg-black/60 px-5 py-2.5 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
          >
            voltar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={typeFilter === "all"}
            label={`TODOS (${items.length})`}
            onClick={() => setTypeFilter("all")}
          />
          {ALL_TYPES.map((t) => (
            <FilterChip
              key={t}
              active={typeFilter === t}
              label={`${TYPE_LABELS[t]} (${countByType(t)})`}
              onClick={() => setTypeFilter(t)}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={classFilter === "all"}
            label="TODAS CLASSES"
            onClick={() => setClassFilter("all")}
          />
          {ALL_CLASSES.map((c) => (
            <FilterChip
              key={c}
              active={classFilter === c}
              label={`${c} (${countByClass(c)})`}
              onClick={() => setClassFilter(c)}
              tone={CLASS_TONE[c]}
            />
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[10px] uppercase tracking-[0.3em] text-green-400/50">
          {filtered.length} registro{filtered.length !== 1 ? "s" : ""} encontrado{filtered.length !== 1 ? "s" : ""}
        </p>
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-[10px] uppercase tracking-[0.2em] text-green-300/60 hover:text-green-100 transition"
          >
            limpar busca
          </button>
        )}
      </div>

      {/* Item grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <CromosCard
            key={item.trackingCode}
            item={item}
            readOnly={readOnly}
            onEdit={() => handleStartEdit(item)}
            onDelete={() => handleDelete(item.trackingCode)}
            isDeleteConfirm={deleteConfirm === item.trackingCode}
            onCancelDelete={() => setDeleteConfirm(null)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 text-center">
          <p className="text-sm text-green-400/50">Nenhum registro encontrado.</p>
          <p className="mt-1 text-[10px] text-green-500/40">
            {readOnly ? "Ajuste os filtros para encontrar itens." : "Ajuste os filtros ou crie um novo item."}
          </p>
        </div>
      )}
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// CRUD Form
// ---------------------------------------------------------------------------

function CromosForm({
  entry,
  isNew,
  onChange,
  onSave,
  onCancel,
}: {
  entry: CromosEntry;
  isNew: boolean;
  onChange: (e: CromosEntry) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const set = <K extends keyof CromosEntry>(key: K, value: CromosEntry[K]) =>
    onChange({ ...entry, [key]: value });

  const isValid = entry.name.trim() !== "" && entry.trackingCode.trim() !== "";

  return (
    <div className="mb-6 rounded-[26px] border border-green-300/30 bg-black/70 p-5 shadow-[0_0_24px_rgba(0,255,0,0.08)]">
      <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
        {isNew ? "novo registro" : "editar registro"}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Name */}
        <FormField label="Nome" required>
          <input
            type="text"
            value={entry.name}
            onChange={(e) => set("name", e.target.value)}
            className="form-input"
            placeholder="Sandevisk v0.92"
          />
        </FormField>

        {/* Tracking Code */}
        <FormField label="Codigo" required>
          <input
            type="text"
            value={entry.trackingCode}
            onChange={(e) => set("trackingCode", e.target.value)}
            className="form-input"
            placeholder="neural.s1"
            disabled={!isNew}
          />
        </FormField>

        {/* Type */}
        <FormField label="Tipo">
          <select
            value={entry.type}
            onChange={(e) => set("type", e.target.value as CromosType)}
            className="form-input"
          >
            {ALL_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </FormField>

        {/* Manufacturer */}
        <FormField label="Fabricante">
          <input
            type="text"
            value={entry.manufacturer}
            onChange={(e) => set("manufacturer", e.target.value)}
            className="form-input"
            placeholder="Nacional.Militec"
          />
        </FormField>

        {/* Classification */}
        <FormField label="Classificacao">
          <select
            value={entry.classification}
            onChange={(e) => set("classification", e.target.value as CromosClassification)}
            className="form-input"
          >
            {ALL_CLASSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </FormField>

        {/* CN Cost */}
        <FormField label="Custo CN">
          <input
            type="number"
            min={0}
            value={entry.cnCost}
            onChange={(e) => set("cnCost", parseInt(e.target.value) || 0)}
            className="form-input"
          />
        </FormField>

        {/* Price */}
        <FormField label="Preco (creditos)">
          <input
            type="number"
            min={0}
            value={entry.price}
            onChange={(e) => set("price", parseInt(e.target.value) || 0)}
            className="form-input"
          />
        </FormField>

        {/* Bonus */}
        <FormField label="Bonus">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={entry.bonusType ?? ""}
              onChange={(e) => set("bonusType", (e.target.value || null) as BonusTargetKey | null)}
              className="form-input w-full truncate"
            >
              <option value="">Nenhum</option>
              {BONUS_TARGETS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <input
              type="number"
              value={entry.bonusValue}
              onChange={(e) => set("bonusValue", parseInt(e.target.value) || 0)}
              className="form-input w-full text-center"
              placeholder="+2"
              disabled={!entry.bonusType}
            />
          </div>
        </FormField>

        {/* Serial */}
        <FormField label="Serial">
          <input
            type="text"
            value={entry.serial}
            onChange={(e) => set("serial", e.target.value)}
            className="form-input"
            placeholder="NL-2084-3D01"
          />
        </FormField>
      </div>

      {/* Description - full width */}
      <div className="mt-3">
        <FormField label="Descricao">
          <textarea
            value={entry.description}
            onChange={(e) => set("description", e.target.value)}
            className="form-input min-h-[60px] resize-y"
            placeholder="Descricao do item..."
          />
        </FormField>
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={!isValid}
          className="terminal-button rounded-2xl px-6 py-2.5 text-[10px] uppercase tracking-[0.35em] font-semibold transition disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {isNew ? "criar" : "salvar"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-2xl border border-green-300/20 bg-black/60 px-6 py-2.5 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45"
        >
          cancelar
        </button>
      </div>
    </div>
  );
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[9px] uppercase tracking-[0.2em] text-green-400/50">
        {label}{required && <span className="text-amber-400/70"> *</span>}
      </span>
      {children}
    </label>
  );
}

// ---------------------------------------------------------------------------
// Card with edit/delete
// ---------------------------------------------------------------------------

function CromosCard({
  item,
  readOnly = false,
  onEdit,
  onDelete,
  isDeleteConfirm,
  onCancelDelete,
}: {
  item: CromosEntry;
  readOnly?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  isDeleteConfirm: boolean;
  onCancelDelete: () => void;
}) {
  const classTone = CLASS_TONE[item.classification];
  const isImplant = item.cnCost > 0;

  return (
    <div className="group rounded-[22px] border border-green-500/15 bg-black/55 p-4 transition hover:border-green-300/30">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="glow-text truncate text-sm font-medium uppercase tracking-[0.12em] text-green-50">
            {item.name}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-green-300/50">
            {item.manufacturer}
          </p>
        </div>
        <Pill tone={classTone}>{item.classification}</Pill>
      </div>

      {/* Type + CN */}
      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-lg border border-green-500/20 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-green-400/60">
          {TYPE_LABELS[item.type]}
        </span>
        {isImplant && (
          <span className="rounded-lg border border-amber-400/30 bg-amber-950/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-amber-300/80">
            CN:{item.cnCost}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="mt-3 text-[11px] leading-4 text-green-100/55">
        {item.description}
      </p>

      {/* Bonus */}
      {item.bonusType && (
        <p className="mt-2 text-[10px] font-semibold text-green-300/80">
          {item.bonusValue > 0 ? "+" : ""}{item.bonusValue} {item.bonusType}
        </p>
      )}

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-green-500/10 pt-2">
        <span className="glow-text text-sm font-semibold text-amber-300/80">
          ¢{item.price.toLocaleString()}
        </span>
        <span className="font-mono text-[8px] text-green-500/40">
          {item.trackingCode}
        </span>
      </div>
      <p className="mt-1 font-mono text-[7px] text-green-500/30">
        {item.serial}
      </p>

      {/* CRUD actions (master only) */}
      {!readOnly && (
        isDeleteConfirm ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/20 px-3 py-2">
            <span className="flex-1 text-[9px] uppercase tracking-[0.15em] text-red-300/80">confirmar exclusao?</span>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg border border-red-400/40 bg-red-950/40 px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-red-200 transition hover:bg-red-900/50"
            >
              sim
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              className="rounded-lg border border-green-300/20 bg-black/60 px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-green-200 transition hover:border-green-300/40"
            >
              nao
            </button>
          </div>
        ) : (
          <div className="mt-3 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-xl border border-green-300/20 bg-black/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] text-green-200 transition hover:border-green-300/45 hover:bg-green-950/40"
            >
              editar
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-xl border border-red-400/20 bg-black/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] text-red-300/70 transition hover:border-red-400/45 hover:bg-red-950/30"
            >
              excluir
            </button>
          </div>
        )
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Filter chip
// ---------------------------------------------------------------------------

function FilterChip({
  active,
  label,
  onClick,
  tone,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  tone?: "cyan" | "lime" | "magenta" | "amber";
}) {
  const baseClass = "rounded-full px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] transition cursor-pointer border";

  if (active) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} border-green-300/40 bg-gradient-to-b from-green-950/95 to-green-900/80 text-green-100 shadow-[0_0_12px_rgba(0,255,0,0.15)]`}
      >
        {label}
      </button>
    );
  }

  const toneStyles = tone
    ? {
        cyan: "border-cyan-500/20 text-cyan-300/60 hover:border-cyan-300/45",
        lime: "border-green-500/20 text-green-300/60 hover:border-green-300/45",
        amber: "border-amber-500/20 text-amber-300/60 hover:border-amber-300/45",
        magenta: "border-pink-500/20 text-pink-300/60 hover:border-pink-300/45",
      }[tone]
    : "border-green-500/15 text-green-300/50 hover:border-green-300/35";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClass} bg-black/55 ${toneStyles} hover:bg-green-950/30`}
    >
      {label}
    </button>
  );
}
