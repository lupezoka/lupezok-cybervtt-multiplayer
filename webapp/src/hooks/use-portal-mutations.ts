"use client";

import { useCallback, useMemo, useRef, useEffect } from "react";
import { 
  type PlayerSheet, 
  type LoginProfile, 
  type HudEvent, 
  type CromosEntry, 
  type Ability, 
  type StatKey, 
  type ResourceKey, 
  type Reputation, 
  type Tone,
  deriveTotalAttributeBudget,
  deriveAvailableAttributePoints,
  deriveResources,
  deriveTotalSkillBudget,
  deriveSkillDice,
  deriveAvailableSkillPoints,
  deriveSweetSpot,
  createDefaultProfile,
  createDefaultSheet
} from "@/lib/mock-data";

interface UsePortalMutationsProps {
  sheets: PlayerSheet[];
  setSheets: React.Dispatch<React.SetStateAction<PlayerSheet[]>>;
  profiles: LoginProfile[];
  setProfiles: React.Dispatch<React.SetStateAction<LoginProfile[]>>;
  hudEvents: HudEvent[];
  setHudEvents: React.Dispatch<React.SetStateAction<HudEvent[]>>;
  cromosItems: CromosEntry[];
  setCromosItems: React.Dispatch<React.SetStateAction<CromosEntry[]>>;
  abilitiesItems: Ability[];
  setAbilitiesItems: React.Dispatch<React.SetStateAction<Ability[]>>;
  broadcast: (msg: Record<string, unknown>) => void;
}

const IMPLANT_TYPES = new Set(["optico", "protese", "armadura", "neural", "chip"]);

