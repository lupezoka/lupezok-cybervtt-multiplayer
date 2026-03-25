"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  abilitiesDatabase,
  createDefaultProfile,
  createDefaultSheet,
  cromosDatabase,
  deriveAvailableAttributePoints,
  deriveAvailableSkillPoints,
  deriveCnMax,
  derivePCMax,
  derivePDMax,
  derivePEMax,
  deriveSanidadeMax,
  deriveSkillDice,
  deriveSweetSpot,
  deriveTotalAttributeBudget,
  deriveTotalSkillBudget,
  deriveVidaMax,
  sumCyberwareCN,
  deriveResources,
  hudFeed as initialHudFeed,
  loginProfiles as initialProfiles,
  playerSheets as initialSheets,
  type CromosEntry,
  type CyberImplant,
  type GameResource,
  type HudEvent,
  type ImplantType,
  type LoginProfile,
  type PlayerSheet,
  type PortalView,
  type Reputation,
  type ResourceKey,
  type StatKey,
  type Tone,
  type Ability,
  initialVttState,
  type VttState,
} from "@/lib/mock-data";

import * as db from "@/lib/storage";

import { CromosView } from "@/components/cromos-view";
import { DashboardView } from "@/components/dashboard-view";
import { HudView } from "@/components/hud-view";
import { LoginView } from "@/components/login-view";
import { SheetView } from "@/components/sheet-view";
import { AbilitiesView } from "@/components/abilities-view";
import { HackOverlay } from "@/components/hack-overlay";
import { HackTerminal } from "@/components/hack-terminal";
import { VttMap } from "@/components/vtt-map";
import { VttAssetsView } from "@/components/vtt-assets-view";

const IMPLANT_TYPES = new Set(["optico", "protese", "armadura", "neural", "chip"]);

/**
 * Random screen micro-glitch — adaptado de js.txt (planilha original).
 * A cada `intervalMs`, há `probability` de chance de aplicar um translate
 * aleatório no container, resetando após 50ms.
 */
function useScreenGlitch(probability = 0.04, intervalMs = 500) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < probability && ref.current) {
        const x = Math.random() * 4 - 2;
        const y = Math.random() * 4 - 2;
        ref.current.style.transform = `translate(${x}px, ${y}px)`;
        setTimeout(() => {
          if (ref.current) {
            ref.current.style.transform = "translate(0, 0)";
          }
        }, 50);
      }
    }, intervalMs);
    return () => clearInterval(id);
  }, [probability, intervalMs]);

  return ref;
}

function useStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stickyValue = window.localStorage.getItem(key);
    if (stickyValue !== null) {
      try {
        setValue(JSON.parse(stickyValue));
      } catch (e) {}
    }
    setIsLoaded(true);
  }, [key]);

  useEffect(() => {
    if (isLoaded) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
          console.warn(`LocalStorage quota exceeded for key "${key}". Data may not be saved.`);
        } else {
          console.error("LocalStorage setItem error:", e);
        }
      }
    }
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded];
}

function useAsyncStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    db.getItem<T>(key).then((stored) => {
      if (stored !== null) {
        setValue(stored);
      }
      setIsLoaded(true);
    });
  }, [key]);

  useEffect(() => {
    if (isLoaded) {
      db.setItem(key, value);
    }
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded];
}

function getNewResources(oldResources: GameResource[], vit: number, agi: number, int: number, level: number, cyberware: CyberImplant[]): GameResource[] {
  const derived = deriveResources(vit, agi, int, level, cyberware);
  return oldResources.map(oldR => {
    const newDerivation = derived.find(d => d.key === oldR.key);
    if (!newDerivation) return oldR;
    const maxDiff = newDerivation.max - oldR.max;
    const bonus = Math.max(0, oldR.current - oldR.max);
    const oldBaseCurrent = Math.min(oldR.max, oldR.current);
    const newBaseCurrent = Math.max(0, Math.min(newDerivation.max, oldBaseCurrent + maxDiff));
    const newCurrent = oldR.key === 'cn' ? newDerivation.current : newBaseCurrent + bonus;
    return { ...oldR, max: newDerivation.max, current: newCurrent };
  });
}

