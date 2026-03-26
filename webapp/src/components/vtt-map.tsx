"use client";

import React from "react";
import { Stage, Layer } from "react-konva";
import { type VttState, type VttToken } from "@/lib/mock-data";

import { useVttLogic } from "@/hooks/use-vtt-logic";
import { MapNode } from "./vtt/map-node";
import { TokenNode } from "./vtt/token-node";
import { DiceConsole } from "./vtt/dice-console";
import { DiceLog } from "./vtt/dice-log";
import { VttToolbar } from "./vtt/vtt-toolbar";

export function VttMap({
  isMaster,
  handle,
  vttState,
  onVttUpdate,
  broadcast,
  assetCache,
}: {
  isMaster: boolean;
  handle: string;
  vttState: VttState;
  onVttUpdate: React.Dispatch<React.SetStateAction<VttState>>;
  broadcast: (msg: any) => void;
  assetCache?: Record<string, string>;
}) {
  const {
    containerRef,
    dimensions,
    stageScale,
    stagePos,
    setIsFullScreen,
    selectedTokenId,
    setSelectedTokenId,
    selectedMapId,
    setSelectedMapId,
    isFullScreen,
    showDiceConsole,
    setShowDiceConsole,
    isLogMinimized,
    setIsLogMinimized,
    lastRoll,
    customRoll,
    setCustomRoll,
    isRolling,
    shuffleValue,
    rollError,
    diceConsolePos,
    setDiceConsolePos,
    setIsDragging,
    setDragOffset,
    maps,
    tokens,
    selectedToken,
    handleWheel,
    handleDragEnd,
    handleMapDragEnd,
    handleTokenDragEnd,
    handleTokenDelete,
    handleMapDelete,
    spawnAssetToken,
    spawnAssetMap,
    handleTokenResize,
    handleMapResize,
    handleMapRotate,
    handleTokenRotate,
    handleRoll,
    setTokens,
    setMaps,
  } = useVttLogic({ isMaster, handle, vttState, onVttUpdate, broadcast });

  const [acervoType, setAcervoType] = React.useState<"token" | "map" | null>(null);
  const assets = vttState?.assets || [];

  return (
    <div className={isFullScreen
      ? "fixed inset-0 z-[100] bg-[#050505] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300"
      : "flex flex-col h-full bg-black/80 rounded-2xl border border-green-500/20 overflow-hidden transition-all duration-300"}>
      
      {/* VTT Toolbar */}
      <VttToolbar
        isMaster={isMaster}
        handle={handle}
        isFullScreen={isFullScreen}
        setIsFullScreen={setIsFullScreen}
        acervoType={acervoType}
        setAcervoType={setAcervoType}
        assets={assets}
        selectedToken={selectedToken}
        selectedMap={maps.find(m => m.id === selectedMapId)}
        setSelectedTokenId={setSelectedTokenId}
        setSelectedMapId={setSelectedMapId}
        handleTokenDelete={handleTokenDelete}
        handleMapDelete={handleMapDelete}
        handleTokenResize={handleTokenResize}
        handleMapResize={handleMapResize}
        handleTokenRotate={handleTokenRotate}
        handleMapRotate={handleMapRotate}
        spawnQuickToken={() => {
          const newToken: VttToken = {
            id: Math.random().toString(36).substring(2, 9),
            x: Math.abs(stagePos.x) / stageScale + 100,
            y: Math.abs(stagePos.y) / stageScale + 100,
            label: isMaster ? "GM" : handle.toUpperCase(),
            size: 48,
            color: isMaster ? "#ef4444" : "#3b82f6",
            ownerHandle: isMaster ? "Mestre" : handle,
            rotation: 0,
          };
          setTokens((prev) => [...prev, newToken]);
        }}
        spawnAssetToken={spawnAssetToken}
        spawnAssetMap={spawnAssetMap}
      />

      {/* Dice Console Panel */}
      <DiceConsole
        showDiceConsole={showDiceConsole}
        setShowDiceConsole={setShowDiceConsole}
        diceConsolePos={diceConsolePos}
        setDiceConsolePos={setDiceConsolePos}
        setIsDragging={setIsDragging}
        setDragOffset={setDragOffset}
        isRolling={isRolling}
        shuffleValue={shuffleValue}
        rollError={rollError}
        lastRoll={lastRoll}
        customRoll={customRoll}
        setCustomRoll={setCustomRoll}
        handleRoll={handleRoll}
      />

      {/* Canvas Area */}
      <div ref={containerRef} className="flex-1 w-full bg-[#111] overflow-hidden relative cursor-grab active:cursor-grabbing">

        {/* Floating Dice Toggle Button */}
        <button
          onClick={() => setShowDiceConsole(!showDiceConsole)}
          className={`absolute top-4 left-4 z-40 p-3 rounded-full border transition-all shadow-2xl group ${showDiceConsole
            ? "bg-amber-500 border-amber-400 text-black scale-110"
            : "bg-black/60 border-amber-500/30 text-amber-400 hover:bg-black/80 hover:border-amber-400 hover:scale-105"
            }`}
          title="Abrir Console de Dados"
        >
          <span className="text-xl">🎲</span>
          <span className="absolute left-full ml-3 px-2 py-1 bg-black/90 border border-amber-500/30 rounded text-[9px] uppercase tracking-widest text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Console de Dados
          </span>
        </button>

        <Stage
          width={dimensions.width}
          height={dimensions.height}
          onWheel={handleWheel}
          scaleX={stageScale}
          scaleY={stageScale}
          x={stagePos.x}
          y={stagePos.y}
          draggable
          onDragEnd={handleDragEnd}
          name="stage"
        >
          <Layer>
            {/* Maps/Layers Area */}
            {maps.filter(m => m && !isNaN(m.x) && !isNaN(m.y)).map((map) => (
              <MapNode
                key={map.id}
                map={map}
                isMaster={isMaster}
                isSelected={selectedMapId === map.id}
                onClick={(e) => {
                  if (isMaster && (e.evt.ctrlKey || e.evt.metaKey)) {
                    setSelectedMapId(map.id);
                    setSelectedTokenId(null);
                  }
                }}
                onDragEnd={handleMapDragEnd}
                assetCache={assetCache}
              />
            ))}

            {/* Tokens Layer */}
            {tokens.filter(t => t && !isNaN(t.x) && !isNaN(t.y)).map((token) => (
              <TokenNode
                key={token.id}
                token={token}
                isMaster={isMaster}
                currentHandle={handle}
                isSelected={selectedTokenId === token.id}
                onClick={() => setSelectedTokenId(token.id)}
                onDragEnd={handleTokenDragEnd}
                onTokenDelete={handleTokenDelete}
                assetCache={assetCache}
              />
            ))}
          </Layer>
        </Stage>

        {/* Floating Dice Log Box */}
        <DiceLog
          isLogMinimized={isLogMinimized}
          setIsLogMinimized={setIsLogMinimized}
          rollLog={vttState.rollLog || []}
        />

        {/* Hints floating over canvas */}
        <div className="absolute bottom-4 right-4 text-[10px] uppercase tracking-widest text-white/40 pointer-events-none text-right">
          <strong>SCROLL:</strong> Zoom <br />
          <strong>DRAG FUNDO:</strong> Mover Câmera <br />
          {isMaster && <><strong>CTRL + CLICK:</strong> Sel. Mapa</>}
        </div>
      </div>
    </div>
  );
}