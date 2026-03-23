"use client";

import { useState } from "react";

import type { Ability, PlayerSheet } from "@/lib/mock-data";
import { Panel } from "@/components/cyber-ui";

function emptyAbility(): Ability {
  return {
    id: `ab-${Date.now().toString(36)}`,
    name: "",
    type: "ativa",
    peCost: 0,
    description: "",
  };
}

type Props = {
  items: Ability[];
  sheets: PlayerSheet[];
  onBack: () => void;
  onCreate: (item: Ability) => void;
  onUpdate: (id: string, item: Ability) => void;
  onDelete: (id: string) => void;
  onAssign: (handle: string, abilityId: string) => void;
  onRemove: (handle: string, abilityId: string) => void;
};

export function AbilitiesView({ items, sheets, onBack, onCreate, onUpdate, onDelete, onAssign, onRemove }: Props) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Ability | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = items.filter((item) => {
    if (search) {
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStartCreate = () => {
    setEditing(emptyAbility());
    setIsNew(true);
  };

  const handleStartEdit = (item: Ability) => {
    setEditing({ ...item });
    setIsNew(false);
  };

  const handleSave = () => {
    if (!editing || !editing.name.trim()) return;
    if (isNew) {
      onCreate(editing);
    } else {
      onUpdate(editing.id, editing);
    }
    setEditing(null);
    setIsNew(false);
  };

  const handleCancel = () => {
    setEditing(null);
    setIsNew(false);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
    }
  };

  return (
    <Panel kicker="DATABASE" title="HABILIDADES" hint="Gerenciamento de habilidades para jogadores">
      {/* Editor modal */}
      {editing && (
        <AbilityForm
          entry={editing}
          isNew={isNew}
          onChange={setEditing}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      {/* Search + actions */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, descricao..."
            className="flex-1 rounded-2xl border border-green-300/20 bg-black/80 px-4 py-2.5 text-sm text-green-100 placeholder:text-green-500/40 outline-none focus:border-green-300/60 transition"
          />
          <button
            type="button"
            onClick={handleStartCreate}
            className="terminal-button rounded-2xl px-5 py-2.5 text-[10px] uppercase tracking-[0.35em] font-semibold transition"
          >
            + novo
          </button>
          <button
            type="button"
            onClick={onBack}
            className="rounded-2xl border border-green-300/20 bg-black/60 px-5 py-2.5 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
          >
            voltar
          </button>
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
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <AbilityCard
            key={item.id}
            item={item}
            sheets={sheets}
            onEdit={() => handleStartEdit(item)}
            onDelete={() => handleDelete(item.id)}
            isDeleteConfirm={deleteConfirm === item.id}
            onCancelDelete={() => setDeleteConfirm(null)}
            onAssign={(handle) => onAssign(handle, item.id)}
            onRemove={(handle) => onRemove(handle, item.id)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 text-center">
          <p className="text-sm text-green-400/50">Nenhum registro encontrado.</p>
        </div>
      )}
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// CRUD Form
// ---------------------------------------------------------------------------

function AbilityForm({
  entry,
  isNew,
  onChange,
  onSave,
  onCancel,
}: {
  entry: Ability;
  isNew: boolean;
  onChange: (e: Ability) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const set = <K extends keyof Ability>(key: K, value: Ability[K]) =>
    onChange({ ...entry, [key]: value });

  const isValid = entry.name.trim() !== "";

  return (
    <div className="mb-6 rounded-[26px] border border-green-300/30 bg-black/70 p-5 shadow-[0_0_24px_rgba(0,255,0,0.08)]">
      <p className="text-[11px] uppercase tracking-[0.35em] text-green-300/60">
        {isNew ? "nova habilidade" : "editar habilidade"}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Name */}
        <FormField label="Nome" required>
          <input
            type="text"
            value={entry.name}
            onChange={(e) => set("name", e.target.value)}
            className="form-input"
            placeholder="Nome da Habilidade..."
          />
        </FormField>

        {/* Type */}
        <FormField label="Tipo">
          <select
            value={entry.type}
            onChange={(e) => set("type", e.target.value as "ativa" | "passiva")}
            className="form-input"
          >
            <option value="ativa">Ativa</option>
            <option value="passiva">Passiva</option>
          </select>
        </FormField>

        {/* PE Cost */}
        <FormField label="Custo PE">
          <input
            type="number"
            min={0}
            value={entry.peCost}
            onChange={(e) => set("peCost", parseInt(e.target.value) || 0)}
            className="form-input"
            disabled={entry.type === "passiva"}
          />
        </FormField>
      </div>

      {/* Description */}
      <div className="mt-3">
        <FormField label="Descricao">
          <textarea
            value={entry.description}
            onChange={(e) => set("description", e.target.value)}
            className="form-input min-h-[60px] resize-y"
            placeholder="Descricao da habilidade..."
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
// Card with edit/delete + assignment
// ---------------------------------------------------------------------------

function AbilityCard({
  item,
  sheets,
  onEdit,
  onDelete,
  isDeleteConfirm,
  onCancelDelete,
  onAssign,
  onRemove,
}: {
  item: Ability;
  sheets: PlayerSheet[];
  onEdit: () => void;
  onDelete: () => void;
  isDeleteConfirm: boolean;
  onCancelDelete: () => void;
  onAssign: (handle: string) => void;
  onRemove: (handle: string) => void;
}) {
  const isPassiva = item.type === "passiva";
  
  // Find which sheets have this ability assigned
  const assignedSheets = sheets.filter(s => s.abilities.some(a => a.id === item.id));
  const unassignedSheets = sheets.filter(s => !s.abilities.some(a => a.id === item.id));

  return (
    <div className="group rounded-[22px] border border-green-500/15 bg-black/55 p-4 transition hover:border-green-300/30">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="glow-text truncate text-sm font-medium uppercase tracking-[0.12em] text-green-50">
            {item.name}
          </p>
        </div>
      </div>

      {/* Type + PE */}
      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-lg border border-green-500/20 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-green-400/60">
          {item.type}
        </span>
        {!isPassiva && (
          <span className="rounded-lg border border-amber-400/30 bg-amber-950/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-amber-300/80">
            CUSTO PE: {item.peCost}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="mt-3 text-[11px] leading-4 text-green-100/55">
        {item.description}
      </p>

      {/* Assignments Section */}
      <div className="mt-4 rounded-xl border border-green-500/10 bg-black/40 p-3">
        <p className="text-[9px] uppercase tracking-[0.2em] text-green-400/50 mb-2">Jogadores Vinculados</p>
        
        {assignedSheets.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-3">
            {assignedSheets.map(s => (
              <div key={s.handle} className="flex items-center gap-1 rounded bg-green-950/40 px-2 py-1 text-[10px] text-green-200">
                <span>{s.character}</span>
                <button 
                  onClick={() => onRemove(s.handle)}
                  className="ml-1 text-red-400/60 hover:text-red-400 transition"
                  title="Remover"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-green-500/40 italic mb-3">Nenhum jogador possui esta habilidade.</p>
        )}

        {unassignedSheets.length > 0 && (
          <div className="flex gap-2 items-center border-t border-green-500/10 pt-2">
            <select 
              id={`assign-${item.id}`}
              className="form-input flex-1 !p-1 !text-[10px]"
              defaultValue=""
            >
              <option value="" disabled>Selecione para vincular...</option>
              {unassignedSheets.map(s => (
                <option key={s.handle} value={s.handle}>{s.character} ({s.handle})</option>
              ))}
            </select>
            <button
              onClick={() => {
                const select = document.getElementById(`assign-${item.id}`) as HTMLSelectElement;
                if (select && select.value) {
                  onAssign(select.value);
                  select.value = ""; // Reset
                }
              }}
              className="rounded border border-green-500/30 bg-green-950/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] text-green-300 hover:bg-green-900/50 transition"
            >
              Vincular
            </button>
          </div>
        )}
      </div>

      {/* CRUD actions */}
      {isDeleteConfirm ? (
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
      )}
    </div>
  );
}
