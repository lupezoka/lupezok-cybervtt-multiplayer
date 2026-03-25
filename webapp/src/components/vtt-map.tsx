"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Stage, Layer, Image as KonvaImage, Circle, Text, Group } from "react-konva";
import useImage from "use-image";
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";

import { type VttToken, type VttState, type VttAsset, type VttMapLayer } from "@/lib/mock-data";
import { rollDice, formatRollDetail, type RollResult } from "../lib/dice";

// Helper component to render HTML5 Video on Konva
function VideoBackground({ src, x = 0, y = 0, scale = 1, rotation = 0, isDraggable = false, onDragEnd }: { 
  src: string; 
  x?: number; 
  y?: number; 
  scale?: number;
  rotation?: number;
  isDraggable?: boolean;
  onDragEnd?: (e: KonvaEventObject<DragEvent>) => void;
}) {
  const imageRef = useRef<Konva.Image>(null);
  const [videoObj, setVideoObj] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    let unmounted = false;
    const vid = document.createElement("video");
    vid.src = src;
    vid.loop = true;
    vid.muted = true;
    vid.autoplay = true;
    vid.playsInline = true;
    vid.style.position = "absolute";
    vid.style.opacity = "0";
    vid.style.pointerEvents = "none";
    vid.style.width = "1px";
    vid.style.height = "1px";

    if (!src.startsWith("blob:") && !src.startsWith("data:")) {
      vid.crossOrigin = "anonymous";
    }

    document.body.appendChild(vid);

    const handleCanPlay = () => {
      if (unmounted) return;
      setVideoObj(vid);
      
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => console.error("VTT Video Play Error:", e));
      }
    };

    vid.addEventListener("canplay", handleCanPlay);

    return () => {
      unmounted = true;
      vid.removeEventListener("canplay", handleCanPlay);
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
      if (vid.parentNode) document.body.removeChild(vid);
    };
  }, [src]);

  useEffect(() => {
    if (!videoObj) return;

    let animFrame: number;
    const drawFrame = () => {
      if (imageRef.current) {
        imageRef.current.getLayer()?.batchDraw();
      }
      animFrame = requestAnimationFrame(drawFrame);
    };

    drawFrame();

    return () => cancelAnimationFrame(animFrame);
  }, [videoObj]);

  if (!videoObj) {
    return null;
  }

  return (
    <KonvaImage
      ref={imageRef}
      image={videoObj}
      name="background"
      x={x}
      y={y}
      scaleX={scale}
      scaleY={scale}
      rotation={rotation}
      draggable={isDraggable}
      onDragEnd={onDragEnd}
    />
  );
}

