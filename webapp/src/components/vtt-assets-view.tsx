"use client";

import { useState, useRef } from "react";
import {
  type VttState,
  type VttAsset,
  type VttAssetPermission,
  type PlayerSheet,
} from "@/lib/mock-data";

const PERMISSION_LABELS: Record<VttAssetPermission, string> = {
  "gm-only": "Só GM",
  "players-can-see": "Players Veem",
  "public": "Público",
};

const PERMISSION_COLORS: Record<VttAssetPermission, string> = {
  "gm-only": "text-red-400 border-red-500/40 bg-red-950/30",
  "players-can-see": "text-amber-400 border-amber-500/40 bg-amber-950/30",
  "public": "text-green-400 border-green-500/40 bg-green-950/30",
};

// ─── Token Edit Modal ────────────────────────────────────────────────────────

function TokenEditModal({
  asset,
  sheets,
  onSave,
  onClose,
}: {
  asset: VttAsset;
  sheets: PlayerSheet[];
  onSave: (updated: VttAsset) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(asset.name);
  const [characterId, setCharacterId] = useState(asset.characterId || "");
  const [ownerHandle, setOwnerHandle] = useState(asset.ownerHandle || "");
  const [color, setColor] = useState(asset.color || "#3b82f6");
  const [permission, setPermission] = useState<VttAssetPermission>(asset.permission || "gm-only");
  const [showBorder, setShowBorder] = useState(asset.showBorder ?? false);
  const [size, setSize] = useState(asset.size ?? 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-black border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_40px_rgba(6,182,212,0.2)]">
        <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-5">
          Editar Token
        </h3>

        <div className="space-y-4">
          {/* Preview */}
          <div className="flex justify-center">
            <div
              className="w-16 h-16 rounded-full overflow-hidden border-4 bg-black/60"
              style={{ borderColor: color }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset.imageSrc} alt={name} className="w-full h-full object-cover" />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Nome do Token</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-[10px] text-cyan-500 uppercase tracking-widest">
              Personagem Vinculado
            </label>
            <select
              value={characterId}
              onChange={(e) => {
                setCharacterId(e.target.value);
                if (e.target.value) setOwnerHandle(e.target.value);
              }}
              className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="">— Nenhum (NPC/Inimigo) —</option>
              {sheets.map((s) => (
                <option key={s.handle} value={s.handle}>
                  {s.character} ({s.handle})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-cyan-500 uppercase tracking-widest">
              Handle do Dono
            </label>
            <input
              type="text"
              placeholder="ex: pacheco (vazio = GM)"
              value={ownerHandle}
              onChange={(e) => setOwnerHandle(e.target.value)}
              className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 placeholder-cyan-500/30 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex gap-4 items-end">
            <div>
              <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Cor da Borda</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="block w-10 h-9 p-0 border-0 bg-transparent cursor-pointer rounded"
                />
                <div className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    id="editShowBorder"
                    checked={showBorder}
                    onChange={(e) => setShowBorder(e.target.checked)}
                    className="accent-cyan-500"
                  />
                  <label htmlFor="editShowBorder" className="text-[9px] text-cyan-100/60 uppercase cursor-pointer">Círculo</label>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Tamanho ({size}px)</label>
              <input
                type="range"
                min="40"
                max="300"
                step="5"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-500"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() =>
              onSave({ ...asset, name, characterId, ownerHandle, color, permission, showBorder, size })
            }
            className="flex-1 py-2 bg-cyan-700/60 hover:bg-cyan-600/80 border border-cyan-500/50 text-cyan-100 font-bold uppercase tracking-widest rounded text-xs transition"
          >
            Salvar
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-black/50 hover:bg-white/5 border border-white/10 text-white/60 rounded text-xs transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Map Edit Modal ──────────────────────────────────────────────────────────

function MapEditModal({
  asset,
  onSave,
  onClose,
}: {
  asset: VttAsset;
  onSave: (updated: VttAsset) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(asset.name);
  const [hidden, setHidden] = useState(asset.hidden || false);
  const [isVideo, setIsVideo] = useState(asset.isVideo || false);
  const [permission, setPermission] = useState<VttAssetPermission>(asset.permission || "gm-only");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-black border border-amber-500/40 rounded-2xl p-6 shadow-[0_0_40px_rgba(251,191,36,0.15)]">
        <h3 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-5">
          Editar Mapa
        </h3>

        <div className="space-y-4">
          {/* Preview */}
          <div className="aspect-video rounded-lg overflow-hidden border border-amber-500/20 bg-black/60 flex items-center justify-center">
            {isVideo ? (
              <span className="text-4xl">🎬</span>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={asset.imageSrc} alt={name} className="w-full h-full object-cover opacity-70" />
            )}
          </div>

          <div>
            <label className="text-[10px] text-amber-500 uppercase tracking-widest">Nome do Cenário</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full bg-black/50 border border-amber-500/30 rounded px-3 py-2 text-sm text-amber-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-[10px] text-amber-500 uppercase tracking-widest">Permissão</label>
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value as VttAssetPermission)}
              className="mt-1 w-full bg-black/50 border border-amber-500/30 rounded px-3 py-2 text-sm text-amber-100 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="gm-only">Só GM</option>
              <option value="players-can-see">Players Veem</option>
              <option value="public">Público</option>
            </select>
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none group">
            <div
              onClick={() => setHidden(!hidden)}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                hidden ? "bg-red-600" : "bg-green-900/60 border border-green-500/30"
              }`}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  hidden ? "left-5" : "left-0.5"
                }`}
              />
            </div>
            <span className="text-sm text-amber-200/80">
              {hidden ? "🔒 Oculto para players" : "👁 Visível para players"}
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer select-none group">
            <div
              onClick={() => setIsVideo(!isVideo)}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                isVideo ? "bg-cyan-600" : "bg-black border border-white/10"
              }`}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  isVideo ? "left-5" : "left-0.5"
                }`}
              />
            </div>
            <span className="text-sm text-cyan-200/80">
              {isVideo ? "🎬 Identificado como Vídeo" : "🖼 Identificado como Imagem"}
            </span>
          </label>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => onSave({ ...asset, name, hidden, permission, isVideo })}
            className="flex-1 py-2 bg-amber-700/60 hover:bg-amber-600/80 border border-amber-500/50 text-amber-100 font-bold uppercase tracking-widest rounded text-xs transition"
          >
            Salvar
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-black/50 hover:bg-white/5 border border-white/10 text-white/60 rounded text-xs transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function VttAssetsView({
  vttState,
  onVttUpdate,
  sheets,
}: {
  vttState: VttState;
  onVttUpdate: React.Dispatch<React.SetStateAction<VttState>>;
  sheets: PlayerSheet[];
}) {
  type Tab = "tokens" | "maps";
  const [activeTab, setActiveTab] = useState<Tab>("tokens");

  // ── Token form state ──
  const [tName, setTName] = useState("");
  const [tCharacterId, setTCharacterId] = useState("");
  const [tOwner, setTOwner] = useState("");
  const [tColor, setTColor] = useState("#3b82f6");
  const [tPermission, setTPermission] = useState<VttAssetPermission>("gm-only");
  const tokenFileRef = useRef<HTMLInputElement>(null);

  // ── Map form state ──
  const [tShowBorder, setTShowBorder] = useState(false);
  const [tSize, setTSize] = useState(100);

  const [mName, setMName] = useState("");
  const [mHidden, setMHidden] = useState(false);
  const [mPermission, setMPermission] = useState<VttAssetPermission>("gm-only");
  const mapFileRef = useRef<HTMLInputElement>(null);

  // ── Edit modals ──
  const [editingAsset, setEditingAsset] = useState<VttAsset | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const assets = vttState.assets || [];
  const tokenAssets = assets.filter((a) => a.type === "token");
  const mapAssets = assets.filter((a) => a.type === "map");

  // ── Handlers ──
  const handleSaveEdit = (updated: VttAsset) => {
    onVttUpdate((prev) => ({
      ...prev,
      assets: (prev.assets || []).map((a) => (a.id === updated.id ? updated : a)),
    }));
    setEditingAsset(null);
  };

  const handleDelete = (id: string) => {
    onVttUpdate((prev) => ({
      ...prev,
      assets: (prev.assets || []).filter((a) => a.id !== id),
    }));
    setDeleteConfirmId(null);
  };

  const handleTokenUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert("Arquivo muito grande! Máximo permitido 3MB.");
      if (tokenFileRef.current) tokenFileRef.current.value = "";
      return;
    }
    if (!tName.trim()) {
      alert("Preencha o Nome do Token antes de carregar a imagem!");
      if (tokenFileRef.current) tokenFileRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;

      const assetId = Math.random().toString(36).substring(2, 9);
      
      try {
        // 1. Upload immediately to prevent Base64 from lingering in state
        await fetch('/api/assets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [assetId]: dataUrl })
        });

        // 2. We assume /uploads/[id].[ext] because that's how the API works
        // But the API actually updates an internal index. The heartbeat sync 
        // in use-portal-sync.ts is what usually replaces them.
        // However, to be extra safe and immediate, we'll use the Base64 ONLY for the initial state
        // but we'll mark it for immediate replacement if the API returned a URL.
        // Actually, the API doesn't return the URL in the POST response currently.
        // Let's check api/assets/route.ts again. It returns { success: true }.
        
        // Better: Fetch the assets index to get the new URL
        const res = await fetch('/api/assets');
        const index = await res.json();
        const serverUrl = index[assetId] || dataUrl;

        const newAsset: VttAsset = {
          id: assetId,
          type: "token",
          name: tName.trim(),
          imageSrc: serverUrl,
          characterId: tCharacterId || undefined,
          ownerHandle: tOwner.trim() || undefined,
          permission: tPermission,
          showBorder: tShowBorder,
          size: tSize,
        };

        onVttUpdate((prev) => ({ ...prev, assets: [...(prev.assets || []), newAsset] }));
        setTName(""); setTCharacterId(""); setTOwner(""); setTColor("#3b82f6"); setTPermission("gm-only");
        setTShowBorder(false); setTSize(100);
      } catch (err) {
        console.error("Token upload failed:", err);
        alert("Falha no upload do token.");
      }
    };
    reader.readAsDataURL(file);
    if (tokenFileRef.current) tokenFileRef.current.value = "";
  };

  const handleMapUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { // Increased to 10MB as we are now handling it better
      alert("Arquivo muito grande! Máximo permitido 10MB.");
      if (mapFileRef.current) mapFileRef.current.value = "";
      return;
    }
    if (!mName.trim()) {
      alert("Preencha o Nome do Cenário antes de carregar a imagem!");
      if (mapFileRef.current) mapFileRef.current.value = "";
      return;
    }
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;

      const assetId = Math.random().toString(36).substring(2, 9);

      try {
        await fetch('/api/assets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [assetId]: dataUrl })
        });

        const res = await fetch('/api/assets');
        const index = await res.json();
        const serverUrl = index[assetId] || dataUrl;

        const newAsset: VttAsset = {
          id: assetId,
          type: "map",
          name: mName.trim(),
          imageSrc: serverUrl,
          hidden: mHidden,
          permission: mPermission,
          isVideo: file.type.startsWith("video/"),
        };
        onVttUpdate((prev) => ({ ...prev, assets: [...(prev.assets || []), newAsset] }));
        setMName(""); setMHidden(false); setMPermission("gm-only");
      } catch (err) {
        console.error("Map upload failed:", err);
        alert("Falha no upload do mapa.");
      }
    };
    reader.readAsDataURL(file);
    if (mapFileRef.current) mapFileRef.current.value = "";
  };

  return (
    <>
      {/* Edit Modals */}
      {editingAsset?.type === "token" && (
        <TokenEditModal
          asset={editingAsset}
          sheets={sheets}
          onSave={handleSaveEdit}
          onClose={() => setEditingAsset(null)}
        />
      )}
      {editingAsset?.type === "map" && (
        <MapEditModal
          asset={editingAsset}
          onSave={handleSaveEdit}
          onClose={() => setEditingAsset(null)}
        />
      )}

      <div className="flex flex-col h-full bg-black/80 rounded-2xl border border-green-500/20 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-green-950/40 border-b border-green-500/20 shrink-0">
          <h2 className="text-xl font-bold text-green-400 tracking-widest uppercase">
            Acervo de Mídias VTT
          </h2>
          <p className="text-xs text-green-300/60 mt-1">
            Gerencie tokens de personagens e cenários da campanha.
          </p>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            {(["tokens", "maps"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold transition border ${
                  activeTab === tab
                    ? tab === "tokens"
                      ? "bg-cyan-700/60 border-cyan-400/60 text-cyan-100"
                      : "bg-amber-700/60 border-amber-400/60 text-amber-100"
                    : "bg-black/40 border-white/10 text-white/40 hover:border-white/20"
                }`}
              >
                {tab === "tokens" ? `🎭 Tokens (${tokenAssets.length})` : `🗺 Mapas (${mapAssets.length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* ══ TOKENS TAB ════════════════════════════════════════════════════ */}
          {activeTab === "tokens" && (
            <div className="p-4 lg:p-6 space-y-6">
              {/* Token Creation Form */}
              <div className="p-4 bg-cyan-900/10 border border-cyan-500/30 rounded-xl">
                <h3 className="text-xs font-bold text-cyan-400 mb-4 uppercase tracking-widest">
                  + Adicionar Token
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-cyan-500 uppercase tracking-widest">
                      Nome do Token *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Pacheco // Ghostline"
                      value={tName}
                      onChange={(e) => setTName(e.target.value)}
                      className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 placeholder-cyan-500/30 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-cyan-500 uppercase tracking-widest">
                      Personagem Vinculado
                    </label>
                    <select
                      value={tCharacterId}
                      onChange={(e) => {
                        setTCharacterId(e.target.value);
                        if (e.target.value) setTOwner(e.target.value);
                      }}
                      className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      <option value="">— Nenhum (NPC/Inimigo) —</option>
                      {sheets.map((s) => (
                        <option key={s.handle} value={s.handle}>
                          {s.character} ({s.handle})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-cyan-500 uppercase tracking-widest">
                      Handle do Dono (vazio = GM)
                    </label>
                    <input
                      type="text"
                      placeholder="ex: pacheco"
                      value={tOwner}
                      onChange={(e) => setTOwner(e.target.value)}
                      className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 placeholder-cyan-500/30 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Permissão</label>
                    <select
                      value={tPermission}
                      onChange={(e) => setTPermission(e.target.value as VttAssetPermission)}
                      className="mt-1 w-full bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-sm text-cyan-100 focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      <option value="gm-only">Só GM</option>
                      <option value="players-can-see">Players Veem</option>
                      <option value="public">Público</option>
                    </select>
                  </div>

                  <div className="flex items-end gap-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div>
                        <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Cor Borda</label>
                        <input
                          type="color"
                          value={tColor}
                          onChange={(e) => setTColor(e.target.value)}
                          className="mt-1 block w-10 h-9 p-0 border-0 bg-transparent cursor-pointer rounded"
                        />
                      </div>
                      <div className="flex items-center gap-1 mt-4">
                        <input
                          type="checkbox"
                          id="tokenShowBorder"
                          checked={tShowBorder}
                          onChange={(e) => setTShowBorder(e.target.checked)}
                          className="accent-cyan-500"
                        />
                        <label htmlFor="tokenShowBorder" className="text-[9px] text-cyan-100/60 uppercase cursor-pointer">Borda</label>
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] text-cyan-500 uppercase tracking-widest">Tamanho ({tSize}px)</label>
                      <input
                        type="range"
                        min="40"
                        max="300"
                        step="5"
                        value={tSize}
                        onChange={(e) => setTSize(Number(e.target.value))}
                        className="mt-2 w-full accent-cyan-500"
                      />
                    </div>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={tokenFileRef}
                        onChange={handleTokenUpload}
                      />
                      <button
                        onClick={() => tokenFileRef.current?.click()}
                        disabled={!tName.trim()}
                        className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold uppercase tracking-widest rounded text-xs transition"
                      >
                        Upload Imagem
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Token Gallery */}
              {tokenAssets.length === 0 ? (
                <p className="text-xs text-cyan-500/40 italic px-2">Nenhum token cadastrado ainda.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                  {tokenAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group flex flex-col items-center gap-2 bg-black/40 border border-cyan-500/10 rounded-xl p-3 hover:border-cyan-500/40 transition"
                    >
                      {/* Avatar */}
                      <div
                        className="w-16 h-16 rounded-full overflow-hidden border-[3px] bg-black shrink-0"
                        style={{ borderColor: asset.color || "#3b82f6" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={asset.imageSrc} alt={asset.name} className="w-full h-full object-cover" />
                      </div>

                      {/* Info */}
                      <div className="w-full text-center space-y-0.5">
                        <p className="text-xs font-bold text-cyan-200 break-words">{asset.name}</p>
                        {asset.characterId && (
                          <p className="text-[9px] text-cyan-400/70 truncate">🎭 {asset.characterId}</p>
                        )}
                        <p className="text-[9px] text-white/40 truncate">
                          {asset.ownerHandle ? `👤 ${asset.ownerHandle}` : "👤 GM"}
                        </p>
                        <span
                          className={`inline-block text-[8px] uppercase tracking-widest border rounded px-1.5 py-0.5 mt-1 ${
                            PERMISSION_COLORS[asset.permission || "gm-only"]
                          }`}
                        >
                          {PERMISSION_LABELS[asset.permission || "gm-only"]}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 w-full mt-1">
                        <button
                          onClick={() => setEditingAsset(asset)}
                          className="flex-1 py-1 text-[9px] uppercase tracking-widest border border-cyan-500/30 text-cyan-400 rounded hover:bg-cyan-900/30 transition"
                        >
                          Editar
                        </button>
                        {deleteConfirmId === asset.id ? (
                          <div className="flex gap-1 flex-1">
                            <button
                              onClick={() => handleDelete(asset.id)}
                              className="flex-1 py-1 text-[9px] bg-red-700/60 border border-red-500/50 text-red-200 rounded hover:bg-red-600/60 transition"
                            >
                              Sim
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="flex-1 py-1 text-[9px] border border-white/10 text-white/40 rounded hover:border-white/20 transition"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(asset.id)}
                            className="flex-1 py-1 text-[9px] uppercase tracking-widest border border-red-500/20 text-red-400/60 rounded hover:border-red-500/50 hover:text-red-400 transition"
                          >
                            Deletar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══ MAPS TAB ══════════════════════════════════════════════════════ */}
          {activeTab === "maps" && (
            <div className="p-4 lg:p-6 space-y-6">
              {/* Map Creation Form */}
              <div className="p-4 bg-amber-900/10 border border-amber-500/30 rounded-xl">
                <h3 className="text-xs font-bold text-amber-400 mb-4 uppercase tracking-widest">
                  + Adicionar Cenário
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-amber-500 uppercase tracking-widest">
                      Nome do Cenário *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Distrito 12 – Subsolo"
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      className="mt-1 w-full bg-black/50 border border-amber-500/30 rounded px-3 py-2 text-sm text-amber-100 placeholder-amber-500/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-amber-500 uppercase tracking-widest">Permissão</label>
                    <select
                      value={mPermission}
                      onChange={(e) => setMPermission(e.target.value as VttAssetPermission)}
                      className="mt-1 w-full bg-black/50 border border-amber-500/30 rounded px-3 py-2 text-sm text-amber-100 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="gm-only">Só GM</option>
                      <option value="players-can-see">Players Veem</option>
                      <option value="public">Público</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-4 sm:col-span-2">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <div
                        onClick={() => setMHidden(!mHidden)}
                        className={`w-10 h-5 rounded-full transition-colors relative ${
                          mHidden ? "bg-red-600" : "bg-green-900/60 border border-green-500/30"
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                            mHidden ? "left-5" : "left-0.5"
                          }`}
                        />
                      </div>
                      <span className="text-sm text-amber-200/70">
                        {mHidden ? "🔒 Ocultar do Player" : "👁 Visível para Players"}
                      </span>
                    </label>

                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        ref={mapFileRef}
                        onChange={handleMapUpload}
                      />
                      <button
                        onClick={() => mapFileRef.current?.click()}
                        disabled={!mName.trim()}
                        className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold uppercase tracking-widest rounded text-xs transition"
                      >
                        Upload Imagem / Vídeo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Gallery */}
              {mapAssets.length === 0 ? (
                <p className="text-xs text-amber-500/40 italic px-2">Nenhum cenário cadastrado ainda.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mapAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group relative bg-black/40 border border-amber-500/10 rounded-xl overflow-hidden hover:border-amber-500/40 transition"
                    >
                      {/* Thumbnail */}
                      <div className="aspect-video bg-black relative flex items-center justify-center">
                        {asset.isVideo ? (
                          <span className="text-4xl opacity-40 group-hover:opacity-60 transition">🎬</span>
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={asset.imageSrc}
                            alt={asset.name}
                            className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition"
                          />
                        )}
                        {/* Badges */}
                        <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
                          {asset.hidden && (
                            <span className="bg-red-900/80 border border-red-500/50 text-red-300 text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded">
                              🔒 Oculto
                            </span>
                          )}
                          {asset.isVideo && (
                            <span className="bg-cyan-900/80 border border-cyan-500/50 text-cyan-300 text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded">
                              🎬 Video
                            </span>
                          )}
                          <span
                            className={`text-[8px] uppercase tracking-widest border rounded px-1.5 py-0.5 ${
                              PERMISSION_COLORS[asset.permission || "gm-only"]
                            }`}
                          >
                            {PERMISSION_LABELS[asset.permission || "gm-only"]}
                          </span>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="p-3">
                        <p className="text-sm font-bold text-amber-200 break-words mb-2">{asset.name}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingAsset(asset)}
                            className="flex-1 py-1 text-[9px] uppercase tracking-widest border border-amber-500/30 text-amber-400 rounded hover:bg-amber-900/30 transition"
                          >
                            Editar
                          </button>
                          {deleteConfirmId === asset.id ? (
                            <div className="flex gap-1 flex-1">
                              <button
                                onClick={() => handleDelete(asset.id)}
                                className="flex-1 py-1 text-[9px] bg-red-700/60 border border-red-500/50 text-red-200 rounded hover:bg-red-600/60 transition"
                              >
                                Sim
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="flex-1 py-1 text-[9px] border border-white/10 text-white/40 rounded hover:border-white/20 transition"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(asset.id)}
                              className="flex-1 py-1 text-[9px] uppercase tracking-widest border border-red-500/20 text-red-400/60 rounded hover:border-red-500/50 hover:text-red-400 transition"
                            >
                              Deletar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
