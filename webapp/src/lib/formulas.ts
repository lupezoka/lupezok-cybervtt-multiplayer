import { StatKey, BonusTargetKey, CyberImplant, GameResource } from "@/types";

export const BONUS_TARGET_LABELS: Record<BonusTargetKey, string> = {
  vit: "Vitalidade",
  agi: "Agilidade",
  int: "Inteligencia",
  for: "Forca",
  vida: "Vida Maxima",
  sanidade: "Sanidade Maxima",
  pe: "Energia (PE)",
  pc: "Cyberdefesa (PC)",
  pd: "Defesa (PD)",
  "Combate": "Combate",
  "Defesa/Esquiva": "Defesa/Esquiva",
  "Pilotagem": "Pilotagem",
  "Hacking": "Hacking",
  "Atletismo": "Atletismo",
  "Sobrevivencia": "Sobrevivencia",
  "Carisma": "Carisma",
  "Cyberseguranca": "Cyberseguranca",
  "Intimidacao": "Intimidacao",
  "Investigacao": "Investigacao",
  "Percepcao": "Percepcao",
  "Furtividade": "Furtividade",
  "Dronagem": "Dronagem",
  "Enganacao": "Enganacao",
  "Mira": "Mira",
  "Enfermagem": "Enfermagem",
  "Medicina": "Medicina",
  "Politica Corporativa": "Politica Corporativa",
  "Streetwise": "Streetwise",
  "Militar": "Militar",
  "Engenharia": "Engenharia",
  "Tecnologia": "Tecnologia",
  "Historia": "Historia",
  "Cultura": "Cultura",
};

/** Vida max = 30 + VIT * 2 */
export function deriveVidaMax(vit: number): number {
  return 30 + vit * 2;
}

/** Sanidade max = ROUND(5 + (10 + INT) / 2) */
export function deriveSanidadeMax(int: number): number {
  return Math.round(5 + (10 + int) / 2);
}

/** PE max = 10 + INT * 2 */
export function derivePEMax(int: number): number {
  return 10 + int * 2;
}

/** PC max = ROUND(5 + (VIT + INT) / 3) */
export function derivePCMax(vit: number, int: number): number {
  return Math.round(5 + (vit + int) / 3);
}

/** PD max = ROUND(5 + (VIT + AGI) / 3) */
export function derivePDMax(vit: number, agi: number): number {
  return Math.round(5 + (vit + agi) / 3);
}

/** CN max: level 1 = 30, level 2+ = 30 + 15 * (level - 1) */
export function deriveCnMax(level: number): number {
  return level <= 1 ? 30 : 30 + 15 * (level - 1);
}

/** Sweet Spot: level 1 = 20, level 2+ = 20 + 10 * (level - 1) */
export function deriveSweetSpot(level: number): number {
  return level <= 1 ? 20 : 20 + 10 * (level - 1);
}

/** Total de pontos de atributo para o level: level 1 = 16, level 2+ = 13 + 3*level */
export function deriveTotalAttributeBudget(level: number): number {
  return level <= 1 ? 16 : 13 + 3 * level;
}

/** Pontos de atributo disponiveis: budget - SUM */
export function deriveAvailableAttributePoints(level: number, statSum: number): number {
  return Math.max(0, deriveTotalAttributeBudget(level) - statSum);
}

/** Total de pontos de pericia para o level: level 1 = 5, level 2+ = 6 + level */
export function deriveTotalSkillBudget(level: number): number {
  return level <= 1 ? 5 : 6 + level;
}

/** Pontos de pericia disponiveis: budget - SUM */
export function deriveAvailableSkillPoints(level: number, skillSum: number): number {
  return Math.max(0, deriveTotalSkillBudget(level) - skillSum);
}

/** Dice count per skill: level 0 = 0d, levels 1-4 = 1d, level 5 = 2d */
export function deriveSkillDice(skillLevel: number): number {
  if (skillLevel <= 0) return 0;
  if (skillLevel % 5 === 0) return skillLevel / 5 + 1;
  return 1;
}

/** Slots de conhecimento: 1 base + floor(INT / 5) */
export function deriveKnowledgeSlots(int: number): number {
  return 1 + Math.floor(int / 5);
}

/** Bonus textual por atributo (display only) */
export function deriveAttributeBonus(key: StatKey, value: number): string | null {
  switch (key) {
    case "vit": {
      const b = Math.floor(value / 10);
      return b > 0 ? `+${b * 10}% cura` : null;
    }
    case "agi": {
      const b = Math.floor(value / 10);
      return b > 0 ? `+${b} acao extra` : null;
    }
    case "int": {
      const b = Math.floor(value / 5);
      return b > 0 ? `+${b} conhecimento` : null;
    }
    case "for": {
      const b = Math.floor(value / 10);
      return b > 0 ? `+${b}d4 corpo-a-corpo` : null;
    }
  }
}

/** Soma total de CN consumido pelos implantes */
export function sumCyberwareCN(cyberware: CyberImplant[]): number {
  return cyberware.reduce((sum, impl) => sum + impl.cnCost, 0);
}

/** Soma os bônus de implantes para um alvo específico */
export function sumImplantBonus(cyberware: CyberImplant[], target: BonusTargetKey): number {
  return cyberware
    .filter(c => c.bonusType === target)
    .reduce((sum, c) => sum + (c.bonusValue ?? 0), 0);
}

/** Gera array de resources derivados dos atributos (BASE + BÔNUS) + level + cyberware (CN max não recebe bônus) */
export function deriveResources(
  vitBase: number,
  agiBase: number,
  intBase: number,
  level: number,
  cyberware: CyberImplant[],
): GameResource[] {
  const vit = vitBase + sumImplantBonus(cyberware, "vit");
  const agi = agiBase + sumImplantBonus(cyberware, "agi");
  const int = intBase + sumImplantBonus(cyberware, "int");

  const cnMax = deriveCnMax(level);
  const cnUsed = sumCyberwareCN(cyberware);

  return [
    { key: "vida", label: "Vida", current: deriveVidaMax(vit) + sumImplantBonus(cyberware, "vida"), max: deriveVidaMax(vit) + sumImplantBonus(cyberware, "vida") },
    { key: "sanidade", label: "Sanidade", current: deriveSanidadeMax(int) + sumImplantBonus(cyberware, "sanidade"), max: deriveSanidadeMax(int) + sumImplantBonus(cyberware, "sanidade") },
    { key: "pe", label: "Energia (PE)", current: derivePEMax(int) + sumImplantBonus(cyberware, "pe"), max: derivePEMax(int) + sumImplantBonus(cyberware, "pe") },
    { key: "pc", label: "Cyberdefesa (PC)", current: derivePCMax(vitBase, intBase) + sumImplantBonus(cyberware, "pc"), max: derivePCMax(vit, int) + sumImplantBonus(cyberware, "pc") },
    { key: "pd", label: "Defesa (PD)", current: derivePDMax(vitBase, agiBase) + sumImplantBonus(cyberware, "pd"), max: derivePDMax(vit, agi) + sumImplantBonus(cyberware, "pd") },
    { key: "cn", label: "Cap. Neural", current: Math.max(0, cnMax - cnUsed), max: cnMax },
  ];
}
