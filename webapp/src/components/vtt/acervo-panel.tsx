"use client";

import React from "react";
import type { VttAsset } from "@/lib/mock-data";

interface AcervoPanelProps {
  acervoType: "token" | "map" | null;
  setAcervoType: (type: "token" | "map" | null) => void;
  assets: VttAsset[];
  spawnAssetToken: (asset: VttAsset) => void;
  spawnAssetMap: (asset: VttAsset) => void;
}

export function AcervoPanel({
  acervoType,
  setAcervoType,
  assets,
  spawnAssetToken,
  spawnAssetMap,
}: AcervoPanelProps) {
  if (!acervoType) return null;

  return (
    <div className="absolute top-12 left-0 w-96 bg-black/98 border border-white/10 rounded-xl p-4 shadow-2xl z-50 max-h-[480px] overflow-y-auto custom-scrollbar backdrop-blur-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className={`text-xs font-bold uppercase tracking-widest ${acervoType === "token" ? "text-cyan-400" : "text-amber-400"}`}>
          {acervoType === "token" ? "Acervo de Tokens" : "Acervo de Cenários"}
        </h3>
        <button onClick={() => setAcervoType(null)} className="text-white/40 hover:text-white text-lg leading-none">×</button>
      </div>

      <div className="space-y-5">
        {/* Cenários */}
        {acervoType === "map" && (
          <div className="grid grid-cols-2 gap-2">
            {assets.filter(a => a.type === "map").map(map => (
              <div
                key={map.id}
                onClick={() => { spawnAssetMap(map); setAcervoType(null); }}
                className="cursor-pointer group relative aspect-video bg-black rounded-lg border border-amber-500/30 overflow-hidden hover:border-amber-400 transition"
              >
                {map.isVideo ? (
                  <div className="w-full h-full flex items-center justify-center bg-black/40">
                    <span className="text-2xl opacity-40 group-hover:opacity-80 transition">🎬</span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={map.imageSrc} alt={map.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition" />
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-1.5 bg-gradient-to-t from-black/90 to-transparent">
                  <span className="text-[9px] text-white font-bold truncate">{map.name}</span>
                  {map.hidden && (
                    <span className="text-[8px] text-red-400 uppercase tracking-widest">🔒 Oculto</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tokens */}
        {acervoType === "token" && (
          <div className="grid grid-cols-2 gap-2">
            {assets.filter(a => a.type === "token").map(tkn => (
              <div
                key={tkn.id}
                onClick={() => { spawnAssetToken(tkn); setAcervoType(null); }}
                className="cursor-pointer flex items-center gap-2 p-2 rounded-lg border border-cyan-500/20 hover:border-cyan-400/60 hover:bg-cyan-900/20 transition"
              >
                <div
                  className="w-10 h-10 rounded-full overflow-hidden border-2 bg-black shrink-0"
                  style={{ borderColor: tkn.color || "#3b82f6" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tkn.imageSrc} alt={tkn.name} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-cyan-200 truncate">{tkn.name}</p>
                  {tkn.characterId && (
                    <p className="text-[8px] text-cyan-400/70 truncate">🎭 {tkn.characterId}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
