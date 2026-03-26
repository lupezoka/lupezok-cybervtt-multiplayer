"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import { type VttToken, type VttState, type VttAsset, type VttMapLayer } from "@/lib/mock-data";
import { rollDice, type RollResult } from "@/lib/dice";

interface UseVttLogicProps {
  isMaster: boolean;
  handle: string;
  vttState: VttState;
  onVttUpdate: React.Dispatch<React.SetStateAction<VttState>>;
  broadcast: (msg: any) => void;
}

export function useVttLogic({
  isMaster,
  handle,
  vttState,
  onVttUpdate,
  broadcast,
}: UseVttLogicProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showDiceConsole, setShowDiceConsole] = useState(false);
  const [lastRoll, setLastRoll] = useState<RollResult | null>(null);
  const [customRoll, setCustomRoll] = useState("");

  // Draggable console state
  const [diceConsolePos, setDiceConsolePos] = useState({ x: 20, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Animation state for rolls
  const [isRolling, setIsRolling] = useState(false);
  const [shuffleValue, setShuffleValue] = useState<number | string>(0);
  const [rollError, setRollError] = useState<string | null>(null);
  const [isLogMinimized, setIsLogMinimized] = useState(false);

  // Sync state (from props)
  const maps = vttState?.maps || [];
  const tokens = vttState?.tokens || [];

  // Create refs to access latest state without re-triggering effects
  const tokensRef = useRef(tokens);
  const mapsRef = useRef(maps);

  useEffect(() => {
    tokensRef.current = tokens;
    mapsRef.current = maps;
  }, [tokens, maps]);

  // Shims to keep existing hook mechanics working while updating the global portal state
  const setTokens = useCallback((value: React.SetStateAction<VttToken[]>) => {
    if (typeof value === "function") {
      onVttUpdate((s) => ({ ...s, tokens: value(s.tokens) }));
    } else {
      onVttUpdate((s) => ({ ...s, tokens: value }));
    }
  }, [onVttUpdate]);

  const setMaps = useCallback((value: React.SetStateAction<VttMapLayer[]>) => {
    if (typeof value === "function") {
      onVttUpdate((s) => ({ ...s, maps: value(s.maps) }));
    } else {
      onVttUpdate((s) => ({ ...s, maps: value }));
    }
  }, [onVttUpdate]);

  // Sync state is now handled by parents via broadcast prop

  // Resize canvas
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isFullScreen]);

  // Global mouse events for dragging dice console
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      setDiceConsolePos({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = e.target.getStage();
    if (!stage) return;
    const scaleBy = 1.1;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    setStageScale(newScale);
    setStagePos({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const handleDragEnd = (e: KonvaEventObject<DragEvent>) => {
    if (e.target.name() === "stage") {
      setStagePos({ x: e.target.x(), y: e.target.y() });
    }
  };

  const handleMapDragEnd = (id: string, e: KonvaEventObject<DragEvent>) => {
    if (!isMaster) return;
    const x = e.target.x();
    const y = e.target.y();
    setMaps((prev) => prev.map((m) => (m.id === id ? { ...m, x, y } : m)));
    broadcast({ type: "vtt-map-move", id, x, y });
  };

  const handleTokenDragEnd = (id: string, e: KonvaEventObject<DragEvent>) => {
    const x = e.target.x();
    const y = e.target.y();
    setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, x, y } : t)));
    broadcast({ type: "vtt-token-move", id, pos: { x, y } });
  };

  const handleTokenDelete = (id: string) => {
    if (!isMaster) return;
    setTokens((prev) => prev.filter((t) => t.id !== id));
    broadcast({ type: "vtt-token-delete", id });
  };

  const handleMapDelete = (id: string) => {
    if (!isMaster) return;
    setMaps((prev) => prev.filter((m) => m.id !== id));
    broadcast({ type: "vtt-map-delete", id });
  };

  const spawnAssetToken = (asset: VttAsset) => {
    const newToken: VttToken = {
      id: Math.random().toString(36).substring(2, 9),
      x: Math.abs(stagePos.x) / stageScale + 100,
      y: Math.abs(stagePos.y) / stageScale + 100,
      label: asset.name.toUpperCase(),
      size: asset.size || 60,
      color: asset.color || "#3b82f6",
      showBorder: asset.showBorder ?? true,
      ownerHandle: asset.ownerHandle || "Mestre",
      imageSrc: asset.imageSrc,
      rotation: 0,
    };
    setTokens((prev) => [...prev, newToken]);
    broadcast({ type: "vtt-token-add", token: newToken });
  };

  const spawnAssetMap = (asset: VttAsset) => {
    const newMap: VttMapLayer = {
      id: Math.random().toString(36).substring(2, 9),
      url: asset.imageSrc,
      isVideo: !!asset.isVideo,
      x: Math.abs(stagePos.x) / stageScale,
      y: Math.abs(stagePos.y) / stageScale,
      scale: 1,
      rotation: 0,
      name: asset.name,
    };
    setMaps((prev) => [...prev, newMap]);
    broadcast({ type: "vtt-map-add", map: newMap });
  };

  const handleTokenResize = (id: string, size: number) => {
    if (isNaN(size) || !isFinite(size) || size <= 0) return;
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, size } : t))
    );
    broadcast({ type: "vtt-token-resize", id, size });
  };

  const handleMapResize = (id: string, scale: number) => {
    if (!isMaster || isNaN(scale) || !isFinite(scale) || scale <= 0) return;
    setMaps((prev) => prev.map((m) => (m.id === id ? { ...m, scale } : m)));
    broadcast({ type: "vtt-map-resize", id, scale });
  };

  const handleMapRotate = (id: string, newRotation: number) => {
    setMaps((prev) => prev.map((m) => (m.id === id ? { ...m, rotation: newRotation } : m)));
    broadcast({ type: "vtt-map-rotate", id, rotation: newRotation });
  };

  const handleTokenRotate = (id: string, newRotation: number) => {
    setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, rotation: newRotation } : t)));
    broadcast({ type: "vtt-token-rotate", id, rotation: newRotation });
  };

  const handleRoll = (notation: string, rollLabel?: string) => {
    if (isRolling) return;
    setRollError(null);
    try {
      setIsRolling(true);
      let counter = 0;
      const interval = setInterval(() => {
        setShuffleValue(Math.floor(Math.random() * 100));
        counter++;
        if (counter > 12) {
          clearInterval(interval);
          try {
            const effectiveHandle = isMaster ? "MESTRE" : handle;
            const displayLabel = rollLabel ? `${effectiveHandle}: ${rollLabel}` : effectiveHandle;
            const result = rollDice(notation, displayLabel);
            setLastRoll(result);
            setShuffleValue(result.total);
            setIsRolling(false);
            
            const newRoll = result;
            onVttUpdate((s) => ({
              ...s,
              rollLog: [newRoll, ...(s.rollLog || [])].slice(0, 50),
            }));
            broadcast({ type: "vtt-roll-add", roll: newRoll });
          } catch (err: any) {
            setRollError(err.message || "Roll failed");
            setIsRolling(false);
          }
        }
      }, 50);
    } catch (err: any) {
      setIsRolling(false);
    }
  };

  const selectedToken = tokens.find((t) => t.id === selectedTokenId);

  return {
    containerRef,
    dimensions,
    stageScale,
    stagePos,
    setStageScale,
    setStagePos,
    selectedTokenId,
    setSelectedTokenId,
    selectedMapId,
    setSelectedMapId,
    isFullScreen,
    setIsFullScreen,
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
  };
}