export function CyberPortal() {
  const [view, setView, viewLoaded] = useStickyState<PortalView>("login", "rpg_view");
  const [selectedHandle, setSelectedHandle, selectedLoaded] = useStickyState("pacheco", "rpg_selectedHandle");
  const [loginHandle, setLoginHandle, loginHandleLoaded] = useStickyState("mestre", "rpg_loginHandle");
  const [loginSecret, setLoginSecret] = useState("123"); // dont save plain pw
  const [activeHandle, setActiveHandle, activeHandleLoaded] = useStickyState<string | null>(null, "rpg_activeHandle");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeHackMsg, setActiveHackMsg] = useState<string | null>(null);

  const [profiles, setProfiles, profilesLoaded] = useStickyState<LoginProfile[]>(
    initialProfiles.map((p) => ({ ...p })),
    "rpg_profiles"
  );

  const [sheets, setSheets, sheetsLoaded] = useStickyState<PlayerSheet[]>(
    initialSheets.map((s) => ({
      ...s,
      stats: s.stats.map((st) => ({ ...st })),
      resources: s.resources.map((r) => ({ ...r })),
      notes: [...s.notes],
    })),
    "rpg_sheets"
  );
  const [hudEvents, setHudEvents, hudLoaded] = useStickyState<HudEvent[]>([...initialHudFeed], "rpg_hudEvents");
  const [cromosItems, setCromosItems, cromosLoaded] = useStickyState<CromosEntry[]>([...cromosDatabase], "rpg_cromosItems");
  const [abilitiesItems, setAbilitiesItems, abilitiesLoaded] = useStickyState<Ability[]>([...abilitiesDatabase], "rpg_abilitiesItems");
  const [vttState, setVttState, vttLoaded] = useAsyncStickyState<VttState>({ ...initialVttState }, "rpg_vttState");

  const isLoaded = viewLoaded && selectedLoaded && loginHandleLoaded && activeHandleLoaded && profilesLoaded && sheetsLoaded && hudLoaded && cromosLoaded && abilitiesLoaded && vttLoaded;
  const [serverSynced, setServerSynced] = useState(false);
  const syncedAssetIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // 1. Fetch main game state
    const fetchSync = fetch('/api/sync').then(r => r.json());

    // 2. Fetch assets separately
    const fetchAssets = fetch('/api/assets').then(r => r.json()).catch(() => ({}));

    Promise.all([fetchSync, fetchAssets])
      .then(([data, assetsData]) => {
        if (!data.empty && !data.error && data.sheets && data.profiles) {
          // Merge assets back into vttState if they were stripped
          const updatedVttState = data.vttState ? { ...data.vttState } : null;
          if (updatedVttState) {
            // Function to revive a field from asset store if it has asset-id: prefix
            const revive = (val: string | undefined): string | undefined => {
              if (val?.startsWith('asset-id:')) {
                const id = val.replace('asset-id:', '');
                return assetsData[id] || val;
              }
              return val;
            };

            // Recursive function to revive all imageSrc and ensure numeric defaults
            const reviveState = (obj: any) => {
              if (!obj || typeof obj !== 'object') return;
              
              if (Array.isArray(obj)) {
                obj.forEach(item => reviveState(item));
              } else {
                // Revive imageSrc, url, and bgUrl
                if ('imageSrc' in obj) obj.imageSrc = revive(obj.imageSrc);
                if ('url' in obj) obj.url = revive(obj.url);
                if ('bgUrl' in obj) obj.bgUrl = revive(obj.bgUrl);

                // Ensure numeric defaults to prevent NaN/Infinity
                const isInvalid = (v: any) => v === undefined || v === null || isNaN(v) || !isFinite(v);
                if ('size' in obj && isInvalid(obj.size)) obj.size = 60;
                if ('scale' in obj && (isInvalid(obj.scale) || obj.scale <= 0)) obj.scale = 1;
                if ('rotation' in obj && isInvalid(obj.rotation)) obj.rotation = 0;
                if ('x' in obj && isInvalid(obj.x)) obj.x = 100;
                if ('y' in obj && isInvalid(obj.y)) obj.y = 100;

                // Recurse into nested objects
                Object.values(obj).forEach(val => {
                  if (val && typeof val === 'object') reviveState(val);
                });
              }
            };

            reviveState(updatedVttState);

            // Populate syncedAssetIds
            const collectSyncedIds = (obj: any) => {
              if (!obj || typeof obj !== 'object') return;
              if (Array.isArray(obj)) {
                obj.forEach(item => collectSyncedIds(item));
              } else {
                if (obj.id && obj.imageSrc && obj.imageSrc.startsWith('data:')) {
                   // This is still base64, so it needs syncing
                } else if (obj.id && obj.imageSrc && obj.imageSrc.startsWith('asset-id:')) {
                   syncedAssetIds.current.add(obj.id);
                }
                Object.values(obj).forEach(val => {
                  if (val && typeof val === 'object') collectSyncedIds(val);
                });
              }
            };
            collectSyncedIds(data.vttState); // Look at raw data for what was already asset-id
  
            if (updatedVttState.tokens) {
              updatedVttState.tokens.forEach((t: any) => {
                if (t.imageSrc && t.imageSrc.startsWith('asset-id:')) {
                  syncedAssetIds.current.add(t.imageSrc.replace('asset-id:', ''));
                }
              });
            }

            if (updatedVttState.maps) {
              updatedVttState.maps.forEach((m: any) => {
                if (m.url && m.url.startsWith('asset-id:')) {
                  syncedAssetIds.current.add(m.url.replace('asset-id:', ''));
                }
              });
            }

            if (updatedVttState.assets) {
              updatedVttState.assets.forEach((a: any) => {
                if (a.imageSrc && a.imageSrc.startsWith('asset-id:')) {
                  syncedAssetIds.current.add(a.id);
                }
              });
            }

            if (updatedVttState.bgUrl) {
              const revivedBg = revive(updatedVttState.bgUrl);
              if (revivedBg && !revivedBg.startsWith('asset-id:')) {
                 syncedAssetIds.current.add('vtt-bg');
              }
              updatedVttState.bgUrl = revivedBg;
            }
          }

          setSheets(data.sheets);
          setProfiles(data.profiles);
          setHudEvents(data.hudEvents);
          setCromosItems(data.cromosItems);
          if (data.abilitiesItems) setAbilitiesItems(data.abilitiesItems);
          if (updatedVttState) setVttState(updatedVttState);
        }
      })
      .catch((err) => console.log("Local sync API unavailable. Using localStorage.", err))
      .finally(() => setServerSynced(true));
  }, [setSheets, setProfiles, setHudEvents, setCromosItems, setAbilitiesItems, setVttState]);

  const lastVttSyncRef = useRef<string>("");

  useEffect(() => {
    if (!isLoaded || !serverSynced) return;
    const timer = setTimeout(async () => {
      // 1. Handle New Assets (Blobs)
      const newAssets: Record<string, string> = {};
      
      // Collect from assets[]
      vttState.assets?.forEach(asset => {
        if (!syncedAssetIds.current.has(asset.id) && asset.imageSrc?.startsWith('data:')) {
          newAssets[asset.id] = asset.imageSrc;
        }
      });

      // Collect from tokens[]
      vttState.tokens?.forEach(token => {
        if (!syncedAssetIds.current.has(`token-${token.id}`) && token.imageSrc?.startsWith('data:')) {
          newAssets[`token-${token.id}`] = token.imageSrc;
        }
      });

      // Collect from maps[]
      vttState.maps?.forEach(map => {
        if (!syncedAssetIds.current.has(`map-${map.id}`) && map.url?.startsWith('data:')) {
          newAssets[`map-${map.id}`] = map.url;
        }
      });

      // Collect from background
      if (vttState.bgUrl?.startsWith('data:') && !syncedAssetIds.current.has('vtt-bg')) {
        newAssets['vtt-bg'] = vttState.bgUrl;
      }

      if (Object.keys(newAssets).length > 0) {
        try {
          await fetch('/api/assets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newAssets)
          });
          // Mark all as synced
          Object.keys(newAssets).forEach(id => syncedAssetIds.current.add(id));
        } catch (err) {
          console.error("Asset upload error:", err);
        }
      }

      // 2. Heartbeat Sync (Metadata only for VTT assets)
      const strippedVttState = {
        ...vttState,
        assets: vttState.assets?.map(asset => ({
          ...asset,
          imageSrc: syncedAssetIds.current.has(asset.id) ? `asset-id:${asset.id}` : asset.imageSrc
        })),
        tokens: vttState.tokens?.map(token => ({
          ...token,
          imageSrc: syncedAssetIds.current.has(`token-${token.id}`) ? `asset-id:token-${token.id}` : token.imageSrc
        })),
        maps: vttState.maps?.map(map => ({
          ...map,
          url: syncedAssetIds.current.has(`map-${map.id}`) ? `asset-id:map-${map.id}` : map.url
        })),
        bgUrl: (vttState.bgUrl?.startsWith('data:') && syncedAssetIds.current.has('vtt-bg')) 
          ? `asset-id:vtt-bg` 
          : vttState.bgUrl
      };

      const payload = {
        sheets,
        profiles,
        hudEvents,
        cromosItems,
        abilitiesItems,
        vttState: strippedVttState
      };

      const payloadStr = JSON.stringify(payload);
      if (payloadStr.length > 4 * 1024 * 1024) {
        console.warn(`Payload size (${(payloadStr.length / 1024 / 1024).toFixed(2)}MB) still exceeds 4MB.`);
      }

      fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadStr
      }).catch((err) => console.error("Sync error:", err));
    }, 5000);
    return () => clearTimeout(timer);
  }, [sheets, profiles, hudEvents, cromosItems, abilitiesItems, vttState, isLoaded, serverSynced]);

  // --- Cross-tab sync via BroadcastChannel ---
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new BroadcastChannel("mesa-rpg-sync");
    channelRef.current = channel;

    channel.onmessage = (event: MessageEvent) => {
      const msg = event.data;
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
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const currentSum = s.stats.reduce((sum, st) => sum + st.value, 0);
              const budget = deriveTotalAttributeBudget(s.level);
              const available = Math.max(0, budget - currentSum);
              const d = msg.delta as number;
              const effectiveDelta = d > 0 ? Math.min(d, available) : d;
              if (effectiveDelta === 0) return s;

              const newStats = s.stats.map((stat) =>
                stat.key === msg.key
                  ? { ...stat, value: Math.max(0, stat.value + effectiveDelta) }
                  : stat,
              );
              const vit = newStats.find((st) => st.key === "vit")?.value ?? 0;
              const agi = newStats.find((st) => st.key === "agi")?.value ?? 0;
              const int = newStats.find((st) => st.key === "int")?.value ?? 0;
              const statSum = newStats.reduce((sum, st) => sum + st.value, 0);

              return {
                ...s,
                stats: newStats,
                availableAttributePoints: deriveAvailableAttributePoints(s.level, statSum),
                resources: getNewResources(s.resources, vit, agi, int, s.level, s.cyberware),
              };
            }),
          );
          break;
        case "resource-change":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              return {
                ...s,
                resources: s.resources.map((r) => {
                  const newCurrent = msg.allowOverflow ? r.current + (msg.delta as number) : Math.min(Math.max(r.max, r.current), r.current + (msg.delta as number));
                  return r.key === msg.resource
                    ? { ...r, current: Math.max(0, newCurrent) }
                    : r;
                }),
              };
            }),
          );
          break;
        case "reset-stats":
          setSheets((prev) =>
            prev.map((s) =>
              s.handle === msg.handle
                ? { ...s, stats: s.stats.map((stat) => ({ ...stat, value: 1 })) }
                : s,
            ),
          );
          break;
        case "knowledge-change":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const newKnowledges = s.knowledges.map((k) =>
                k.name === msg.knowledgeName ? { ...k, acquired: msg.acquired as boolean } : k,
              );
              return { ...s, knowledges: newKnowledges };
            }),
          );
          break;
        case "skill-change":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const skillSum = s.skills.reduce((sum, sk) => sum + sk.level, 0);
              const budget = deriveTotalSkillBudget(s.level);
              const available = Math.max(0, budget - skillSum);
              const d = msg.delta as number;
              const effectiveDelta = d > 0 ? Math.min(d, available) : d;
              if (effectiveDelta === 0) return s;

              const newSkills = s.skills.map((skill) =>
                skill.name === msg.skillName
                  ? {
                      ...skill,
                      level: Math.max(0, skill.level + effectiveDelta),
                      diceCount: deriveSkillDice(Math.max(0, skill.level + effectiveDelta)),
                    }
                  : skill,
              );
              const newSkillSum = newSkills.reduce((sum, sk) => sum + sk.level, 0);
              return {
                ...s,
                skills: newSkills,
                availableSkillPoints: deriveAvailableSkillPoints(s.level, newSkillSum),
              };
            }),
          );
          break;
        case "reputation-change":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const repKey = msg.key as keyof Reputation;
              return {
                ...s,
                reputation: {
                  ...s.reputation,
                  [repKey]: Math.max(0, s.reputation[repKey] + (msg.delta as number)),
                },
              };
            }),
          );
          break;
        case "cyberware-install":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const tc = msg.trackingCode as string;
              if (s.cyberware.some((c) => c.trackingCode === tc)) return s;
              const implant = msg.implant as CyberImplant;
              if (!implant) return s;

              const newCyberware = [...s.cyberware, implant];
              const vit = s.stats.find((st) => st.key === "vit")?.value ?? 0;
              const agi = s.stats.find((st) => st.key === "agi")?.value ?? 0;
              const int = s.stats.find((st) => st.key === "int")?.value ?? 0;

              const newInventory = [...s.inventory];
              const invIndex = newInventory.findIndex(i => i.trackingCode === tc);
              if (invIndex >= 0) {
                if (newInventory[invIndex].quantity > 1) {
                  newInventory[invIndex] = { ...newInventory[invIndex], quantity: newInventory[invIndex].quantity - 1 };
                } else {
                  newInventory.splice(invIndex, 1);
                }
              }

              return {
                ...s,
                cyberware: newCyberware,
                inventory: newInventory,
                resources: getNewResources(s.resources, vit, agi, int, s.level, newCyberware),
              };
            }),
          );
          break;
        case "cyberware-remove":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const tc = msg.trackingCode as string;
              const newCyberware = s.cyberware.filter((c) => c.trackingCode !== tc);
              if (newCyberware.length === s.cyberware.length) return s;
              const vit = s.stats.find((st) => st.key === "vit")?.value ?? 0;
              const agi = s.stats.find((st) => st.key === "agi")?.value ?? 0;
              const int = s.stats.find((st) => st.key === "int")?.value ?? 0;

              const newInventory = [...s.inventory];
              const returnedItem = msg.returnedItem as any;
              if (returnedItem) {
                const invIndex = newInventory.findIndex(i => i.trackingCode === returnedItem.trackingCode);
                if (invIndex >= 0) {
                  newInventory[invIndex] = { ...newInventory[invIndex], quantity: newInventory[invIndex].quantity + 1 };
                } else {
                  newInventory.push(returnedItem);
                }
              }

              return {
                ...s,
                cyberware: newCyberware,
                inventory: newInventory,
                resources: getNewResources(s.resources, vit, agi, int, s.level, newCyberware),
              };
            }),
          );
          break;
        case "sheet-update":
          setSheets((prev) =>
            prev.map((s) => (s.handle === msg.handle ? { ...s, ...(msg.fields as Partial<PlayerSheet>) } : s)),
          );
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
            prev.map((p) => (p.handle === msg.handle ? { ...p, ...(msg.fields as Partial<LoginProfile>) } : p)),
          );
          break;
        case "cromos-create":
          setCromosItems((prev) => [...prev, msg.item as CromosEntry]);
          break;
        case "cromos-update":
          setCromosItems((prev) =>
            prev.map((i) => (i.trackingCode === msg.trackingCode ? (msg.item as CromosEntry) : i)),
          );
          break;
        case "cromos-delete":
          setCromosItems((prev) => prev.filter((i) => i.trackingCode !== msg.trackingCode));
          break;
        case "ability-create":
          setAbilitiesItems((prev) => [...prev, msg.ability as Ability]);
          break;
        case "ability-update":
          setAbilitiesItems((prev) =>
            prev.map((a) => (a.id === msg.id ? (msg.ability as Ability) : a)),
          );
          break;
        case "ability-delete":
          setAbilitiesItems((prev) => prev.filter((a) => a.id !== msg.id));
          break;
        case "ability-assign":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              const ab = msg.ability as Ability;
              if (s.abilities.some(a => a.id === ab.id)) return s;
              return { ...s, abilities: [...s.abilities, ab] };
            })
          );
          break;
        case "ability-remove":
          setSheets((prev) =>
            prev.map((s) => {
              if (s.handle !== msg.handle) return s;
              return { ...s, abilities: s.abilities.filter(a => a.id !== msg.id) };
            })
          );
          break;
        case "trigger-hack": {
          const target = msg.targetHandle as string;
          const currentActive = window.localStorage.getItem("rpg_activeHandle")?.replace(/"/g, "") || null;
          const currentRole = window.localStorage.getItem("rpg_profiles");
          // Don't show hack overlay to the master
          let isMasterTab = false;
          if (currentActive && currentRole) {
            try {
              const profiles = JSON.parse(currentRole);
              isMasterTab = profiles.find((p: {handle: string; role: string}) => p.handle === currentActive)?.role === "master";
            } catch {}
          }
          if (!isMasterTab && (target === "all" || target === currentActive)) {
            setActiveHackMsg(msg.message as string);
          }
          break;
        }
      }
    };

    return () => channel.close();
  }, []);

  const broadcast = useCallback((msg: Record<string, unknown>) => {
    channelRef.current?.postMessage(msg);
  }, []);

  const selectedSheet = sheets.find((s) => s.handle === selectedHandle) ?? sheets[0];
  const loginProfile =
    profiles.find((item) => item.handle === loginHandle) ?? profiles[0];
  const activeProfile = activeHandle
    ? profiles.find((item) => item.handle === activeHandle) ?? null
    : null;
  const isAuthenticated = activeProfile !== null;
  const isMaster = activeProfile?.role === "master";

  const connect = () => {
    const matched = profiles.find(
      (item) => item.handle === loginHandle && item.password === loginSecret,
    );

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

  // --- Sheet mutations ---

  const updateSheet = useCallback((handle: string, updater: (sheet: PlayerSheet) => PlayerSheet) => {
    setSheets((prev) => prev.map((s) => (s.handle === handle ? updater(s) : s)));
  }, []);

  const onStatChange = useCallback(
    (handle: string, key: StatKey, delta: number) => {
      updateSheet(handle, (sheet) => {
        const currentSum = sheet.stats.reduce((sum, s) => sum + s.value, 0);
        const budget = deriveTotalAttributeBudget(sheet.level);
        const available = Math.max(0, budget - currentSum);

        // Clamp positive delta to available points; negative just can't go below 0
        const effectiveDelta = delta > 0 ? Math.min(delta, available) : delta;
        if (effectiveDelta === 0) return sheet;

        const newStats = sheet.stats.map((stat) =>
          stat.key === key
            ? { ...stat, value: Math.max(0, stat.value + effectiveDelta) }
            : stat,
        );
        const vit = newStats.find((s) => s.key === "vit")?.value ?? 0;
        const agi = newStats.find((s) => s.key === "agi")?.value ?? 0;
        const int = newStats.find((s) => s.key === "int")?.value ?? 0;
        const statSum = newStats.reduce((sum, s) => sum + s.value, 0);

        return {
          ...sheet,
          stats: newStats,
          availableAttributePoints: deriveAvailableAttributePoints(sheet.level, statSum),
          resources: getNewResources(sheet.resources, vit, agi, int, sheet.level, sheet.cyberware),
        };
      });
      broadcast({ type: "stat-change", handle, key, delta });
    },
    [updateSheet, broadcast],
  );

  const onResourceChange = useCallback(
    (handle: string, resource: ResourceKey, delta: number, allowOverflow: boolean = false) => {
      updateSheet(handle, (sheet) => ({
        ...sheet,
        resources: sheet.resources.map((r) => {
          const newCurrent = allowOverflow ? r.current + delta : Math.min(Math.max(r.max, r.current), r.current + delta);
          return r.key === resource
            ? { ...r, current: Math.max(0, newCurrent) }
            : r;
        }),
      }));
      broadcast({ type: "resource-change", handle, resource, delta, allowOverflow });
    },
    [updateSheet, broadcast],
  );

  const onResetStats = useCallback(
    (handle: string) => {
      updateSheet(handle, (sheet) => ({
        ...sheet,
        stats: sheet.stats.map((stat) => ({ ...stat, value: 1 })),
      }));
      broadcast({ type: "reset-stats", handle });
    },
    [updateSheet, broadcast],
  );

  // --- Skill mutations ---

  const onSkillChange = useCallback(
    (handle: string, skillName: string, delta: number) => {
      updateSheet(handle, (sheet) => {
        const skillSum = sheet.skills.reduce((sum, s) => sum + s.level, 0);
        const budget = deriveTotalSkillBudget(sheet.level);
        const available = Math.max(0, budget - skillSum);

        const effectiveDelta = delta > 0 ? Math.min(delta, available) : delta;
        if (effectiveDelta === 0) return sheet;

        const newSkills = sheet.skills.map((skill) =>
          skill.name === skillName
            ? {
                ...skill,
                level: Math.max(0, skill.level + effectiveDelta),
                diceCount: deriveSkillDice(Math.max(0, skill.level + effectiveDelta)),
              }
            : skill,
        );
        const newSkillSum = newSkills.reduce((sum, s) => sum + s.level, 0);

        return {
          ...sheet,
          skills: newSkills,
          availableSkillPoints: deriveAvailableSkillPoints(sheet.level, newSkillSum),
        };
      });
      broadcast({ type: "skill-change", handle, skillName, delta });
    },
    [updateSheet, broadcast],
  );

  // --- Knowledge mutations ---

  const onKnowledgeChange = useCallback(
    (handle: string, knowledgeName: string, acquired: boolean) => {
      updateSheet(handle, (sheet) => {
        const intValue = sheet.stats.find(s => s.key === "int")?.value || 0;
        const maxSlots = 1 + Math.floor(intValue / 5);
        const currentCount = sheet.knowledges.filter((k) => k.acquired).length;

        if (acquired && currentCount >= maxSlots) {
            return sheet; // Cannot acquire more
        }

        const newKnowledges = sheet.knowledges.map((k) =>
          k.name === knowledgeName ? { ...k, acquired } : k,
        );
        return { ...sheet, knowledges: newKnowledges };
      });
      broadcast({ type: "knowledge-change", handle, knowledgeName, acquired });
    },
    [updateSheet, broadcast],
  );

  // --- Reputation mutations ---

  const onReputationChange = useCallback(
    (handle: string, key: keyof Reputation, delta: number) => {
      updateSheet(handle, (sheet) => ({
        ...sheet,
        reputation: {
          ...sheet.reputation,
          [key]: Math.max(0, sheet.reputation[key] + delta),
        },
      }));
      broadcast({ type: "reputation-change", handle, key, delta });
    },
    [updateSheet, broadcast],
  );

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
  }, [setSheets, setProfiles, setHudEvents, setCromosItems, broadcast]);

  // --- Cyberware install/remove ---

  const onCyberwareInstall = useCallback(
    (handle: string, trackingCode: string) => {
      const entry = cromosItems.find((c) => c.trackingCode === trackingCode);
      if (!entry || !IMPLANT_TYPES.has(entry.type)) return;

      updateSheet(handle, (sheet) => {
        const invIndex = sheet.inventory.findIndex(i => i.trackingCode === trackingCode);
        if (invIndex === -1) return sheet; // Must be in inventory

        // Already installed?
        if (sheet.cyberware.some((c) => c.trackingCode === trackingCode)) return sheet;

        // Check CN budget
        const cnResource = sheet.resources.find((r) => r.key === "cn");
        if (cnResource && cnResource.current < entry.cnCost) return sheet;

        const implant: CyberImplant = {
          trackingCode: entry.trackingCode,
          type: entry.type as ImplantType,
          cnCost: entry.cnCost,
          name: entry.name,
          manufacturer: entry.manufacturer,
          description: entry.description,
          bonusType: entry.bonusType || null,
          bonusValue: entry.bonusValue || 0,
          classification: entry.classification,
        };

        const newCyberware = [...sheet.cyberware, implant];
        const newInventory = [...sheet.inventory];
        const invItem = newInventory[invIndex];
        
        if (invItem.quantity > 1) {
          newInventory[invIndex] = { ...invItem, quantity: invItem.quantity - 1 };
        } else {
          newInventory.splice(invIndex, 1);
        }

        const vit = sheet.stats.find((s) => s.key === "vit")?.value ?? 0;
        const agi = sheet.stats.find((s) => s.key === "agi")?.value ?? 0;
        const int = sheet.stats.find((s) => s.key === "int")?.value ?? 0;

        return {
          ...sheet,
          cyberware: newCyberware,
          inventory: newInventory,
          resources: getNewResources(sheet.resources, vit, agi, int, sheet.level, newCyberware),
        };
      });

      // Broadcast full implant for cross-tab sync
      const entry2 = cromosItems.find((c) => c.trackingCode === trackingCode);
      if (entry2) {
        const implant: CyberImplant = {
          trackingCode: entry2.trackingCode,
          type: entry2.type as ImplantType,
          cnCost: entry2.cnCost,
          name: entry2.name,
          manufacturer: entry2.manufacturer,
          description: entry2.description,
          bonusType: entry2.bonusType || null,
          bonusValue: entry2.bonusValue || 0,
          classification: entry2.classification,
        };
        broadcast({ type: "cyberware-install", handle, trackingCode, implant });
      }
    },
    [updateSheet, broadcast, cromosItems],
  );

  const onCyberwareRemove = useCallback(
    (handle: string, trackingCode: string) => {
      let returnedItem: any = null;

      updateSheet(handle, (sheet) => {
        const targetImplant = sheet.cyberware.find((c) => c.trackingCode === trackingCode);
        if (!targetImplant) return sheet;

        const newCyberware = sheet.cyberware.filter((c) => c.trackingCode !== trackingCode);
        
        // Rebuild inventory item from cromos entry
        const entry = cromosItems.find((c) => c.trackingCode === trackingCode);
        if (entry) {
          returnedItem = {
            trackingCode: entry.trackingCode,
            value: entry.price,
            name: entry.name,
            manufacturer: entry.manufacturer,
            description: entry.description,
            classification: entry.classification,
            quantity: 1
          };
        }

        const newInventory = [...sheet.inventory];
        if (returnedItem) {
          const invIndex = newInventory.findIndex(i => i.trackingCode === returnedItem.trackingCode);
          if (invIndex >= 0) {
            newInventory[invIndex] = { ...newInventory[invIndex], quantity: newInventory[invIndex].quantity + 1 };
          } else {
            newInventory.push(returnedItem);
          }
        }

        const vit = sheet.stats.find((s) => s.key === "vit")?.value ?? 0;
        const agi = sheet.stats.find((s) => s.key === "agi")?.value ?? 0;
        const int = sheet.stats.find((s) => s.key === "int")?.value ?? 0;

        return {
          ...sheet,
          cyberware: newCyberware,
          inventory: newInventory,
          resources: getNewResources(sheet.resources, vit, agi, int, sheet.level, newCyberware),
        };
      });
      broadcast({ type: "cyberware-remove", handle, trackingCode, returnedItem });
    },
    [updateSheet, broadcast, cromosItems],
  );

  // --- Sheet field update (for player self-edit and master edit) ---

  const onSheetUpdate = useCallback(
    (handle: string, fields: Partial<PlayerSheet>) => {
      updateSheet(handle, (sheet) => {
        const updated = { ...sheet, ...fields };

        // Recalculate derived values when level changes
        if (fields.level != null && fields.level !== sheet.level) {
          const statSum = updated.stats.reduce((sum, s) => sum + s.value, 0);
          const skillSum = updated.skills.reduce((sum, s) => sum + s.level, 0);

          updated.availableAttributePoints = deriveAvailableAttributePoints(updated.level, statSum);
          updated.availableSkillPoints = deriveAvailableSkillPoints(updated.level, skillSum);
          updated.sweetSpot = deriveSweetSpot(updated.level);

          const vit = updated.stats.find((s) => s.key === "vit")?.value ?? 0;
          const agi = updated.stats.find((s) => s.key === "agi")?.value ?? 0;
          const int = updated.stats.find((s) => s.key === "int")?.value ?? 0;
          updated.resources = getNewResources(updated.resources, vit, agi, int, updated.level, updated.cyberware);
        }

        return updated;
      });
      broadcast({ type: "sheet-update", handle, fields });
    },
    [updateSheet, broadcast],
  );

  // --- Player CRUD ---

  const onPlayerCreate = useCallback(
    (handle: string, password: string, character: string, role: string, tone: Tone) => {
      const profile = createDefaultProfile(handle, password, character, tone);
      const sheet = createDefaultSheet(handle, character, role, tone);
      setProfiles((prev) => [...prev, profile]);
      setSheets((prev) => [...prev, sheet]);
      broadcast({ type: "player-create", profile, sheet });
    },
    [broadcast],
  );

  const onPlayerDelete = useCallback(
    (handle: string) => {
      setProfiles((prev) => prev.filter((p) => p.handle !== handle));
      setSheets((prev) => prev.filter((s) => s.handle !== handle));
      if (selectedHandle === handle) {
        setSelectedHandle(sheets[0]?.handle ?? "");
      }
      broadcast({ type: "player-delete", handle });
    },
    [broadcast, selectedHandle, sheets],
  );

  // --- CROMOS CRUD ---

  const onCromosCreate = useCallback(
    (item: CromosEntry) => {
      setCromosItems((prev) => [...prev, item]);
      broadcast({ type: "cromos-create", item });
    },
    [broadcast],
  );

  const onCromosUpdate = useCallback(
    (trackingCode: string, item: CromosEntry) => {
      setCromosItems((prev) => prev.map((i) => (i.trackingCode === trackingCode ? item : i)));
      broadcast({ type: "cromos-update", trackingCode, item });
    },
    [broadcast],
  );

  const onCromosDelete = useCallback(
    (trackingCode: string) => {
      setCromosItems((prev) => prev.filter((i) => i.trackingCode !== trackingCode));
      broadcast({ type: "cromos-delete", trackingCode });
    },
    [broadcast],
  );

  // --- HUD events ---

  const onBroadcastEvent = useCallback((title: string, detail: string) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const tones = ["cyan", "lime", "magenta", "amber"] as const;
    const tone = tones[Math.floor(Math.random() * tones.length)];
    const event: HudEvent = { time, title, detail, tone };
    setHudEvents((prev) => [event, ...prev]);
    broadcast({ type: "broadcast-event", event });
  }, [broadcast]);

  const onAbilityCreate = useCallback(
    (ability: Ability) => {
      setAbilitiesItems((prev) => [...prev, ability]);
      broadcast({ type: "ability-create", ability });
    },
    [broadcast],
  );

  const onAbilityUpdate = useCallback(
    (id: string, ability: Ability) => {
      setAbilitiesItems((prev) => prev.map((a) => (a.id === id ? ability : a)));
      broadcast({ type: "ability-update", id, ability });
    },
    [broadcast],
  );

  const onAbilityDelete = useCallback(
    (id: string) => {
      setAbilitiesItems((prev) => prev.filter((a) => a.id !== id));
      broadcast({ type: "ability-delete", id });
    },
    [broadcast],
  );

  const onAbilityAssign = useCallback(
    (handle: string, abilityId: string) => {
      const ability = abilitiesItems.find(a => a.id === abilityId);
      if (!ability) return;

      setSheets((prev) => prev.map(s => {
        if (s.handle !== handle) return s;
        if (s.abilities.some(a => a.id === abilityId)) return s;
        return { ...s, abilities: [...s.abilities, ability] };
      }));
      broadcast({ type: "ability-assign", handle, ability });
    },
    [abilitiesItems, broadcast],
  );

  const onAbilityRemove = useCallback(
    (handle: string, abilityId: string) => {
      setSheets((prev) => prev.map(s => {
        if (s.handle !== handle) return s;
        return { ...s, abilities: s.abilities.filter(a => a.id !== abilityId) };
      }));
      broadcast({ type: "ability-remove", handle, id: abilityId });
    },
    [broadcast],
  );

  const screenGlitchRef = useScreenGlitch();

  const shellClass = isAuthenticated
    ? `mx-auto flex min-h-dvh ${view === "map" ? "max-w-[95vw]" : "max-w-7xl"} flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8`
    : "mx-auto flex min-h-dvh max-w-4xl items-center px-4 py-5 sm:px-6 lg:px-8";

  const onSendHack = useCallback(
    (targetHandle: string, message: string) => {
      broadcast({ type: "trigger-hack", targetHandle, message });
      // Master never sees the overlay — only players do
      if (!isMaster && (targetHandle === "all" || targetHandle === selectedHandle)) {
        setActiveHackMsg(message);
      }
    },
    [broadcast, isMaster, selectedHandle],
  );

  if (!isLoaded) return null;

  return (
    <div ref={screenGlitchRef} className="screen-grid flicker relative min-h-dvh overflow-hidden">
      {/* Scanline horizontal overlay */}
      <div className="scanline-overlay" />

      {/* GM Hack Overlay — covers entire screen when triggered */}
      {activeHackMsg && (
        <HackOverlay
          message={activeHackMsg}
          onClose={() => setActiveHackMsg(null)}
        />
      )}

      {/* Ambient glow blobs */}
      <div className="absolute inset-0 opacity-90 pointer-events-none">
        <div className="absolute left-[-8%] top-12 h-72 w-72 rounded-full bg-[rgba(0,255,0,0.1)] blur-3xl" />
        <div className="absolute right-[-10%] top-24 h-80 w-80 rounded-full bg-[rgba(0,255,0,0.08)] blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[rgba(0,255,0,0.1)] blur-3xl" />
        <div className="scanline absolute inset-y-0 left-[12%] w-[1px] bg-gradient-to-b from-transparent via-[rgba(0,255,0,0.6)] to-transparent" />
        <div className="scanline absolute inset-y-0 right-[16%] w-[1px] bg-gradient-to-b from-transparent via-[rgba(0,255,0,0.4)] to-transparent [animation-delay:1.5s]" />
      </div>

      <div className={`relative ${shellClass}`}>
        {!isAuthenticated ? (
          <LoginView
            loginError={loginError}
            loginHandle={loginHandle}
            loginProfile={loginProfile}
            loginSecret={loginSecret}
            onConnect={connect}
            setLoginHandle={setLoginHandle}
            setLoginSecret={setLoginSecret}
          />
        ) : (
          <>
            <header className="panel crt-frame flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-4 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/60">
                  session
                </p>
                <p className="glow-text mt-1 text-sm uppercase tracking-[0.2em] text-green-50">
                  {activeProfile?.handle} / {isMaster ? "MASTER" : "PLAYER"}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-green-300/20 bg-black/60 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
              >
                disconnect
              </button>
            </header>

            <nav className="flex flex-wrap gap-2">
              {isMaster ? (
                <>
                  <NavButton active={view === "dashboard"} label="PAINEL" hint="controle" onClick={() => setView("dashboard")} />
                  <NavButton active={view === "sheet"} label="SHEET" hint="player panel" onClick={() => setView("sheet")} />
                  <NavButton active={view === "hud"} label="HUD" hint="event stream" onClick={() => setView("hud")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                  <NavButton active={view === "abilities"} label="SKILLS" hint="habilidades" onClick={() => setView("abilities")} />
                  <NavButton active={view === "acervo"} label="ACERVO" hint="vtt media" onClick={() => setView("acervo")} />
                  <NavButton active={view === "map"} label="MAPA" hint="vtt" onClick={() => setView("map")} />
                </>
              ) : (
                <>
                  <NavButton active={view === "sheet"} label="SHEET" hint={selectedSheet?.character ?? ""} onClick={() => setView("sheet")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                  <NavButton active={view === "hack"} label="HACK" hint="terminal" onClick={() => setView("hack")} />
                  <NavButton active={view === "map"} label="MAPA" hint="vtt" onClick={() => setView("map")} />
                </>
              )}
            </nav>

            <main className={view === "map" ? "flex-1 min-h-0 flex flex-col" : "grid gap-4"}>
              {isMaster && view === "dashboard" ? (
                <DashboardView
                  sheets={sheets}
                  onLogout={logout}
                  onPickSheet={(sheet) => {
                    setSelectedHandle(sheet.handle);
                    setView("sheet");
                  }}
                  onPlayerCreate={onPlayerCreate}
                  onPlayerDelete={onPlayerDelete}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onSendHack={onSendHack}
                />
              ) : null}

              {view === "sheet" && selectedSheet ? (
                <SheetView
                  canOpenHud={isMaster}
                  cromosItems={cromosItems}
                  hudEvents={hudEvents}
                  isMaster={isMaster}
                  onBack={() => setView(isMaster ? "dashboard" : "sheet")}
                  onLogout={logout}
                  onOpenHud={() => setView("hud")}
                  onOpenCromos={() => setView("cromos")}
                  onResourceChange={(resource: ResourceKey, delta: number, allowOverflow?: boolean) => onResourceChange(selectedHandle, resource, delta, allowOverflow)}
                  onResetStats={() => onResetStats(selectedHandle)}
                  onStatChange={(key, delta) => onStatChange(selectedHandle, key, delta)}
                  onSkillChange={(skillName, delta) => onSkillChange(selectedHandle, skillName, delta)}
                  onKnowledgeChange={(knowledgeName, acquired) => onKnowledgeChange(selectedHandle, knowledgeName, acquired)}
                  onReputationChange={(key, delta) => onReputationChange(selectedHandle, key, delta)}
                  onCyberwareInstall={(trackingCode) => onCyberwareInstall(selectedHandle, trackingCode)}
                  onCyberwareRemove={(trackingCode) => onCyberwareRemove(selectedHandle, trackingCode)}
                  onSheetUpdate={(fields) => onSheetUpdate(selectedHandle, fields)}
                  sheet={selectedSheet}
                />
              ) : null}

              {isMaster && view === "hud" ? (
                <HudView
                  hudEvents={hudEvents}
                  sheets={sheets}
                  onBroadcastEvent={onBroadcastEvent}
                  onSendHack={onSendHack}
                  onLogout={logout}
                  onOpenDashboard={() => setView("dashboard")}
                  onOpenSheet={() => setView("sheet")}
                  sheet={selectedSheet}
                />
              ) : null}

              {view === "cromos" ? (
                isMaster ? (
                  <CromosView
                    items={cromosItems}
                    onBack={() => setView("dashboard")}
                    onCreate={onCromosCreate}
                    onUpdate={onCromosUpdate}
                    onDelete={onCromosDelete}
                  />
                ) : (
                  <CromosView
                    items={cromosItems}
                    onBack={() => setView("sheet")}
                    readOnly
                  />
                )
              ) : null}

              {isMaster && view === "abilities" ? (
                <AbilitiesView
                  items={abilitiesItems}
                  sheets={sheets}
                  onBack={() => setView("dashboard")}
                  onCreate={onAbilityCreate}
                  onUpdate={onAbilityUpdate}
                  onDelete={onAbilityDelete}
                  onAssign={onAbilityAssign}
                  onRemove={onAbilityRemove}
                />
              ) : null}
              {!isMaster && view === "hack" && selectedSheet ? (
                <HackTerminal sheet={selectedSheet} onBroadcastEvent={onBroadcastEvent} />
              ) : null}
              {isMaster && view === "acervo" ? (
                <VttAssetsView vttState={vttState} onVttUpdate={setVttState} sheets={sheets} />
              ) : null}
              {view === "map" ? (
                <VttMap
                  isMaster={isMaster}
                  handle={selectedSheet?.handle ?? activeHandle ?? "Mestre"}
                  vttState={vttState}
                  onVttUpdate={setVttState}
                />
              ) : null}

            </main>
          </>
        )}
      </div>
    </div>
  );
}

function NavButton({
  active,
  label,
  hint,
  onClick,
}: Readonly<{
  active: boolean;
  label: string;
  hint: string;
  onClick: () => void;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full px-4 py-2 text-left transition",
        active
          ? "border border-green-300/40 bg-gradient-to-b from-green-950/95 to-green-900/80 text-green-100 shadow-[0_0_18px_rgba(0,255,0,0.18)]"
          : "border border-green-500/15 bg-black/55 text-green-100/75 hover:border-green-300/45 hover:bg-green-950/50",
      ].join(" ")}
    >
      <span className="block text-[10px] uppercase tracking-[0.4em] opacity-70">{label}</span>
      <span className="mt-1 block text-sm font-medium text-green-50">{hint}</span>
    </button>
  );
}