// Map Layer Component
function MapNode({ 
  map, 
  isMaster, 
  isSelected, 
  onClick, 
  onDragEnd 
}: { 
  map: VttMapLayer; 
  isMaster: boolean; 
  isSelected: boolean; 
  onClick: (e: KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragEnd: (id: string, e: KonvaEventObject<DragEvent>) => void;
}) {
  const [img, status] = useImage(map.isVideo ? "" : map.url, undefined);

  if (map.isVideo) {
    return (
      <Group onClick={onClick} onTap={onClick}>
        <VideoBackground
          src={map.url}
          x={map.x}
          y={map.y}
          scale={map.scale}
          rotation={map.rotation}
          isDraggable={isMaster && isSelected}
          onDragEnd={(e) => onDragEnd(map.id, e)}
        />
        {isMaster && isSelected && (
          <Circle
            x={map.x}
            y={map.y}
            radius={10}
            fill="#fbbf24"
            draggable
            onDragMove={(e) => {
              const x = e.target.x();
              const y = e.target.y();
              onDragEnd(map.id, e);
            }}
          />
        )}
      </Group>
    );
  }

  if (status !== "loaded") return null;

  return (
    <KonvaImage
      image={img}
      name="background"
      x={map.x || 0}
      y={map.y || 0}
      scaleX={map.scale || 1}
      scaleY={map.scale || 1}
      rotation={map.rotation || 0}
      draggable={isMaster && isSelected}
      onDragEnd={(e) => onDragEnd(map.id, e)}
      onClick={onClick}
      onTap={onClick}
      stroke={isSelected ? "#fbbf24" : undefined}
      strokeWidth={isSelected ? 2 / (map.scale || 1) : 0}
    />
  );
}

// Token Rendering Component (handles images)
function TokenNode({ token, isMaster, currentHandle, isSelected, onClick, onDragEnd, onTokenDelete }: {
  token: VttToken;
  isMaster: boolean;
  currentHandle: string;
  isSelected?: boolean;
  onClick: () => void;
  onDragEnd: (id: string, e: KonvaEventObject<DragEvent>) => void;
  onTokenDelete: (id: string) => void;
}) {
  const [img] = useImage(token.imageSrc || "", undefined);
  const isOwner = isMaster || token.ownerHandle === currentHandle;

  return (
    <Group
      x={token.x || 100}
      y={token.y || 100}
      rotation={token.rotation || 0}
      draggable={isMaster || token.ownerHandle === currentHandle}
      onClick={(e) => {
        e.cancelBubble = true;
        onClick();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onClick();
      }}
      onDragEnd={(e) => onDragEnd(token.id, e)}
    >
      {/* Fallback circle if no image exists OR Selection highlight if image exists */}
      {!img ? (
        <Circle
          radius={(token.size || 48) / 2}
          fill={token.color || "#3b82f6"}
          stroke={isSelected ? "#fff" : token.color || "#3b82f6"}
          strokeWidth={isSelected ? 3 : 1}
          shadowColor={token.color || "#3b82f6"}
          shadowBlur={isSelected ? 10 : 2}
          shadowOpacity={0.8}
          shadowOffset={{ x: 2, y: 2 }}
        />
      ) : (
        // When there is an image, we only show a selection ring if selected
        isSelected && (
          <Circle
            radius={(token.size || 48) / 2 + 2}
            stroke="#fff"
            strokeWidth={2}
            dash={[5, 5]}
            shadowColor="#000"
            shadowBlur={5}
          />
        )
      )}
      
      {/* If it has an image, render it directly (no clipping) */}
      {img && (
        <KonvaImage
          image={img}
          x={-((token.size || 48) / 2)}
          y={-((token.size || 48) / 2)}
          width={token.size || 48}
          height={token.size || 48}
          shadowColor={isSelected ? "#00ff88" : "black"}
          shadowBlur={isSelected ? 10 : 2}
          shadowOpacity={isSelected ? 1 : 0.5}
        />
      )}

      {/* Label Box - Now BELOW the image - EXPANDED WIDTH */}
      {isSelected && (
        <Text
          text={token.label}
          fontSize={Math.max(10, (token.size || 48) / 5)}
          fontFamily="monospace"
          fontStyle="bold"
          fill="#ffffff"
          x={-150} // Centered width/2
          y={(token.size || 48) / 2 + 5}
          width={300} // Much wider than token
          align="center"
          shadowColor="black"
          shadowBlur={4}
        />
      )}
    </Group>
  );
}

export function VttMap({
  isMaster,
  handle,
  vttState,
  onVttUpdate,
}: {
  isMaster: boolean;
  handle: string;
  vttState: VttState;
  onVttUpdate: React.Dispatch<React.SetStateAction<VttState>>;
}) {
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

  // Roll Log state
  const [rollLog, setRollLog] = useState<RollResult[]>([]);
  const [isLogMinimized, setIsLogMinimized] = useState(false);
  
  // Animation state for rolls
  const [isRolling, setIsRolling] = useState(false);
  const [shuffleValue, setShuffleValue] = useState<number | string>(0);
  const [rollError, setRollError] = useState<string | null>(null);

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
  const setTokens = (value: React.SetStateAction<VttToken[]>) => {
    if (typeof value === "function") {
      onVttUpdate((s) => ({ ...s, tokens: value(s.tokens) }));
    } else {
      onVttUpdate((s) => ({ ...s, tokens: value }));
    }
  };

  const setMaps = (value: React.SetStateAction<VttMapLayer[]>) => {
    if (typeof value === "function") {
      onVttUpdate((s) => ({ ...s, maps: value(s.maps) }));
    } else {
      onVttUpdate((s) => ({ ...s, maps: value }));
    }
  };

  const [acervoType, setAcervoType] = useState<"token" | "map" | null>(null);
  const assets = vttState?.assets || [];

  // We no longer use a single bgImage as we support multiple map layers
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Initialize BroadcastChannel
  useEffect(() => {
    const channel = new BroadcastChannel("rpg-vtt-sync");
    channelRef.current = channel;

    channel.onmessage = (e) => {
      const msg = e.data;
      if (msg.type === "vtt-full-state") {
        onVttUpdate((s) => ({
          ...s,
          maps: msg.state.maps || [], // Migrate from old state if necessary
          tokens: msg.state.tokens,
        }));
      } else if (msg.type === "vtt-map-add") {
        setMaps((prev) => [...prev, msg.map]);
      } else if (msg.type === "vtt-map-move") {
        setMaps((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, x: msg.x, y: msg.y } : m))
        );
      } else if (msg.type === "vtt-map-resize") {
        setMaps((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, scale: msg.scale } : m))
        );
      } else if (msg.type === "vtt-map-rotate") {
        setMaps((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, rotation: msg.rotation } : m))
        );
      } else if (msg.type === "vtt-map-delete") {
        setMaps((prev) => prev.filter((m) => m.id !== msg.id));
      } else if (msg.type === "vtt-token-move") {
        setTokens((prev) =>
          prev.map((t) => (t.id === msg.id ? { ...t, ...msg.pos } : t))
        );
      } else if (msg.type === "vtt-token-add") {
        setTokens((prev) => [...prev, msg.token]);
      } else if (msg.type === "vtt-token-delete") {
        setTokens((prev) => prev.filter(t => t.id !== msg.id));
      } else if (msg.type === "vtt-token-resize") {
        setTokens((prev) =>
          prev.map((t) => (t.id === msg.id ? { ...t, size: msg.size } : t))
        );
      } else if (msg.type === "vtt-token-rotate") {
        setTokens((prev) =>
          prev.map((t) => (t.id === msg.id ? { ...t, rotation: msg.rotation } : t))
        );
      } else if (msg.type === "vtt-request-state") {
        // Master replies with full state
        if (isMaster) {
          channel.postMessage({
            type: "vtt-full-state",
            state: { 
              maps: mapsRef.current,
              tokens: tokensRef.current
            },
          });
        }
      }
    };

    // When a player joins, ask for state
    if (!isMaster) {
      channel.postMessage({ type: "vtt-request-state" });
    }

    return () => channel.close();
  }, [isMaster]); // removed tokens, maps to avoid re-binding

  const broadcast = (msg: any) => {
    channelRef.current?.postMessage(msg);
  };

  // Resize canvas to fit container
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

  // Zoom logic (mouse wheel)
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

  // Pan logic (middle button or drag background)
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

  // Token interactions
  const handleTokenDragEnd = (id: string, e: KonvaEventObject<DragEvent>) => {
    const x = e.target.x();
    const y = e.target.y();
    // Optimistic local update
    setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, x, y } : t)));
    // Broadcast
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
      isVideo: false,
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
      
      // Cyberpunk Shuffle Animation
      let counter = 0;
      const interval = setInterval(() => {
        setShuffleValue(Math.floor(Math.random() * 100));
        counter++;
        if (counter > 12) {
          clearInterval(interval);
          try {
            const displayLabel = rollLabel ? `${handle}: ${rollLabel}` : handle;
            const result = rollDice(notation, displayLabel);
            setLastRoll(result);
            setShuffleValue(result.total);
            setIsRolling(false);
            // Update Log
            setRollLog(prev => [result, ...prev].slice(0, 50));
          } catch (innerErr: any) {
            setRollError(innerErr.message || "Invalid notation");
            setIsRolling(false);
          }
        }
      }, 50);

    } catch (err: any) {
      console.error("Roll error:", err);
      setRollError(err.message || "Roll failed");
      setIsRolling(false);
    }
  };

  const selectedToken = tokens.find(t => t.id === selectedTokenId);

  return (
    <div className={isFullScreen 
      ? "fixed inset-0 z-[100] bg-[#050505] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300" 
      : "flex flex-col h-full bg-black/80 rounded-2xl border border-green-500/20 overflow-hidden transition-all duration-300"}>
      {/* VTT Toolbar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between p-4 bg-green-950/40 border-b border-green-500/20 gap-4 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-green-400 font-bold hidden md:inline ml-2">
            VTT SYNC (LAN)
          </span>

          {isMaster && (
            <div className="flex flex-wrap items-center gap-4 relative">
              <button
                onClick={() => setAcervoType(acervoType === "token" ? null : "token")}
                className={`px-4 py-2 border rounded-lg text-[10px] uppercase tracking-widest transition shadow-[0_0_15px_rgba(6,182,212,0.3)] ${
                  acervoType === "token"
                    ? "bg-cyan-500 text-black border-cyan-400 font-bold"
                    : "bg-cyan-900/40 hover:bg-cyan-700/60 border-cyan-500/50 text-cyan-300"
                }`}
              >
                🎭 TOKENS
              </button>

              <button
                onClick={() => setAcervoType(acervoType === "map" ? null : "map")}
                className={`px-4 py-2 border rounded-lg text-[10px] uppercase tracking-widest transition shadow-[0_0_15px_rgba(245,158,11,0.2)] ${
                  acervoType === "map"
                    ? "bg-amber-500 text-black border-amber-400 font-bold"
                    : "bg-amber-900/40 hover:bg-amber-700/60 border-amber-500/50 text-amber-500"
                }`}
              >
                🗺 CENÁRIOS
              </button>

              {/* Acervo Floating Panel */}
              {acervoType && (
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
                      <div>
                        {assets.filter(a => a.type === "map").length === 0 ? (
                          <p className="text-[10px] text-white/30 italic">Nenhum cenário no acervo.</p>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {assets.filter(a => a.type === "map").map(map => (
                              <div
                                key={map.id}
                                onClick={() => { spawnAssetMap(map); setAcervoType(null); }}
                                className="cursor-pointer group relative aspect-video bg-black rounded-lg border border-amber-500/30 overflow-hidden hover:border-amber-400 transition"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={map.imageSrc} alt={map.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition" />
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
                      </div>
                    )}

                    {/* Tokens */}
                    {acervoType === "token" && (
                      <div>
                        {assets.filter(a => a.type === "token").length === 0 ? (
                          <p className="text-[10px] text-white/30 italic">Nenhum token no acervo.</p>
                        ) : (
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
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => {
              const newToken: VttToken = {
                id: Math.random().toString(36).substring(2, 9),
                x: Math.abs(stagePos.x) / stageScale + 100,
                y: Math.abs(stagePos.y) / stageScale + 100,
                label: isMaster ? "GM" : (handle.length > 8 ? handle.toUpperCase() : handle.toUpperCase()),
                size: 48,
                color: isMaster ? "#ef4444" : "#3b82f6",
                ownerHandle: isMaster ? "Mestre" : handle,
                rotation: 0,
              };
              setTokens((prev) => [...prev, newToken]);
              broadcast({ type: "vtt-token-add", token: newToken });
            }}
            className="px-4 py-2 bg-green-500/20 hover:bg-green-500/40 border border-green-500/40 rounded-lg text-[10px] uppercase tracking-widest text-green-100 transition whitespace-nowrap"
          >
            + ADD (RÁPIDO)
          </button>

        </div>

        {/* Selected Map Controls */}
        {isMaster && selectedMapId && (
          <div className="flex items-center gap-4 px-4 py-2 bg-amber-950/60 border border-amber-400/40 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
            {(() => {
              const m = maps.find(m => m.id === selectedMapId);
              if (!m) return null;
              return (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest whitespace-nowrap">
                      CENÁRIO: {m.name}
                    </span>
                    <div className="w-px h-4 bg-amber-400/20 mx-1" />
                    <div className="flex items-center gap-2">
                      <label className="text-[9px] text-amber-100 uppercase tracking-tighter">ESCALA: {(m.scale * 100).toFixed(0)}%</label>
                      <input
                        type="range"
                        min="0.1"
                        max="5"
                        step="0.05"
                        value={m.scale}
                        onChange={(e) => handleMapResize(m.id, Number(e.target.value))}
                        className="w-24 h-1.5 bg-amber-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
                      />
                      <label className="text-[9px] text-amber-100 uppercase tracking-tighter">ROTACAO: {m.rotation || 0}</label>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        step="5"
                        value={m.rotation || 0}
                        onChange={(e) => handleMapRotate(m.id, Number(e.target.value))}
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
                        handleMapDelete(m.id);
                        setSelectedMapId(null);
                      }}
                      className="px-3 py-1 bg-red-900/40 hover:bg-red-600/60 border border-red-500/50 rounded text-red-200 text-[9px] uppercase tracking-widest transition"
                    >
                      Remover
                    </button>
                  </div>
                </>
              );
            })()}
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
          className={`px-3 py-2 border rounded-lg transition-all flex items-center gap-2 group ml-2 ${
            isFullScreen 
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

      {/* Dice Console Panel */}
      {showDiceConsole && (
        <div 
          style={{ 
            left: diceConsolePos.x, 
            top: diceConsolePos.y,
            background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(10,10,10,0.98) 100%)",
          }}
          className={`absolute z-[100] w-72 p-4 border rounded-2xl shadow-[0_0_30px_rgba(251,191,36,0.15)] animate-in zoom-in-95 duration-200 overflow-hidden ${
             isRolling ? "border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.3)]" : "border-amber-500/30"
          }`}
        >
          {/* Cyberpunk Scanlines Layer */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
             <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]" />
          </div>

          <div 
            onMouseDown={(e) => {
              setIsDragging(true);
              setDragOffset({
                x: e.clientX - diceConsolePos.x,
                y: e.clientY - diceConsolePos.y,
              });
            }}
            className="flex items-center justify-between mb-4 pb-2 border-b border-amber-500/10 cursor-move relative z-10"
          >
            <div className="flex items-center gap-2">
               <div className={`w-1.5 h-1.5 rounded-full ${isRolling ? "bg-amber-400 animate-pulse" : "bg-amber-900"}`} />
               <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-amber-400 select-none">Dice Console v1.0</h4>
            </div>
            <button 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setShowDiceConsole(false)} 
              className="text-amber-500/60 hover:text-amber-400 text-xs"
            >
              ✕
            </button>
          </div>
          
          <div className="grid grid-cols-4 gap-2 mb-4 relative z-10">
            {["d4", "d6", "d8", "d10", "d12", "d20", "d100"].map(d => (
              <button
                key={d}
                disabled={isRolling}
                onClick={() => handleRoll(d, d.toUpperCase())}
                className="py-2 bg-amber-950/20 border border-amber-500/20 rounded hover:bg-amber-900/40 hover:border-amber-400/50 transition group disabled:opacity-50"
              >
                <span className="text-[11px] font-mono text-amber-200/80 group-hover:text-amber-100">{d.toUpperCase()}</span>
              </button>
            ))}
            <button
               onClick={() => setCustomRoll("")}
               className="py-2 border border-amber-500/10 rounded text-[9px] opacity-40 hover:opacity-100 transition"
            >
              CLR
            </button>
          </div>

          <div className="space-y-3 relative z-10">
            <div className="relative">
              <input
                type="text"
                value={customRoll}
                disabled={isRolling}
                onChange={(e) => setCustomRoll(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && customRoll && handleRoll(customRoll)}
                placeholder="Ex: 2d6+4"
                className={`w-full bg-black/40 border rounded px-3 py-2 text-sm text-amber-100 font-mono focus:border-amber-400 outline-none transition-all placeholder:text-amber-900 ${
                  rollError ? "border-red-500 animate-pulse" : "border-amber-500/20"
                }`}
              />
              <button 
                onClick={() => customRoll && handleRoll(customRoll)}
                disabled={isRolling}
                className="absolute right-2 top-1.5 px-2 py-1 bg-amber-500/10 text-amber-500 text-[10px] border border-amber-500/20 rounded hover:bg-amber-500/20 hover:text-amber-400 hover:border-amber-400/40 transition-all"
              >
                ROLL
              </button>
            </div>

            {rollError && (
              <div className="p-2 border border-red-500/30 bg-red-500/10 rounded flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                <span className="text-red-500 text-[10px] animate-pulse">⚠</span>
                <span className="text-[9px] text-red-200 uppercase font-black tracking-widest">{rollError}</span>
              </div>
            )}

            {(lastRoll || isRolling) && !rollError && (
              <div className={`p-4 bg-amber-500/[0.03] border rounded-lg transition-all duration-300 ${
                isRolling ? "border-amber-400/40 animate-pulse bg-amber-400/5" : "border-amber-500/10"
              }`}>
                <div className="flex justify-between items-baseline mb-2">
                   <span className="text-[8px] text-amber-500/40 uppercase tracking-[0.2em] font-bold">
                     {isRolling ? "Calculating..." : lastRoll?.label || "Rolling"}
                   </span>
                   {!isRolling && lastRoll && (
                     <span className="text-[9px] text-amber-600 font-mono">{lastRoll.time}</span>
                   )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-black tracking-tighter ${
                      isRolling ? "text-amber-400/60 blur-[1px]" : "text-amber-100 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]"
                    }`}>
                      {isRolling ? shuffleValue : lastRoll?.total}
                    </span>
                    {!isRolling && lastRoll && (
                      <span className="text-[10px] text-amber-500/60 font-mono uppercase tracking-tighter self-end mb-1">
                        {lastRoll.notation}
                      </span>
                    )}
                  </div>
                  {!isRolling && lastRoll && (
                    <div className="text-right">
                       <span className="block text-[8px] text-amber-600 uppercase font-bold tracking-widest mb-0.5">Matrix Results</span>
                       <span className="text-[10px] text-amber-200/40 font-mono italic bg-white/5 px-1.5 py-0.5 rounded leading-none">{formatRollDetail(lastRoll)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Canvas Area */}
      <div ref={containerRef} className="flex-1 w-full bg-[#111] overflow-hidden relative cursor-grab active:cursor-grabbing">
        
        {/* Floating Dice Toggle Button */}
        <button
          onClick={() => setShowDiceConsole(!showDiceConsole)}
          className={`absolute top-4 left-4 z-40 p-3 rounded-full border transition-all shadow-2xl group ${
            showDiceConsole 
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

        {/* Floating Dice Log (Bottom Left) */}
        <div 
          className={`absolute bottom-4 left-4 z-40 flex flex-col transition-all duration-300 ${
            isLogMinimized ? "w-10 h-10" : "w-64 max-h-80"
          }`}
        >
          {isLogMinimized ? (
            <button 
              onClick={() => setIsLogMinimized(false)}
              className="w-10 h-10 bg-black/80 border border-green-500/30 rounded-full flex items-center justify-center text-green-400 hover:border-green-400 transition"
              title="Abrir Log de Dados"
            >
              📜
            </button>
          ) : (
            <div className="bg-black/90 border border-green-500/20 rounded-xl overflow-hidden shadow-2xl flex flex-col h-full animate-in slide-in-from-bottom-4 duration-300">
              <div className="flex items-center justify-between p-2 bg-green-950/40 border-b border-green-500/10">
                <span className="text-[9px] uppercase font-black tracking-widest text-green-400">Roll Log</span>
                <button onClick={() => setIsLogMinimized(true)} className="text-green-500/60 hover:text-green-400 text-xs">⚊</button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2 min-h-0">
                {rollLog.length === 0 ? (
                  <p className="text-[9px] text-white/20 italic text-center py-4">Nenhum dado rolado ainda.</p>
                ) : (
                  rollLog.map((log, i) => (
                    <div 
                      key={i} 
                      className={`p-2 rounded border border-green-500/10 bg-white/5 animate-in fade-in slide-in-from-left-2 duration-300`}
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="text-[8px] text-green-500/40 font-mono uppercase italic">{log.label || "Roll"} • {log.time}</span>
                        <span className="text-[9px] text-green-100 font-bold tracking-tighter">{log.notation}</span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-lg font-black text-white">{log.total}</span>
                        <span className="text-[8px] text-green-400/60 font-mono italic">{formatRollDetail(log)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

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
            {maps.filter(m => m && !isNaN(m.x) && !isNaN(m.y) && !isNaN(m.scale)).map((map) => (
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
              />
            ))}
            
            {/* Tokens Layer */}
            {tokens.filter(t => t && !isNaN(t.x) && !isNaN(t.y) && !isNaN(t.size)).map((token) => (
              <TokenNode
                key={token.id}
                token={token}
                isMaster={isMaster}
                currentHandle={handle}
                isSelected={selectedTokenId === token.id}
                onClick={() => setSelectedTokenId(token.id)}
                onDragEnd={handleTokenDragEnd}
                onTokenDelete={handleTokenDelete}
              />
            ))}
          </Layer>
        </Stage>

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
