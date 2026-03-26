/**
 * use-cyber-portal.ts - Git Push Test Comment
 */
import { useState, useCallback, useEffect, useRef } from "react";
import {
  type PortalView,
  type LoginProfile,
  type PlayerSheet,
  type HudEvent,
  type CromosEntry,
  type Ability,
  type VttState,
  type Tone,
  hudFeed,
  loginProfiles,
  playerSheets,
  cromosDatabase,
  abilitiesDatabase,
  initialVttState,
  type Reputation,
  type StatKey,
  type ResourceKey
} from "@/lib/mock-data";

import { useStickyState, useAsyncStickyState } from "@/lib/hooks/use-sticky-state";
import { usePortalSync } from "./use-portal-sync";
import { usePortalMutations } from "./use-portal-mutations";
import { extractAssets, type AssetMap } from "@/lib/assets";
import { RealtimeChannel } from "@supabase/supabase-js";
import { useSearchParams } from "next/navigation";

export function useCyberPortal() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session") || "default-session";

  const [view, setView, viewLoaded] = useStickyState<PortalView>("login", "rpg_view");
  const [selectedHandle, setSelectedHandle, selectedLoaded] = useStickyState("pacheco", "rpg_selectedHandle");
  const [loginHandle, setLoginHandle, loginHandleLoaded] = useStickyState("mestre", "rpg_loginHandle");
  const [loginSecret, setLoginSecret] = useState("123");
  const [activeHandle, setActiveHandle, activeHandleLoaded] = useStickyState<string | null>(null, "rpg_activeHandle");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeHackMsg, setActiveHackMsg] = useState<string | null>(null);

  const [profiles, setProfiles, profilesLoaded] = useStickyState<LoginProfile[]>(
    loginProfiles.map((p: LoginProfile) => ({ ...p })),
    "rpg_profiles"
  );

  const [sheets, setSheets, sheetsLoaded] = useStickyState<PlayerSheet[]>(
    playerSheets.map((s: PlayerSheet) => ({
      ...s,
      stats: s.stats.map((st: any) => ({ ...st })),
      resources: s.resources.map((r: any) => ({ ...r })),
      notes: [...s.notes],
    })),
    "rpg_sheets"
  );

  const [hudEvents, setHudEvents, hudLoaded] = useStickyState<HudEvent[]>([...hudFeed], "rpg_hudEvents");
  const [cromosItems, setCromosItems, cromosLoaded] = useStickyState<CromosEntry[]>([...cromosDatabase], "rpg_cromosItems");
  const [abilitiesItems, setAbilitiesItems, abilitiesLoaded] = useStickyState<Ability[]>([...abilitiesDatabase], "rpg_abilitiesItems");
  const [vttState, setVttState, vttLoaded] = useAsyncStickyState<VttState>({ ...initialVttState }, "rpg_vttState");

  const isLoaded = viewLoaded && selectedLoaded && loginHandleLoaded && activeHandleLoaded && profilesLoaded && sheetsLoaded && hudLoaded && cromosLoaded && abilitiesLoaded && vttLoaded;

  const channelRef = useRef<RealtimeChannel | null>(null);
  const assetCacheRef = useRef<AssetMap>({});

  const broadcast = useCallback((msg: Record<string, unknown>) => {
    // Automatically strip assets from messages before broadcasting
    const { stripped, map } = extractAssets(msg, assetCacheRef.current);
    assetCacheRef.current = { ...assetCacheRef.current, ...map };
    
    // Include new assets in the payload if any were extracted
    const finalPayload = { ...stripped };
    if (Object.keys(map).length > 0) {
      (finalPayload as any).assets = map;
    }

    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'mesa-update',
        payload: finalPayload
      });
    }
  }, []);

  const { mutations: portalMutations, actions: portalActions } = usePortalMutations({
    sheets, setSheets,
    profiles, setProfiles,
    hudEvents, setHudEvents,
    cromosItems, setCromosItems,
    abilitiesItems, setAbilitiesItems,
    broadcast
  });

  const handleMessage = useCallback((msg: any) => {
    // Consistently update asset cache from any message that includes assets
    if (msg.assets) {
      assetCacheRef.current = { ...assetCacheRef.current, ...msg.assets };
    }

    switch (msg.type) {
      case "full-sync":
        setSheets(msg.data.sheets);
        setProfiles(msg.data.profiles);
        setHudEvents(msg.data.hudEvents);
        setCromosItems(msg.data.cromosItems);
        if (msg.data.abilitiesItems) setAbilitiesItems(msg.data.abilitiesItems);
        break;
      case "broadcast-event":
        setHudEvents((prev) => [msg.event as HudEvent, ...prev]);
        break;
      case "stat-change":
        portalActions.applyStatChange(msg.handle, msg.key as StatKey, msg.delta as number);
        break;
      case "resource-change":
        portalActions.applyResourceChange(msg.handle, msg.resource as ResourceKey, msg.delta as number, msg.allowOverflow);
        break;
      case "skill-change":
        portalActions.applySkillChange(msg.handle, msg.skillName, msg.delta as number);
        break;
      case "knowledge-change":
        portalActions.applyKnowledgeChange(msg.handle, msg.knowledgeName, msg.acquired as boolean);
        break;
      case "reputation-change":
        portalActions.applyReputationChange(msg.handle, msg.key as keyof Reputation, msg.delta as number);
        break;
      case "cyberware-install":
        portalActions.applyCyberwareInstall(msg.handle, msg.trackingCode);
        break;
      case "cyberware-remove":
        portalActions.applyCyberwareRemove(msg.handle, msg.trackingCode);
        break;
      case "sheet-update":
        portalActions.applySheetUpdate(msg.handle, msg.fields as Partial<PlayerSheet>);
        break;
      case "credits-change":
        portalActions.applyCreditsChange(msg.handle, msg.delta as number);
        break;
      case "inventory-add":
        portalActions.applyInventoryAddItem(msg.handle, msg.item, msg.quantity);
        break;
      case "inventory-remove":
        portalActions.applyInventoryRemoveItem(msg.handle, msg.trackingCode, msg.quantity);
        break;
      case "reset-stats":
        portalActions.applyResetStats(msg.handle);
        break;
      case "cromos-create":
        setCromosItems((prev) => [...prev, msg.item as CromosEntry]);
        break;
      case "cromos-update":
        setCromosItems((prev) => prev.map((c) => (c.trackingCode === msg.trackingCode ? { ...c, ...msg.fields } : c)));
        break;
      case "cromos-delete":
        setCromosItems((prev) => prev.filter((c) => c.trackingCode !== msg.trackingCode));
        break;
      case "ability-create":
        setAbilitiesItems((prev) => [...prev, msg.ability as Ability]);
        break;
      case "ability-update":
        setAbilitiesItems((prev) => prev.map((a) => (a.id === msg.id ? { ...a, ...msg.fields } : a)));
        break;
      case "ability-delete":
        setAbilitiesItems((prev) => prev.filter((a) => a.id !== msg.id));
        break;
      case "ability-assign":
        portalActions.applyAbilityAssign(msg.handle, msg.abilityId);
        break;
      case "ability-remove":
        portalActions.applyAbilityRemove(msg.handle, msg.abilityId);
        break;
      case "player-create":
        setProfiles((prev) => [...prev, msg.profile as LoginProfile]);
        setSheets((prev) => [...prev, msg.sheet as PlayerSheet]);
        break;
      case "player-delete":
        setProfiles((prev) => prev.filter((p) => p.handle !== msg.handle));
        setSheets((prev) => prev.filter((s) => s.handle !== msg.handle));
        break;
      case "profile-update":
        setProfiles((prev) =>
          prev.map((p) => (p.handle === msg.handle ? { ...p, ...(msg.fields as Partial<LoginProfile>) } : p))
        );
        break;
      case "trigger-hack": {
        const target = msg.targetHandle as string;
        const currentActive = activeHandle;
        let isMasterTab = false;
        if (currentActive) {
          isMasterTab = profiles.find((p) => p.handle === currentActive)?.role === "master";
        }
        if (!isMasterTab && (target === "all" || target === currentActive)) {
          setActiveHackMsg(msg.message as string);
        }
        break;
      }
      case "vtt-full-state":
        setVttState((s: any) => ({
          ...s,
          maps: msg.state.maps || [],
          tokens: msg.state.tokens,
          rollLog: msg.state.rollLog,
        }));
        break;
      case "vtt-token-move":
        setVttState((prev: any) => ({
          ...prev,
          tokens: prev.tokens.map((t: any) => (t.id === msg.id ? { ...t, ...msg.pos } : t))
        }));
        break;
      case "vtt-token-add":
        setVttState((prev: any) => ({ ...prev, tokens: [...prev.tokens, msg.token] }));
        break;
      case "vtt-token-delete":
        setVttState((prev: any) => ({ ...prev, tokens: prev.tokens.filter((t: any) => t.id !== msg.id) }));
        break;
      case "vtt-token-resize":
        setVttState((prev: any) => ({
          ...prev,
          tokens: prev.tokens.map((t: any) => (t.id === msg.id ? { ...t, size: msg.size } : t))
        }));
        break;
      case "vtt-token-rotate":
        setVttState((prev: any) => ({
          ...prev,
          tokens: prev.tokens.map((t: any) => (t.id === msg.id ? { ...t, rotation: msg.rotation } : t))
        }));
        break;
      case "vtt-map-move":
        setVttState((prev: any) => ({
          ...prev,
          maps: prev.maps.map((m: any) => (m.id === msg.id ? { ...m, x: msg.x, y: msg.y } : m))
        }));
        break;
      case "vtt-map-add":
        setVttState((prev: any) => ({ ...prev, maps: [...prev.maps, msg.map] }));
        break;
      case "vtt-map-delete":
        setVttState((prev: any) => ({ ...prev, maps: prev.maps.filter((m: any) => m.id !== msg.id) }));
        break;
      case "vtt-map-resize":
        setVttState((prev: any) => ({
          ...prev,
          maps: prev.maps.map((m: any) => (m.id === msg.id ? { ...m, scale: msg.scale } : m))
        }));
        break;
      case "vtt-map-rotate":
        setVttState((prev: any) => ({
          ...prev,
          maps: prev.maps.map((m: any) => (m.id === msg.id ? { ...m, rotation: msg.rotation } : m))
        }));
        break;
      case "vtt-roll-add":
        setVttState((prev: any) => ({
          ...prev,
          rollLog: [msg.roll, ...(prev.rollLog || [])].slice(0, 50)
        }));
        break;
      case "vtt-asset-update":
        // Handle incoming asset data if needed
        if (msg.assets) {
          assetCacheRef.current = { ...assetCacheRef.current, ...msg.assets };
        }
        break;
    }
  }, [activeHandle, portalActions, profiles, setSheets, setProfiles, setHudEvents, setCromosItems, setAbilitiesItems, setVttState]);

  const { serverSynced } = usePortalSync({
    isLoaded,
    sessionId,
    profiles,
    sheets,
    hudEvents,
    cromosItems,
    abilitiesItems,
    vttState,
    setProfiles,
    setSheets,
    setHudEvents,
    setCromosItems,
    setAbilitiesItems,
    setVttState,
    onMessage: handleMessage,
    channelRef,
  });

  const loginProfile = profiles.find((item) => item.handle === loginHandle) ?? profiles[0];
  const activeProfile = activeHandle ? profiles.find((item) => item.handle === activeHandle) ?? null : null;
  const isAuthenticated = activeProfile !== null;
  const isMaster = activeProfile?.role === "master";
  const selectedSheet = sheets.find((s) => s.handle === selectedHandle) ?? sheets[0];

  const connect = () => {
    const matched = profiles.find((item) => item.handle === loginHandle && item.password === loginSecret);
    if (!matched) {
      setLoginError("Credenciais invalidas.");
      setView("login");
      return;
    }
    setActiveHandle(matched.handle);
    setLoginError(null);
    if (matched.role === "master") {
      setView("dashboard");
      return;
    }
    setSelectedHandle(matched.handle);
    setView("sheet");
  };

  const logout = () => {
    setActiveHandle(null);
    setView("login");
    setLoginError(null);
  };

  const handleExportBackup = useCallback(() => {
    const data = { sheets, profiles, hudEvents, cromosItems, abilitiesItems };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neural_link_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [sheets, profiles, hudEvents, cromosItems, abilitiesItems]);

  const handleImportBackup = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.sheets && data.profiles && data.hudEvents && data.cromosItems) {
        setSheets(data.sheets);
        setProfiles(data.profiles);
        setHudEvents(data.hudEvents);
        setCromosItems(data.cromosItems);
        if (data.abilitiesItems) setAbilitiesItems(data.abilitiesItems);
        broadcast({ type: "full-sync", data });
        alert("Backup carregado com sucesso!");
      } else {
        alert("Arquivo de backup inválido.");
      }
    } catch (e) {
      alert("Erro ao ler o arquivo de backup.");
    }
  }, [setSheets, setProfiles, setHudEvents, setCromosItems, setAbilitiesItems, broadcast]);

  return {
    view, setView,
    selectedHandle, setSelectedHandle,
    loginHandle, setLoginHandle,
    loginSecret, setLoginSecret,
    activeHandle, setActiveHandle,
    loginError,
    activeHackMsg, setActiveHackMsg,
    profiles, sheets, hudEvents, cromosItems, abilitiesItems, vttState, setVttState,
    isLoaded, serverSynced,
    loginProfile, activeProfile, isAuthenticated, isMaster, selectedSheet,
    connect, logout,
    handleExportBackup, handleImportBackup,
    broadcast,
    assetCache: assetCacheRef.current,
    ...portalMutations,
    ...portalActions
  };
}
