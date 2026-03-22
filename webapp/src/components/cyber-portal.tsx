"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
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
} from "@/lib/mock-data";

import { CromosView } from "@/components/cromos-view";
import { DashboardView } from "@/components/dashboard-view";
import { HudView } from "@/components/hud-view";
import { LoginView } from "@/components/login-view";
import { SheetView } from "@/components/sheet-view";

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
      window.localStorage.setItem(key, JSON.stringify(value));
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
    const newCurrent = oldR.key === 'cn' ? newDerivation.current : Math.max(0, Math.min(newDerivation.max, oldR.current + maxDiff));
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

  const isLoaded = viewLoaded && selectedLoaded && loginHandleLoaded && activeHandleLoaded && profilesLoaded && sheetsLoaded && hudLoaded && cromosLoaded;

  // --- Cross-tab sync via BroadcastChannel ---
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new BroadcastChannel("mesa-rpg-sync");
    channelRef.current = channel;

    channel.onmessage = (event: MessageEvent) => {
      const msg = event.data;
      switch (msg.type) {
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
                resources: s.resources.map((r) =>
                  r.key === msg.resource
                    ? { ...r, current: Math.max(0, Math.min(r.max, r.current + msg.delta)) }
                    : r,
                ),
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
              return {
                ...s,
                cyberware: newCyberware,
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
              return {
                ...s,
                cyberware: newCyberware,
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
    (handle: string, resource: ResourceKey, delta: number) => {
      updateSheet(handle, (sheet) => ({
        ...sheet,
        resources: sheet.resources.map((r) =>
          r.key === resource
            ? { ...r, current: Math.max(0, Math.min(r.max, r.current + delta)) }
            : r,
        ),
      }));
      broadcast({ type: "resource-change", handle, resource, delta });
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

  // --- Cyberware install/remove ---

  const onCyberwareInstall = useCallback(
    (handle: string, trackingCode: string) => {
      const entry = cromosItems.find((c) => c.trackingCode === trackingCode);
      if (!entry || !IMPLANT_TYPES.has(entry.type)) return;

      updateSheet(handle, (sheet) => {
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
        const vit = sheet.stats.find((s) => s.key === "vit")?.value ?? 0;
        const agi = sheet.stats.find((s) => s.key === "agi")?.value ?? 0;
        const int = sheet.stats.find((s) => s.key === "int")?.value ?? 0;

        return {
          ...sheet,
          cyberware: newCyberware,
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
      updateSheet(handle, (sheet) => {
        const newCyberware = sheet.cyberware.filter((c) => c.trackingCode !== trackingCode);
        if (newCyberware.length === sheet.cyberware.length) return sheet;

        const vit = sheet.stats.find((s) => s.key === "vit")?.value ?? 0;
        const agi = sheet.stats.find((s) => s.key === "agi")?.value ?? 0;
        const int = sheet.stats.find((s) => s.key === "int")?.value ?? 0;

        return {
          ...sheet,
          cyberware: newCyberware,
          resources: getNewResources(sheet.resources, vit, agi, int, sheet.level, newCyberware),
        };
      });
      broadcast({ type: "cyberware-remove", handle, trackingCode });
    },
    [updateSheet, broadcast],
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

  const screenGlitchRef = useScreenGlitch();

  const shellClass = isAuthenticated
    ? "mx-auto flex min-h-dvh max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8"
    : "mx-auto flex min-h-dvh max-w-4xl items-center px-4 py-5 sm:px-6 lg:px-8";

  if (!isLoaded) return null;

  return (
    <div ref={screenGlitchRef} className="screen-grid flicker relative min-h-dvh overflow-hidden">
      {/* Scanline horizontal overlay */}
      <div className="scanline-overlay" />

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
                  <NavButton active={view === "dashboard"} label="GM" hint="dashboard" onClick={() => setView("dashboard")} />
                  <NavButton active={view === "sheet"} label="SHEET" hint="player panel" onClick={() => setView("sheet")} />
                  <NavButton active={view === "hud"} label="HUD" hint="event stream" onClick={() => setView("hud")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                </>
              ) : (
                <>
                  <NavButton active={view === "sheet"} label="SHEET" hint={selectedSheet?.character ?? ""} onClick={() => setView("sheet")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                </>
              )}
            </nav>

            <main className="grid gap-4">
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
                  onResourceChange={(resource, delta) => onResourceChange(selectedHandle, resource, delta)}
                  onResetStats={() => onResetStats(selectedHandle)}
                  onStatChange={(key, delta) => onStatChange(selectedHandle, key, delta)}
                  onSkillChange={(skillName, delta) => onSkillChange(selectedHandle, skillName, delta)}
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
                  onBroadcastEvent={onBroadcastEvent}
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