function getNewResources(oldResources: any[], vit: number, agi: number, int: number, level: number, cyberware: any[]): any[] {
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

export function usePortalMutations({
  sheets,
  setSheets,
  profiles,
  setProfiles,
  hudEvents,
  setHudEvents,
  cromosItems,
  setCromosItems,
  abilitiesItems,
  setAbilitiesItems,
  broadcast
}: UsePortalMutationsProps) {
  
  const cromosItemsRef = useRef(cromosItems);
  const abilitiesItemsRef = useRef(abilitiesItems);

  useEffect(() => {
    cromosItemsRef.current = cromosItems;
    abilitiesItemsRef.current = abilitiesItems;
  }, [cromosItems, abilitiesItems]);

  const updateSheet = useCallback((handle: string, updater: (sheet: PlayerSheet) => PlayerSheet) => {
    setSheets((prev) => prev.map((s) => (s.handle === handle ? updater(s) : s)));
  }, [setSheets]);

  const onStatChange = useCallback((handle: string, key: StatKey, delta: number) => {
    updateSheet(handle, (sheet) => {
      const currentSum = sheet.stats.reduce((sum, s) => sum + s.value, 0);
      const budget = deriveTotalAttributeBudget(sheet.level);
      const available = Math.max(0, budget - currentSum);
      const effectiveDelta = delta > 0 ? Math.min(delta, available) : delta;
      if (effectiveDelta === 0) return sheet;

      const newStats = sheet.stats.map((stat) =>
        stat.key === key ? { ...stat, value: Math.max(0, stat.value + effectiveDelta) } : stat
      );
      const vit = newStats.find((s) => s.key === "vit")?.value ?? 0;
      const agi = newStats.find((s) => s.key === "agi")?.value ?? 0;
      const int = newStats.find((s) => s.key === "int")?.value ?? 0;

      return {
        ...sheet,
        stats: newStats,
        availableAttributePoints: deriveAvailableAttributePoints(sheet.level, newStats.reduce((sum, s) => sum + s.value, 0)),
        resources: getNewResources(sheet.resources, vit, agi, int, sheet.level, sheet.cyberware),
      };
    });
    broadcast({ type: "stat-change", handle, key, delta });
  }, [updateSheet, broadcast]);

  const onResourceChange = useCallback((handle: string, resource: ResourceKey, delta: number, allowOverflow: boolean = false) => {
    updateSheet(handle, (sheet) => ({
      ...sheet,
      resources: sheet.resources.map((r) => {
        const newCurrent = allowOverflow ? r.current + delta : Math.min(Math.max(r.max, r.current), r.current + delta);
        return r.key === resource ? { ...r, current: Math.max(0, newCurrent) } : r;
      }),
    }));
    broadcast({ type: "resource-change", handle, resource, delta, allowOverflow });
  }, [updateSheet, broadcast]);

  const onSkillChange = useCallback((handle: string, skillName: string, delta: number) => {
    updateSheet(handle, (sheet) => {
      const skillSum = sheet.skills.reduce((sum, s) => sum + s.level, 0);
      const budget = deriveTotalSkillBudget(sheet.level);
      const available = Math.max(0, budget - skillSum);
      const effectiveDelta = delta > 0 ? Math.min(delta, available) : delta;
      if (effectiveDelta === 0) return sheet;

      const newSkills = sheet.skills.map((skill) =>
        skill.name === skillName
          ? { ...skill, level: Math.max(0, skill.level + effectiveDelta), diceCount: deriveSkillDice(Math.max(0, skill.level + effectiveDelta)) }
          : skill
      );
      return {
        ...sheet,
        skills: newSkills,
        availableSkillPoints: deriveAvailableSkillPoints(sheet.level, newSkills.reduce((sum, s) => sum + s.level, 0)),
      };
    });
    broadcast({ type: "skill-change", handle, skillName, delta });
  }, [updateSheet, broadcast]);

  const onKnowledgeChange = useCallback((handle: string, knowledgeName: string, acquired: boolean) => {
    updateSheet(handle, (sheet) => {
      const intValue = sheet.stats.find(s => s.key === "int")?.value || 0;
      const maxSlots = 1 + Math.floor(intValue / 5);
      const currentCount = sheet.knowledges.filter((k) => k.acquired).length;

      if (acquired && currentCount >= maxSlots) return sheet;

      const newKnowledges = sheet.knowledges.map((k) =>
        k.name === knowledgeName ? { ...k, acquired } : k
      );
      return { ...sheet, knowledges: newKnowledges };
    });
    broadcast({ type: "knowledge-change", handle, knowledgeName, acquired });
  }, [updateSheet, broadcast]);

  const onReputationChange = useCallback((handle: string, key: keyof Reputation, delta: number) => {
    updateSheet(handle, (sheet) => ({
      ...sheet,
      reputation: { ...sheet.reputation, [key]: Math.max(0, sheet.reputation[key] + delta) },
    }));
    broadcast({ type: "reputation-change", handle, key, delta });
  }, [updateSheet, broadcast]);

  const onCyberwareInstall = useCallback((handle: string, trackingCode: string) => {
    const entry = cromosItemsRef.current.find((c) => c.trackingCode === trackingCode);
    if (!entry || !IMPLANT_TYPES.has(entry.type)) return;

    updateSheet(handle, (sheet) => {
      if (sheet.cyberware.some((c) => c.trackingCode === trackingCode)) return sheet;
      const invIndex = sheet.inventory.findIndex(i => i.trackingCode === trackingCode);
      if (invIndex === -1) return sheet;

      const implant = {
        trackingCode: entry.trackingCode,
        type: entry.type as any,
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
      if (newInventory[invIndex].quantity > 1) {
        newInventory[invIndex] = { ...newInventory[invIndex], quantity: newInventory[invIndex].quantity - 1 };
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
    broadcast({ type: "cyberware-install", handle, trackingCode, implant: entry });
  }, [updateSheet, broadcast]);

  const onCyberwareRemove = useCallback((handle: string, trackingCode: string) => {
    let returnedItem: any = null;
    updateSheet(handle, (sheet) => {
      const targetImplant = sheet.cyberware.find((c) => c.trackingCode === trackingCode);
      if (!targetImplant) return sheet;

      const newCyberware = sheet.cyberware.filter((c) => c.trackingCode !== trackingCode);
      const entry = cromosItemsRef.current.find((c) => c.trackingCode === trackingCode);
      if (entry) {
        returnedItem = { ...entry, quantity: 1 };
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
  }, [updateSheet, broadcast]);

  const onCreditsChange = useCallback((handle: string, delta: number) => {
    updateSheet(handle, (sheet) => ({
      ...sheet,
      credits: Math.max(0, sheet.credits + delta),
    }));
    broadcast({ type: "credits-change", handle, delta });
  }, [updateSheet, broadcast]);

  const onInventoryAddItem = useCallback((handle: string, item: CromosEntry, quantity: number = 1) => {
    updateSheet(handle, (sheet) => {
      const existingIndex = sheet.inventory.findIndex(i => i.trackingCode === item.trackingCode);
      const newInventory = [...sheet.inventory];
      if (existingIndex >= 0) {
        newInventory[existingIndex] = { ...newInventory[existingIndex], quantity: newInventory[existingIndex].quantity + quantity };
      } else {
        newInventory.push({
          trackingCode: item.trackingCode,
          value: item.price,
          name: item.name,
          manufacturer: item.manufacturer,
          description: item.description,
          classification: item.classification,
          quantity: quantity
        });
      }
      return { ...sheet, inventory: newInventory };
    });
    broadcast({ type: "inventory-add", handle, item, quantity });
  }, [updateSheet, broadcast]);

  const onInventoryRemoveItem = useCallback((handle: string, trackingCode: string, quantity: number = 1) => {
    updateSheet(handle, (sheet) => {
      const existingIndex = sheet.inventory.findIndex(i => i.trackingCode === trackingCode);
      if (existingIndex === -1) return sheet;
      
      const newInventory = [...sheet.inventory];
      const item = newInventory[existingIndex];
      if (item.quantity > quantity) {
        newInventory[existingIndex] = { ...item, quantity: item.quantity - quantity };
      } else {
        newInventory.splice(existingIndex, 1);
      }
      return { ...sheet, inventory: newInventory };
    });
    broadcast({ type: "inventory-remove", handle, trackingCode, quantity });
  }, [updateSheet, broadcast]);

  const onSheetUpdate = useCallback((handle: string, fields: Partial<PlayerSheet>) => {
    updateSheet(handle, (sheet) => {
      const updated = { ...sheet, ...fields };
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
  }, [updateSheet, broadcast]);

  const onPlayerCreate = useCallback((handle: string, password: string, character: string, role: string, tone: Tone) => {
    const profile = createDefaultProfile(handle, password, character, tone);
    const sheet = createDefaultSheet(handle, character, role, tone);
    setProfiles((prev) => [...prev, profile]);
    setSheets((prev) => [...prev, sheet]);
    broadcast({ type: "player-create", profile, sheet });
  }, [setProfiles, setSheets, broadcast]);

  const onBroadcastEvent = useCallback((title: string, detail: string) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const tones = ["cyan", "lime", "magenta", "amber"] as const;
    const tone = tones[Math.floor(Math.random() * tones.length)];
    const event: HudEvent = { time, title, detail, tone };
    setHudEvents((prev) => [event, ...prev]);
    broadcast({ type: "broadcast-event", event });
  }, [setHudEvents, broadcast]);

  const onResetStats = useCallback((handle: string) => {
    updateSheet(handle, (sheet) => ({
      ...sheet,
      stats: sheet.stats.map((s) => ({ ...s, value: 1 })),
      availableAttributePoints: deriveAvailableAttributePoints(sheet.level, 4),
      resources: deriveResources(1, 1, 1, sheet.level, sheet.cyberware),
    }));
    broadcast({ type: "reset-stats", handle });
  }, [updateSheet, broadcast]);

  const onPlayerDelete = useCallback((handle: string) => {
    setProfiles((prev) => prev.filter((p) => p.handle !== handle));
    setSheets((prev) => prev.filter((s) => s.handle !== handle));
    broadcast({ type: "player-delete", handle });
  }, [setProfiles, setSheets, broadcast]);

  const onCromosCreate = useCallback((item: CromosEntry) => {
    setCromosItems((prev) => [...prev, item]);
    broadcast({ type: "cromos-create", item });
  }, [setCromosItems, broadcast]);

  const onCromosUpdate = useCallback((trackingCode: string, fields: Partial<CromosEntry>) => {
    setCromosItems((prev) => prev.map((c) => (c.trackingCode === trackingCode ? { ...c, ...fields } : c)));
    broadcast({ type: "cromos-update", trackingCode, fields });
  }, [setCromosItems, broadcast]);

  const onCromosDelete = useCallback((trackingCode: string) => {
    setCromosItems((prev) => prev.filter((c) => c.trackingCode !== trackingCode));
    broadcast({ type: "cromos-delete", trackingCode });
  }, [setCromosItems, broadcast]);

  const onAbilityCreate = useCallback((ability: Ability) => {
    setAbilitiesItems((prev) => [...prev, ability]);
    broadcast({ type: "ability-create", ability });
  }, [setAbilitiesItems, broadcast]);

  const onAbilityUpdate = useCallback((id: string, fields: Partial<Ability>) => {
    setAbilitiesItems((prev) => prev.map((a) => (a.id === id ? { ...a, ...fields } : a)));
    broadcast({ type: "ability-update", id, fields });
  }, [setAbilitiesItems, broadcast]);

  const onAbilityDelete = useCallback((id: string) => {
    setAbilitiesItems((prev) => prev.filter((a) => a.id !== id));
    broadcast({ type: "ability-delete", id });
  }, [setAbilitiesItems, broadcast]);

  const onAbilityAssign = useCallback((handle: string, abilityId: string) => {
    const ability = abilitiesItemsRef.current.find((a) => a.id === abilityId);
    if (!ability) return;
    updateSheet(handle, (sheet) => {
      if (sheet.abilities.some((a) => a.id === abilityId)) return sheet;
      return { ...sheet, abilities: [...sheet.abilities, ability] };
    });
    broadcast({ type: "ability-assign", handle, abilityId });
  }, [updateSheet, broadcast]);

  const onAbilityRemove = useCallback((handle: string, abilityId: string) => {
    updateSheet(handle, (sheet) => ({
      ...sheet,
      abilities: sheet.abilities.filter((a) => a.id !== abilityId),
    }));
    broadcast({ type: "ability-remove", handle, abilityId });
  }, [updateSheet, broadcast]);

  const onSendHack = useCallback((targetHandle: string, message: string) => {
    broadcast({ type: "trigger-hack", targetHandle, message });
  }, [broadcast]);

  const onProfileUpdate = useCallback((handle: string, fields: Partial<LoginProfile>) => {
    setProfiles((prev) => prev.map((p) => (p.handle === handle ? { ...p, ...fields } : p)));
    broadcast({ type: "profile-update", handle, fields });
  }, [setProfiles, broadcast]);

  return useMemo(() => ({
    onStatChange,
    onResourceChange,
    onResetStats,
    onSkillChange,
    onKnowledgeChange,
    onReputationChange,
    onCyberwareInstall,
    onCyberwareRemove,
    onSheetUpdate,
    onPlayerCreate,
    onPlayerDelete,
    onCromosCreate,
    onCromosUpdate,
    onCromosDelete,
    onAbilityCreate,
    onAbilityUpdate,
    onAbilityDelete,
    onAbilityAssign,
    onAbilityRemove,
    onBroadcastEvent,
    onSendHack,
    onCreditsChange,
    onInventoryAddItem,
    onInventoryRemoveItem,
    onProfileUpdate,
    updateSheet,
  }), [
    onStatChange,
    onResourceChange,
    onResetStats,
    onSkillChange,
    onKnowledgeChange,
    onReputationChange,
    onCyberwareInstall,
    onCyberwareRemove,
    onSheetUpdate,
    onPlayerCreate,
    onPlayerDelete,
    onCromosCreate,
    onCromosUpdate,
    onCromosDelete,
    onAbilityCreate,
    onAbilityUpdate,
    onAbilityDelete,
    onAbilityAssign,
    onAbilityRemove,
    onBroadcastEvent,
    onSendHack,
    onCreditsChange,
    onInventoryAddItem,
    onInventoryRemoveItem,
    onProfileUpdate,
    updateSheet,
  ]);
}
