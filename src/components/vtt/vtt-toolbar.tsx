"use client";

import React from "react";
import type { VttToken, VttMapLayer, VttAsset } from "@/lib/mock-data";
import { AcervoPanel } from "./acervo-panel";

interface VttToolbarProps {
  isMaster: boolean;
  handle: string;
  isFullScreen: boolean;
  setIsFullScreen: (val: boolean) => void;
  acervoType: "token" | "map" | null;
  setAcervoType: (type: "token" | "map" | null) => void;
  assets: VttAsset[];
  selectedToken: VttToken | undefined;
  selectedMap: VttMapLayer | undefined;
  setSelectedTokenId: (id: string | null) => void;
  setSelectedMapId: (id: string | null) => void;
  handleTokenDelete: (id: string) => void;
  handleMapDelete: (id: string) => void;
  handleTokenResize: (id: string, size: number) => void;
  handleMapResize: (id: string, scale: number) => void;
  handleTokenRotate: (id: string, rotation: number) => void;
  handleMapRotate: (id: string, rotation: number) => void;
  spawnQuickToken: () => void;
  spawnAssetToken: (asset: VttAsset) => void;
  spawnAssetMap: (asset: VttAsset) => void;
}

export function VttToolbar({
  isMaster,
  handle,
  isFullScreen,
  setIsFullScreen,
  acervoType,
  setAcervoType,
  assets,
  selectedToken,
  selectedMap,
  setSelectedTokenId,
  setSelectedMapId,
  handleTokenDelete,
  handleMapDelete,
  handleTokenResize,
  handleMapResize,
  handleTokenRotate,
  handleMapRotate,
  spawnQuickToken,
  spawnAssetToken,
  spawnAssetMap,
}: VttToolbarProps) {
  return (
    <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between p-4 bg-green-950/40 border-b border-green-500/20 gap-4 shrink-0">
      <div className="flex items-center gap-4">
        <span className="text-[10px] uppercase tracking-[0.3em] text-green-400 font-bold hidden md:inline ml-2">
          VTT SYNC (LAN)
        </span>

        {isMaster && (
          <div className="flex flex-wrap items-center gap-4 relative">
            <button
              onClick={() => setAcervoType(acervoType === "token" ? null : "token")}
              className={`px-4 py-2 border rounded-lg text-[10px] uppercase tracking-widest transition shadow-[0_0_15px_rgba(6,182,212,0.3)] ${acervoType === "token"
                ? "bg-cyan-500 text-black border-cyan-400 font-bold"
                : "bg-cyan-900/40 hover:bg-cyan-700/60 border-cyan-500/50 text-cyan-300"
                }`}
            >
              🎭 TOKENS
            </button>

            <button
              onClick={() => setAcervoType(acervoType === "map" ? null : "map")}
              className={`px-4 py-2 border rounded-lg text-[10px] uppercase tracking-widest transition shadow-[0_0_15px_rgba(245,158,11,0.2)] ${acervoType === "map"
                ? "bg-amber-500 text-black border-amber-400 font-bold"
                : "bg-amber-900/40 hover:bg-amber-700/60 border-amber-500/50 text-amber-500"
                }`}
            >
              🗺 CENÁRIOS
            </button>

            <AcervoPanel
              acervoType={acervoType}
              setAcervoType={setAcervoType}
              assets={assets}
              spawnAssetToken={spawnAssetToken}
              spawnAssetMap={spawnAssetMap}
            />
          </div>
        )}

        <button
          onClick={spawnQuickToken}
          className="px-4 py-2 bg-green-500/20 hover:bg-green-500/40 border border-green-500/40 rounded-lg text-[10px] uppercase tracking-widest text-green-100 transition whitespace-nowrap"
        >
          + ADD (RÁPIDO)
        </button>
      </div>

      {/* Selected Map Controls */}
      {isMaster && selectedMap && (
        <div className="flex items-center gap-4 px-4 py-2 bg-amber-950/60 border border-amber-400/40 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest whitespace-nowrap">
              CENÁRIO: {selectedMap.name}
            </span>
            <div className="w-px h-4 bg-amber-400/20 mx-1" />
            <div className="flex items-center gap-2">
              <label className="text-[9px] text-amber-100 uppercase tracking-tighter">ESCALA: {(selectedMap.scale * 100).toFixed(0)}%</label>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.05"
                value={selectedMap.scale}
                onChange={(e) => handleMapResize(selectedMap.id, Number(e.target.value))}
                className="w-24 h-1.5 bg-amber-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <label className="text-[9px] text-amber-100 uppercase tracking-tighter">ROTACAO: {selectedMap.rotation || 0}</label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={selectedMap.rotation || 0}
                onChange={(e) => handleMapRotate(selectedMap.id, Number(e.target.value))}
                className="w-24 h-1.5 bg-amber-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 border-l border-amber-400/20 pl-4">
            <button
              onClick={() => setSelectedMapId(null)}
              className="px-3 py-1 bg-amber-900/40 hover:bg-amber-800/60 border border-amber-500/50 rounded text-amber-300 text-[9px] uppercase tracking-widest transition"
            >
              Deselecionar
            </button>
            <button
              onClick={() => {
                handleMapDelete(selectedMap.id);
                setSelectedMapId(null);
              }}
              className="px-3 py-1 bg-red-900/40 hover:bg-red-600/60 border border-red-500/50 rounded text-red-200 text-[9px] uppercase tracking-widest transition"
            >
              Remover
            </button>
          </div>
        </div>
      )}

      {/* Selected Token Controls */}
      {selectedToken && (
        <div className="flex items-center gap-4 px-4 py-2 bg-cyan-950/60 border border-cyan-400/40 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest whitespace-nowrap">
              TOKEN: {selectedToken.label}
            </span>
            <div className="w-px h-4 bg-cyan-400/20 mx-1" />
            <div className="flex items-center gap-2">
              <label className="text-[9px] text-cyan-100 uppercase tracking-tighter">TAMANHO: {selectedToken.size}px</label>
              <input
                type="range"
                min="40"
                max="400"
                step="5"
                value={selectedToken.size}
                onChange={(e) => handleTokenResize(selectedToken.id, Number(e.target.value))}
                className="w-32 h-1.5 bg-cyan-900 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <label className="text-[9px] text-cyan-100 uppercase tracking-tighter">ROTACAO: {selectedToken.rotation || 0}</label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={selectedToken.rotation || 0}
                onChange={(e) => handleTokenRotate(selectedToken.id, Number(e.target.value))}
                className="w-32 h-1.5 bg-cyan-900 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 border-l border-cyan-400/20 pl-4">
            <button
              onClick={() => {
                handleTokenDelete(selectedToken.id);
                setSelectedTokenId(null);
              }}
              className="px-3 py-1 bg-red-900/40 hover:bg-red-600/60 border border-red-500/50 rounded text-red-200 text-[9px] uppercase tracking-widest transition flex items-center gap-2"
            >
              <span>EXCLUIR</span>
              <span className="opacity-40">🗑️</span>
            </button>
            <button
              onClick={() => setSelectedTokenId(null)}
              className="px-3 py-1 bg-cyan-900/40 hover:bg-cyan-800/60 border border-cyan-500/50 rounded text-cyan-300 text-[9px] uppercase tracking-widest transition"
            >
              FECHAR [X]
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsFullScreen(!isFullScreen)}
        className={`px-3 py-2 border rounded-lg transition-all flex items-center gap-2 group ml-2 ${isFullScreen
          ? "bg-red-500/20 hover:bg-red-500/40 border-red-500/50 text-red-200"
          : "bg-cyan-500/20 hover:bg-cyan-500/40 border-cyan-500/50 text-cyan-200"
          }`}
        title={isFullScreen ? "Sair da Tela Cheia" : "Tela Cheia"}
      >
        <span className="text-[14px]">
          {isFullScreen ? "❐" : "⛶"}
        </span>
        <span className="text-[9px] uppercase tracking-[0.2em] font-bold group-hover:block hidden">
          {isFullScreen ? "NORMALIZAR" : "EXPANDIR"}
        </span>
      </button>
    </div>
  );
}
