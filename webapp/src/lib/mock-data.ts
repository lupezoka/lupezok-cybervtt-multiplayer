export type PortalView = "login" | "dashboard" | "sheet" | "hud" | "cromos" | "abilities" | "hack" | "map" | "acervo";

export type Tone = "cyan" | "lime" | "magenta" | "amber";

export type Metric = {
  label: string;
  value: string;
  detail: string;
  tone: Tone;
};

export type LoginProfile = {
  handle: string;
  label: string;
  access: string;
  password: string;
  routeHint: string;
  tone: Tone;
  role: "master" | "player";
};

export type StatKey = "vit" | "agi" | "int" | "for";

export type ResourceKey = "vida" | "sanidade" | "pe" | "pc" | "pd" | "cn";

export type GameResource = {
  key: ResourceKey;
  label: string;
  current: number;
  max: number;
};

export type Reputation = {
  corp: number;
  rua: number;
  net: number;
  militar: number;
};

export type Skill = {
  name: string;
  level: number;
  diceCount: number;
};

export type Knowledge = {
  name: string;
  acquired: boolean;
};

export type ImplantType = "optico" | "protese" | "armadura" | "neural" | "chip";

export type CromosClassification = "PADRAO" | "COMERCIAL" | "MILITAR" | "SECRETO";

export type BonusTargetKey =
  | "vit" | "agi" | "int" | "for"
  | "vida" | "sanidade" | "pe" | "pc" | "pd"
  | "Combate" | "Defesa/Esquiva" | "Pilotagem" | "Hacking" | "Atletismo" 
  | "Sobrevivencia" | "Carisma" | "Cyberseguranca" | "Intimidacao" 
  | "Investigacao" | "Percepcao" | "Furtividade" | "Dronagem" 
  | "Enganacao" | "Mira" | "Enfermagem"
  | "Medicina" | "Politica Corporativa" | "Streetwise" | "Militar" 
  | "Engenharia" | "Tecnologia" | "Historia" | "Cultura";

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

export type CyberImplant = {
  trackingCode: string;
  type: ImplantType;
  cnCost: number;
  name: string;
  manufacturer?: string;
  description: string;
  bonusType: BonusTargetKey | null;
  bonusValue: number;
  classification: CromosClassification;
};

export type InventoryItem = {
  trackingCode: string;
  value: number;
  name: string;
  manufacturer?: string;
  description: string;
  quantity: number;
  classification: CromosClassification;
};

export type Ability = {
  id: string;
  name: string;
  type: "passiva" | "ativa";
  peCost: number;
  description: string;
};

export type CromosType = "optico" | "protese" | "armadura" | "neural" | "chip" | "arma" | "util";

export type CromosEntry = {
  trackingCode: string;
  type: CromosType;
  name: string;
  manufacturer: string;
  cnCost: number;
  description: string;
  bonusType: BonusTargetKey | null;
  bonusValue: number;
  classification: CromosClassification;
  price: number;
  serial: string;
};

export type PlayerSheet = {
  handle: string;
  character: string;
  role: string;
  status: string;
  tone: Tone;
  age: number;
  origin: string;
  level: number;
  reputation: Reputation;
  resources: GameResource[];
  sweetSpot: number;
  stats: Array<{
    key: StatKey;
    label: string;
    value: number;
  }>;
  availableAttributePoints: number;
  skills: Skill[];
  knowledges: Knowledge[];
  availableSkillPoints: number;
  cyberware: CyberImplant[];
  inventory: InventoryItem[];
  credits: number;
  abilities: Ability[];
  notes: string[];
  prompt: string;
};

export type HudEvent = {
  time: string;
  title: string;
  detail: string;
  tone: Tone;
};

export type CommandCard = {
  title: string;
  detail: string;
  tone: Tone;
};

// ---------------------------------------------------------------------------
// Derivation functions — formulas from the original Google Sheets system
// ---------------------------------------------------------------------------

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

  const cnMax = deriveCnMax(level); // CN max baseia-se só no level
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

// ---------------------------------------------------------------------------
// Campaign data
// ---------------------------------------------------------------------------

export const campaign = {
  name: "NEURAL LINK",
  tagline: "Mesa cyberpunk em modo controle total.",
  mission: "Nightfall Protocol",
  location: "Distrito 12 / Camada subterranea",
  status: "Mesa ativa",
  uptime: "02h 18m",
  threat: "Elevado",
  session: "Sessao 07",
};

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const defaultKnowledges: Knowledge[] = [
  { name: "Medicina", acquired: false },
  { name: "Politica Corporativa", acquired: false },
  { name: "Streetwise", acquired: false },
  { name: "Militar", acquired: false },
  { name: "Engenharia", acquired: false },
  { name: "Tecnologia", acquired: false },
  { name: "Historia", acquired: false },
  { name: "Cultura", acquired: false },
];

function makeSkills(overrides: Record<string, number> = {}): Skill[] {
  const all = [
    "Combate", "Defesa/Esquiva", "Pilotagem", "Hacking",
    "Atletismo", "Sobrevivencia", "Carisma", "Cyberseguranca",
    "Intimidacao", "Investigacao", "Percepcao", "Furtividade",
    "Dronagem", "Enganacao", "Mira", "Enfermagem",
  ];
  return all.map((name) => {
    const level = overrides[name] ?? 0;
    return { name, level, diceCount: deriveSkillDice(level) };
  });
}

// ---------------------------------------------------------------------------
// CROMOS Database — catalogo completo de implantes, armas e utilidades
// ---------------------------------------------------------------------------

export const cromosDatabase: CromosEntry[] = [
  // --- OPTICOS (4) ---
  { trackingCode: "opt.p1", type: "optico", name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", cnCost: 1, description: "Sensores opticos basicos. Enxergue o mundo como ele e.", bonusType: null, bonusValue: 0, classification: "PADRAO", price: 800, serial: "NL-2084-0A01" },
  { trackingCode: "opt.c1", type: "optico", name: "Hawk.eye v2", manufacturer: "Mitsutaka.Corp", cnCost: 3, description: "Zoom optico 8x com estabilizacao neural. +1 Mira.", bonusType: "Mira", bonusValue: 1, classification: "COMERCIAL", price: 3500, serial: "NL-2084-0A02" },
  { trackingCode: "opt.c2", type: "optico", name: "Thermal.scan v1", manufacturer: "Nacional.Militec", cnCost: 4, description: "Visao termica integrada. Detecta assinaturas de calor ate 200m.", bonusType: "Percepcao", bonusValue: 1, classification: "COMERCIAL", price: 5000, serial: "NL-2084-0A03" },
  { trackingCode: "opt.s1", type: "optico", name: "Ghost.iris v1", manufacturer: "Nacional.Militec", cnCost: 8, description: "Iris adaptativa com modo stealth e visao multiespectral.", bonusType: "Percepcao", bonusValue: 2, classification: "SECRETO", price: 18000, serial: "NL-2084-0A04" }, // FIXME: Tinha +1 Furtividade, quebrado em apenas Percepcao por limitação atual do model (1 bônus).

  // --- PROTESES (5) ---
  { trackingCode: "prot.c1", type: "protese", name: "Titannium.Arm v1", manufacturer: "Nacional.Militec", cnCost: 5, description: "Protese de titanio Nacional.Militec. Forca bruta em forma de membro.", bonusType: "for", bonusValue: 3, classification: "COMERCIAL", price: 8000, serial: "NL-2084-1B01" },
  { trackingCode: "prot.c2", type: "protese", name: "Micro Actuator", manufacturer: "SynthCorp", cnCost: 3, description: "Micro servos musculares para movimentos silenciosos.", bonusType: "Furtividade", bonusValue: 2, classification: "COMERCIAL", price: 4000, serial: "NL-2084-1B02" },
  { trackingCode: "prot.c3", type: "protese", name: "Reflex.Tendons v1", manufacturer: "BioForge", cnCost: 4, description: "Tendoes sinteticos de resposta rapida. Reflexos aumentados.", bonusType: "agi", bonusValue: 2, classification: "COMERCIAL", price: 6000, serial: "NL-2084-1B03" },
  { trackingCode: "prot.m1", type: "protese", name: "Gorilla.Arms v1", manufacturer: "Nacional.Militec", cnCost: 7, description: "Bracos de combate pesado com servos hidraulicos. Esmaga concreto.", bonusType: "for", bonusValue: 5, classification: "MILITAR", price: 15000, serial: "NL-2084-1B04" },
  { trackingCode: "prot.c4", type: "protese", name: "Carbon.Legs v1", manufacturer: "BioForge", cnCost: 5, description: "Pernas de fibra de carbono. Saltos de ate 6m.", bonusType: "Atletismo", bonusValue: 2, classification: "COMERCIAL", price: 7500, serial: "NL-2084-1B05" },

  // --- ARMADURAS (4) ---
  { trackingCode: "armour.c1", type: "armadura", name: "Dermashield v1", manufacturer: "SynthCorp", cnCost: 5, description: "Camadas sinteticas de protecao sob a pele.", bonusType: "pd", bonusValue: 1, classification: "COMERCIAL", price: 5000, serial: "NL-2084-2C01" },
  { trackingCode: "armour.c2", type: "armadura", name: "Arc Filter", manufacturer: "Nacional.Militec", cnCost: 8, description: "Blindagem contra pulsos eletromagneticos.", bonusType: "pc", bonusValue: 2, classification: "COMERCIAL", price: 9000, serial: "NL-2084-2C02" },
  { trackingCode: "armour.m1", type: "armadura", name: "Sub.Dermal Plate", manufacturer: "Nacional.Militec", cnCost: 6, description: "Placas subdermais de grau militar. Resistencia balistica.", bonusType: "pd", bonusValue: 2, classification: "MILITAR", price: 12000, serial: "NL-2084-2C03" },
  { trackingCode: "armour.s1", type: "armadura", name: "Reactive.Layer v1", manufacturer: "Nacional.Militec", cnCost: 10, description: "Armadura reativa que endurece no impacto. Tecnologia classificada.", bonusType: "pd", bonusValue: 3, classification: "SECRETO", price: 25000, serial: "NL-2084-2C04" },

  // --- NEURAIS (6) ---
  { trackingCode: "neural.s1", type: "neural", name: "Sandevisk v0.92", manufacturer: "Nacional.Militec", cnCost: 15, description: "RAM Neural Secreta. Dilatacao temporal subjetiva.", bonusType: "agi", bonusValue: 10, classification: "SECRETO", price: 50000, serial: "NL-2084-3D01" },
  { trackingCode: "neural.s2", type: "neural", name: "Covert Mesh", manufacturer: "SynthCorp", cnCost: 12, description: "Malha neural de camuflagem eletromagnetica.", bonusType: "Furtividade", bonusValue: 3, classification: "SECRETO", price: 35000, serial: "NL-2084-3D02" },
  { trackingCode: "neural.c1", type: "neural", name: "Signal Bloom", manufacturer: "Mitsutaka.Corp", cnCost: 8, description: "Amplificador de sinais para analise em tempo real.", bonusType: "Hacking", bonusValue: 2, classification: "COMERCIAL", price: 12000, serial: "NL-2084-3D03" },
  { trackingCode: "neural.c2", type: "neural", name: "Neon Spine", manufacturer: "BioForge", cnCost: 10, description: "Coluna neural com buffer de emergencia.", bonusType: "Enfermagem", bonusValue: 2, classification: "COMERCIAL", price: 18000, serial: "NL-2084-3D04" },
  { trackingCode: "neural.c3", type: "neural", name: "Synapse.Boost v1", manufacturer: "Mitsutaka.Corp", cnCost: 6, description: "Booster sinaptico. Processamento cerebral acelerado.", bonusType: "int", bonusValue: 2, classification: "COMERCIAL", price: 8000, serial: "NL-2084-3D05" },
  { trackingCode: "neural.p1", type: "neural", name: "Memory.Bank v1", manufacturer: "Mitsutaka.Corp", cnCost: 2, description: "Banco de memoria expandido. Armazena ate 2Tb de dados.", bonusType: "Investigacao", bonusValue: 1, classification: "PADRAO", price: 2000, serial: "NL-2084-3D06" },

  // --- CHIPS (7) ---
  { trackingCode: "chip.c1", type: "chip", name: "Karatec v1", manufacturer: "Mitsutaka.Corp", cnCost: 2, description: "Skill chip. Faixa Preta em 2Gb.", bonusType: "Combate", bonusValue: 1, classification: "COMERCIAL", price: 3000, serial: "NL-2084-4E01" },
  { trackingCode: "chip.c2", type: "chip", name: "Auditory Spike", manufacturer: "SynthCorp", cnCost: 2, description: "Amplificador auditivo de frequencia expandida.", bonusType: "Percepcao", bonusValue: 1, classification: "COMERCIAL", price: 2500, serial: "NL-2084-4E02" },
  { trackingCode: "chip.c3", type: "chip", name: "Cipher Mind", manufacturer: "Mitsutaka.Corp", cnCost: 4, description: "Co-processador criptografico integrado.", bonusType: "Cyberseguranca", bonusValue: 2, classification: "COMERCIAL", price: 6000, serial: "NL-2084-4E03" },
  { trackingCode: "chip.c4", type: "chip", name: "Echo Filter", manufacturer: "SynthCorp", cnCost: 3, description: "Filtro de ruido neural para foco em dados.", bonusType: "Investigacao", bonusValue: 1, classification: "COMERCIAL", price: 4000, serial: "NL-2084-4E04" },
  { trackingCode: "chip.c5", type: "chip", name: "Ghost Cache", manufacturer: "SynthCorp", cnCost: 5, description: "Memoria volatil para dados sensiveis.", bonusType: "Cyberseguranca", bonusValue: 1, classification: "COMERCIAL", price: 7000, serial: "NL-2084-4E05" },
  { trackingCode: "chip.p1", type: "chip", name: "Linguist.Mod v1", manufacturer: "Mitsutaka.Corp", cnCost: 1, description: "Modulo de traducao simultanea. 14 idiomas.", bonusType: "Carisma", bonusValue: 1, classification: "PADRAO", price: 1500, serial: "NL-2084-4E06" },
  { trackingCode: "chip.c6", type: "chip", name: "Skill.Wire v1", manufacturer: "BioForge", cnCost: 3, description: "Interface de download de habilidades motoras.", bonusType: "Atletismo", bonusValue: 1, classification: "COMERCIAL", price: 4500, serial: "NL-2084-4E07" },

  // --- ARMAS (7) ---
  { trackingCode: "iagun.s1", type: "arma", name: "Redected", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola-tec automatica tipo glock. 1d12+INT. +1 Mira.", bonusType: "Mira", bonusValue: 1, classification: "SECRETO", price: 20000, serial: "NL-2084-5F01" },
  { trackingCode: "gun.c1", type: "arma", name: "Coltec", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola-tec classica tipo colt. 1d4+AGI/FOR.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 1000, serial: "NL-2084-5F02" },
  { trackingCode: "kata.c1", type: "arma", name: "Samurai", manufacturer: "Artesanal", cnCost: 0, description: "Katana tradicional de aco temperado. 1d4+AGI/FOR.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 1000, serial: "NL-2084-5F03" },
  { trackingCode: "knife.c1", type: "arma", name: "Signal Knife", manufacturer: "SynthCorp", cnCost: 0, description: "Faca tatica com disruptor de sinal. 1d4+FOR.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 800, serial: "NL-2084-5F04" },
  { trackingCode: "gun.c2", type: "arma", name: "Shotblast v1", manufacturer: "Nacional.Militec", cnCost: 0, description: "Escopeta tatica de curto alcance. 2d6+FOR. Spread.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 2500, serial: "NL-2084-5F05" },
  { trackingCode: "gun.m1", type: "arma", name: "Railpistol v1", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola de trilho magnetico. 2d8+INT. Perfura armadura.", bonusType: null, bonusValue: 0, classification: "MILITAR", price: 8000, serial: "NL-2084-5F06" },
  { trackingCode: "kata.m1", type: "arma", name: "Mono.Blade", manufacturer: "Mitsutaka.Corp", cnCost: 0, description: "Lamina monomolecular. 2d6+AGI. Ignora armadura leve.", bonusType: null, bonusValue: 0, classification: "MILITAR", price: 5000, serial: "NL-2084-5F07" },

  // --- UTILIDADES (8) ---
  { trackingCode: "tool.c1", type: "util", name: "Lockpick Set", manufacturer: "SynthCorp", cnCost: 0, description: "Kit de arrombamento eletronico multi-freq.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 500, serial: "NL-2084-6G01" },
  { trackingCode: "tac.c1", type: "util", name: "Smoke Shard", manufacturer: "Nacional.Militec", cnCost: 0, description: "Granada de fumaca compacta. Raio 5m.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 300, serial: "NL-2084-6G02" },
  { trackingCode: "com.c1", type: "util", name: "Comlink", manufacturer: "Mitsutaka.Corp", cnCost: 0, description: "Comunicador criptografado de curto alcance.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 200, serial: "NL-2084-6G03" },
  { trackingCode: "scan.c1", type: "util", name: "Scanner", manufacturer: "Mitsutaka.Corp", cnCost: 0, description: "Scanner de frequencias e sinais eletromagneticos.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 2000, serial: "NL-2084-6G04" },
  { trackingCode: "med.c1", type: "util", name: "Med Patch", manufacturer: "BioForge", cnCost: 0, description: "Adesivo de cura rapida com nanobots. Restaura 1d6 Vida.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 600, serial: "NL-2084-6G05" },
  { trackingCode: "flash.c1", type: "util", name: "Flash Drive", manufacturer: "Mitsutaka.Corp", cnCost: 0, description: "Armazenamento portatil criptografado. 4Tb.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 100, serial: "NL-2084-6G06" },
  { trackingCode: "patch.c1", type: "util", name: "Patch Kit", manufacturer: "BioForge", cnCost: 0, description: "Kit de reparo para hardware e firmware.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 400, serial: "NL-2084-6G07" },
  { trackingCode: "tape.c1", type: "util", name: "Signal Tape", manufacturer: "SynthCorp", cnCost: 0, description: "Fita de interferencia de sinal. Uso unico.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 150, serial: "NL-2084-6G08" },
];

// ---------------------------------------------------------------------------
// ABILITIES Database — catalogo de habilidades do Mestre
// ---------------------------------------------------------------------------

export const abilitiesDatabase: Ability[] = [
  { id: "ab-1", name: "Reflexo de Rua", type: "passiva", peCost: 0, description: "Reage primeiro em emboscadas urbanas. +1 em iniciativa." },
  { id: "ab-2", name: "Overdrive Neural", type: "ativa", peCost: 4, description: "Acelera processamento neural por 1 rodada. Dobra acoes." },
  { id: "ab-3", name: "Sombra Urbana", type: "passiva", peCost: 0, description: "Bonus de camuflagem em ambientes urbanos noturnos." },
  { id: "ab-4", name: "Flash Step", type: "ativa", peCost: 3, description: "Movimento instantaneo de ate 10m. Ignora ataques de oportunidade." },
  { id: "ab-5", name: "Analise de Padroes", type: "passiva", peCost: 0, description: "Detecta anomalias em fluxos de dados automaticamente." },
  { id: "ab-6", name: "Pulse Scan", type: "ativa", peCost: 5, description: "Varre todas as frequencias num raio de 50m. Revela dispositivos ocultos." },
  { id: "ab-7", name: "Campo de Suporte", type: "passiva", peCost: 0, description: "Aliados adjacentes recebem +1 em defesa." },
  { id: "ab-8", name: "Neon Burst", type: "ativa", peCost: 6, description: "Libera pulso eletromagnetico. Causa 2d6 de dano em area." },
];

// ---------------------------------------------------------------------------
// Metrics & profiles
// ---------------------------------------------------------------------------

export const campaignMetrics: Metric[] = [
  {
    label: "Jogadores online",
    value: "04",
    detail: "1 mestre + 3 ativos",
    tone: "cyan",
  },
  {
    label: "Sinal da mesa",
    value: "94%",
    detail: "sincronizado e estavel",
    tone: "lime",
  },
  {
    label: "Alertas pendentes",
    value: "02",
    detail: "HUD pronta para disparo",
    tone: "magenta",
  },
  {
    label: "Fonte de dados",
    value: "Mock",
    detail: "pipeline local do MVP",
    tone: "amber",
  },
];

export const loginProfiles: LoginProfile[] = [
  {
    handle: "mestre",
    label: "Command console",
    access: "GM / full control",
    password: "123",
    routeHint: "abre dashboard e HUD",
    tone: "magenta",
    role: "master",
  },
  {
    handle: "pacheco",
    label: "Operador tatico",
    access: "Player / ficha dedicada",
    password: "111",
    routeHint: "abre ficha do pacheco",
    tone: "cyan",
    role: "player",
  },
  {
    handle: "dante",
    label: "Recon ghost",
    access: "Player / ficha dedicada",
    password: "222",
    routeHint: "abre ficha do dante",
    tone: "lime",
    role: "player",
  },
  {
    handle: "emmy",
    label: "Data runner",
    access: "Player / ficha dedicada",
    password: "333",
    routeHint: "abre ficha da emmy",
    tone: "amber",
    role: "player",
  },
  {
    handle: "xuxu",
    label: "Support rupture",
    access: "Player / ficha dedicada",
    password: "444",
    routeHint: "abre ficha da xuxu",
    tone: "magenta",
    role: "player",
  },
];

// ---------------------------------------------------------------------------
// Player sheets — values derived from formulas
// ---------------------------------------------------------------------------

const pachecoCyberware: CyberImplant[] = [
  { trackingCode: "opt.p1", type: "optico", cnCost: 1, name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", description: "Sensores opticos Mitsutaka.Corp. Enxergue o mundo.", bonusType: null, bonusValue: 0, classification: "PADRAO" },
  { trackingCode: "prot.c1", type: "protese", cnCost: 5, name: "Titannium.Arm v1", manufacturer: "Nacional.Militec", description: "Protese de titanio Nacional.Militec.", bonusType: "for", bonusValue: 3, classification: "COMERCIAL" },
  { trackingCode: "armour.c1", type: "armadura", cnCost: 5, name: "Dermashield v1", manufacturer: "SynthCorp", description: "Camadas sinteticas sob a pele.", bonusType: "pd", bonusValue: 1, classification: "COMERCIAL" },
  { trackingCode: "neural.s1", type: "neural", cnCost: 15, name: "Sandevisk v0.92", manufacturer: "Nacional.Militec", description: "RAM Neural Secreta. Dilatacao temporal subjetiva.", bonusType: "agi", bonusValue: 10, classification: "SECRETO" },
  { trackingCode: "chip.c1", type: "chip", cnCost: 2, name: "Karatec v1", manufacturer: "Mitsutaka.Corp", description: "Skill chip. Faixa Preta em 2Gb.", bonusType: "Combate", bonusValue: 1, classification: "COMERCIAL" },
];

const danteCyberware: CyberImplant[] = [
  { trackingCode: "opt.p1", type: "optico", cnCost: 1, name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", description: "Sensores opticos Mitsutaka.Corp.", bonusType: null, bonusValue: 0, classification: "PADRAO" },
  { trackingCode: "chip.c2", type: "chip", cnCost: 2, name: "Auditory Spike", manufacturer: "SynthCorp", description: "Amplificador auditivo de frequencia expandida.", bonusType: "Percepcao", bonusValue: 1, classification: "COMERCIAL" },
  { trackingCode: "prot.c2", type: "protese", cnCost: 3, name: "Micro Actuator", manufacturer: "SynthCorp", description: "Micro servos musculares para movimentos silenciosos.", bonusType: "Furtividade", bonusValue: 2, classification: "COMERCIAL" },
  { trackingCode: "neural.s2", type: "neural", cnCost: 12, name: "Covert Mesh", manufacturer: "SynthCorp", description: "Malha neural de camuflagem eletromagnetica.", bonusType: "Furtividade", bonusValue: 3, classification: "SECRETO" },
];

const emmyCyberware: CyberImplant[] = [
  { trackingCode: "opt.p1", type: "optico", cnCost: 1, name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", description: "Sensores opticos Mitsutaka.Corp.", bonusType: null, bonusValue: 0, classification: "PADRAO" },
  { trackingCode: "neural.c1", type: "neural", cnCost: 8, name: "Signal Bloom", manufacturer: "Mitsutaka.Corp", description: "Amplificador de sinais para analise em tempo real.", bonusType: "Hacking", bonusValue: 2, classification: "COMERCIAL" },
  { trackingCode: "chip.c3", type: "chip", cnCost: 4, name: "Cipher Mind", manufacturer: "Mitsutaka.Corp", description: "Co-processador criptografico integrado.", bonusType: "Cyberseguranca", bonusValue: 2, classification: "COMERCIAL" },
  { trackingCode: "chip.c4", type: "chip", cnCost: 3, name: "Echo Filter", manufacturer: "SynthCorp", description: "Filtro de ruido neural para foco em dados.", bonusType: "Investigacao", bonusValue: 1, classification: "COMERCIAL" },
];

const xuxuCyberware: CyberImplant[] = [
  { trackingCode: "opt.p1", type: "optico", cnCost: 1, name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", description: "Sensores opticos Mitsutaka.Corp.", bonusType: null, bonusValue: 0, classification: "PADRAO" },
  { trackingCode: "neural.c2", type: "neural", cnCost: 10, name: "Neon Spine", manufacturer: "BioForge", description: "Coluna neural com buffer de emergencia.", bonusType: "Enfermagem", bonusValue: 2, classification: "COMERCIAL" },
  { trackingCode: "chip.c5", type: "chip", cnCost: 5, name: "Ghost Cache", manufacturer: "SynthCorp", description: "Memoria volatil para dados sensiveis.", bonusType: "Cyberseguranca", bonusValue: 1, classification: "COMERCIAL" },
  { trackingCode: "armour.c2", type: "armadura", cnCost: 8, name: "Arc Filter", manufacturer: "Nacional.Militec", description: "Blindagem contra pulsos eletromagneticos.", bonusType: "pc", bonusValue: 2, classification: "COMERCIAL" },
];

// Stats: Pacheco VIT=7 AGI=6 INT=5 FOR=4 (sum=22, level 3 budget=22)
// Stats: Dante  VIT=4 AGI=7 INT=5 FOR=3 (sum=19, level 2 budget=19)
// Stats: Emmy   VIT=3 AGI=4 INT=8 FOR=4 (sum=19, level 2 budget=19)
// Stats: Xuxu   VIT=5 AGI=5 INT=6 FOR=3 (sum=19, level 2 budget=19)

export const playerSheets: PlayerSheet[] = [
  {
    handle: "pacheco",
    character: "Pacheco // Ghostline",
    role: "Fixer de portos e contrabando digital",
    status: "Camuflagem parcial",
    tone: "cyan",
    age: 27,
    origin: "Street",
    level: 3,
    reputation: { corp: 0, rua: 2, net: 1, militar: 0 },
    // Vida=44, San=13, PE=20, PC=9, PD=9, CN max=60, used=28, current=32
    resources: deriveResources(7, 6, 5, 3, pachecoCyberware),
    sweetSpot: deriveSweetSpot(3), // 40
    stats: [
      { key: "vit", label: "Vitalidade", value: 7 },
      { key: "agi", label: "Agilidade", value: 6 },
      { key: "int", label: "Inteligencia", value: 5 },
      { key: "for", label: "Forca", value: 4 },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(3, 22), // 0
    skills: makeSkills({ "Combate": 2, "Hacking": 3, "Carisma": 1, "Enganacao": 1, "Percepcao": 1, "Furtividade": 1 }),
    knowledges: defaultKnowledges.map((k) =>
      k.name === "Streetwise" || k.name === "Tecnologia" ? { ...k, acquired: true } : k,
    ),
    availableSkillPoints: deriveAvailableSkillPoints(3, 9), // 0
    cyberware: pachecoCyberware,
    inventory: [
      { trackingCode: "iagun.s1", value: 20000, name: "Redected", manufacturer: "Nacional.Militec", description: "Pistola-tec automatica tipo glock. 1d12+INT. +1 Mira.", quantity: 1, classification: "SECRETO" },
      { trackingCode: "gun.c1", value: 1000, name: "Coltec", manufacturer: "Nacional.Militec", description: "Pistola-tec classica tipo colt. 1d4+AGI/FOR.", quantity: 1, classification: "COMERCIAL" },
      { trackingCode: "kata.c1", value: 1000, name: "Samurai", manufacturer: "Artesanal", description: "Katana tradicional de aco. 1d4+AGI/FOR.", quantity: 1, classification: "COMERCIAL" },
      { trackingCode: "armour.c1", value: 5000, name: "Dermashield v1", manufacturer: "SynthCorp", description: "Camadas sinteticas de protecao. +1 PD.", quantity: 1, classification: "COMERCIAL" },
    ],
    credits: 1000,
    abilities: [
      { id: "ab-1", name: "Reflexo de Rua", type: "passiva", peCost: 0, description: "Reage primeiro em emboscadas urbanas. +1 em iniciativa." },
      { id: "ab-2", name: "Overdrive Neural", type: "ativa", peCost: 4, description: "Acelera processamento neural por 1 rodada. Dobra acoes." },
    ],
    notes: [
      "Opera melhor quando a mesa precisa de acesso rapido.",
      "Prefere rotas limpas, mas aceita improviso."
    ],
    prompt: "Aumentar mobilidade e manter calor sob controle.",
  },
  {
    handle: "dante",
    character: "Dante // Black Relay",
    role: "Infiltrador de baixa assinatura",
    status: "Rastro limpo",
    tone: "lime",
    age: 24,
    origin: "Street",
    level: 2,
    reputation: { corp: 0, rua: 3, net: 0, militar: 1 },
    // Vida=38, San=13, PE=20, PC=8, PD=9, CN max=45, used=18, current=27
    resources: deriveResources(4, 7, 5, 2, danteCyberware),
    sweetSpot: deriveSweetSpot(2), // 30
    stats: [
      { key: "vit", label: "Vitalidade", value: 4 },
      { key: "agi", label: "Agilidade", value: 7 },
      { key: "int", label: "Inteligencia", value: 5 },
      { key: "for", label: "Forca", value: 3 },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(2, 19), // 0
    skills: makeSkills({ "Furtividade": 3, "Percepcao": 2, "Defesa/Esquiva": 1, "Atletismo": 1, "Pilotagem": 1 }),
    knowledges: defaultKnowledges.map((k) =>
      k.name === "Streetwise" || k.name === "Militar" ? { ...k, acquired: true } : k,
    ),
    availableSkillPoints: deriveAvailableSkillPoints(2, 8), // 0
    cyberware: danteCyberware,
    inventory: [
      { trackingCode: "gun.c1", value: 1000, name: "Coltec", manufacturer: "Nacional.Militec", description: "Pistola-tec classica tipo colt. 1d4+AGI/FOR.", quantity: 1, classification: "COMERCIAL" },
      { trackingCode: "tool.c1", value: 500, name: "Lockpick Set", manufacturer: "SynthCorp", description: "Kit de arrombamento eletronico multi-freq.", quantity: 1, classification: "COMERCIAL" },
      { trackingCode: "tac.c1", value: 300, name: "Smoke Shard", manufacturer: "Nacional.Militec", description: "Granada de fumaca compacta.", quantity: 3, classification: "COMERCIAL" },
      { trackingCode: "com.c1", value: 200, name: "Comlink", manufacturer: "Mitsutaka.Corp", description: "Comunicador criptografado de curto alcance.", quantity: 1, classification: "COMERCIAL" },
    ],
    credits: 800,
    abilities: [
      { id: "ab-3", name: "Sombra Urbana", type: "passiva", peCost: 0, description: "Bonus de camuflagem em ambientes urbanos noturnos." },
      { id: "ab-4", name: "Flash Step", type: "ativa", peCost: 3, description: "Movimento instantaneo de ate 10m. Ignora ataques de oportunidade." },
    ],
    notes: [
      "Entra primeiro, sai sem barulho.",
      "Se a leitura de threat subir, troca para rota segura.",
    ],
    prompt: "Maximizar furtividade e leitura de cena.",
  },
  {
    handle: "emmy",
    character: "Emmy // Pulse Archive",
    role: "Analista de sinais e ruido",
    status: "Acesso estavel",
    tone: "amber",
    age: 22,
    origin: "Corp",
    level: 2,
    reputation: { corp: 2, rua: 0, net: 3, militar: 0 },
    // Vida=36, San=14, PE=26, PC=9, PD=7, CN max=45, used=16, current=29
    resources: deriveResources(3, 4, 8, 2, emmyCyberware),
    sweetSpot: deriveSweetSpot(2), // 30
    stats: [
      { key: "vit", label: "Vitalidade", value: 3 },
      { key: "agi", label: "Agilidade", value: 4 },
      { key: "int", label: "Inteligencia", value: 8 },
      { key: "for", label: "Forca", value: 4 },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(2, 19), // 0
    skills: makeSkills({ "Hacking": 3, "Cyberseguranca": 2, "Investigacao": 2, "Percepcao": 1 }),
    knowledges: defaultKnowledges.map((k) =>
      k.name === "Tecnologia" || k.name === "Engenharia" ? { ...k, acquired: true } : k,
    ),
    availableSkillPoints: deriveAvailableSkillPoints(2, 8), // 0
    cyberware: emmyCyberware,
    inventory: [
      { trackingCode: "scan.c1", value: 2000, name: "Scanner", manufacturer: "Mitsutaka.Corp", description: "Scanner de frequencias e sinais eletromagneticos.", quantity: 1, classification: "COMERCIAL" },
      { trackingCode: "patch.c1", value: 400, name: "Patch Kit", manufacturer: "BioForge", description: "Kit de reparo para hardware e firmware.", quantity: 2, classification: "COMERCIAL" },
      { trackingCode: "tape.c1", value: 150, name: "Signal Tape", manufacturer: "SynthCorp", description: "Fita de interferencia de sinal. Uso unico.", quantity: 5, classification: "COMERCIAL" },
    ],
    credits: 1500,
    abilities: [
      { id: "ab-5", name: "Analise de Padroes", type: "passiva", peCost: 0, description: "Detecta anomalias em fluxos de dados automaticamente." },
      { id: "ab-6", name: "Pulse Scan", type: "ativa", peCost: 5, description: "Varre todas as frequencias num raio de 50m. Revela dispositivos ocultos." },
    ],
    notes: [
      "Transforma ruido em leitura operacional.",
      "Boa para HUD e eventos em tempo real.",
    ],
    prompt: "Converter qualquer sequencia em insight acionavel.",
  },
  {
    handle: "xuxu",
    character: "Xuxu // Neon Circuit",
    role: "Operadora de suporte e ruptura",
    status: "Overclock controlado",
    tone: "magenta",
    age: 19,
    origin: "Street",
    level: 2,
    reputation: { corp: 0, rua: 1, net: 2, militar: 1 },
    // Vida=40, San=13, PE=22, PC=9, PD=8, CN max=45, used=24, current=21
    resources: deriveResources(5, 5, 6, 2, xuxuCyberware),
    sweetSpot: deriveSweetSpot(2), // 30
    stats: [
      { key: "vit", label: "Vitalidade", value: 5 },
      { key: "agi", label: "Agilidade", value: 5 },
      { key: "int", label: "Inteligencia", value: 6 },
      { key: "for", label: "Forca", value: 3 },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(2, 19), // 0
    skills: makeSkills({ "Enfermagem": 2, "Combate": 2, "Defesa/Esquiva": 1, "Sobrevivencia": 1, "Carisma": 1, "Mira": 1 }),
    knowledges: defaultKnowledges.map((k) =>
      k.name === "Medicina" || k.name === "Streetwise" ? { ...k, acquired: true } : k,
    ),
    availableSkillPoints: deriveAvailableSkillPoints(2, 8), // 0
    cyberware: xuxuCyberware,
    inventory: [
      { trackingCode: "med.c1", value: 600, name: "Med Patch", manufacturer: "BioForge", description: "Adesivo de cura rapida com nanobots.", quantity: 4, classification: "COMERCIAL" },
      { trackingCode: "flash.c1", value: 100, name: "Flash Drive", manufacturer: "Mitsutaka.Corp", description: "Armazenamento portatil criptografado.", quantity: 2, classification: "COMERCIAL" },
      { trackingCode: "knife.c1", value: 800, name: "Signal Knife", manufacturer: "SynthCorp", description: "Faca tatica com disruptor de sinal. 1d4+FOR.", quantity: 1, classification: "COMERCIAL" },
    ],
    credits: 600,
    abilities: [
      { id: "ab-7", name: "Campo de Suporte", type: "passiva", peCost: 0, description: "Aliados adjacentes recebem +1 em defesa." },
      { id: "ab-8", name: "Neon Burst", type: "ativa", peCost: 6, description: "Libera pulso eletromagnetico. Causa 2d6 de dano em area." },
    ],
    notes: [
      "Boa para apoiar o grupo e reagir a eventos do mestre.",
      "Combina bem com o circuito visual do HUD.",
    ],
    prompt: "Balancear suporte, dano e sobrecarga.",
  },
];

// ---------------------------------------------------------------------------
// Misc exports
// ---------------------------------------------------------------------------

export const commandCards: CommandCard[] = [
  {
    title: "Access route",
    detail: "login, dashboard, ficha e HUD em um fluxo unico",
    tone: "cyan",
  },
  {
    title: "Data model",
    detail: "mock data local pronto para trocar por backend",
    tone: "lime",
  },
  {
    title: "GM control",
    detail: "eventos visuais e leitura rapida do estado da mesa",
    tone: "magenta",
  },
  {
    title: "Visual language",
    detail: "glow, grid, terminal e contraste alto",
    tone: "amber",
  },
];

export const hudFeed: HudEvent[] = [
  {
    time: "00:12",
    title: "Firewall mimic online",
    detail: "Trava de acesso simulada pronta para o mestre disparar.",
    tone: "cyan",
  },
  {
    time: "00:19",
    title: "Damage ping queued",
    detail: "Sinal de dano marcado para a ficha do jogador escolhido.",
    tone: "magenta",
  },
  {
    time: "00:27",
    title: "Healing burst armed",
    detail: "Cura e update visual prontos para a mesa.",
    tone: "lime",
  },
  {
    time: "00:33",
    title: "Session log synced",
    detail: "Historico de eventos local aguardando persistencia real.",
    tone: "amber",
  },
];

export const hudActions = [
  "Broadcast alert",
  "Ping selected sheet",
  "Overclock team",
  "Reset status stack",
];

export function getSheetByHandle(handle: string) {
  return (
    playerSheets.find((sheet) => sheet.handle === handle) ?? playerSheets[0]
  );
}

/** Creates a blank PlayerSheet with derived defaults for a new player */
export function createDefaultSheet(
  handle: string,
  character: string,
  role: string,
  tone: Tone,
  level = 1,
  age = 20,
  origin = "Street",
): PlayerSheet {
  const vit = 1, agi = 1, int = 1, forVal = 1;
  const statSum = vit + agi + int + forVal;
  return {
    handle,
    character,
    role,
    status: "Novo operador",
    tone,
    age,
    origin,
    level,
    reputation: { corp: 0, rua: 0, net: 0, militar: 0 },
    resources: deriveResources(vit, agi, int, level, []),
    sweetSpot: deriveSweetSpot(level),
    stats: [
      { key: "vit", label: "Vitalidade", value: vit },
      { key: "agi", label: "Agilidade", value: agi },
      { key: "int", label: "Inteligencia", value: int },
      { key: "for", label: "Forca", value: forVal },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(level, statSum),
    skills: makeSkills(),
    knowledges: defaultKnowledges.map((k) => ({ ...k })),
    availableSkillPoints: deriveAvailableSkillPoints(level, 0),
    cyberware: [],
    inventory: [],
    credits: 500,
    abilities: [],
    notes: [],
    prompt: "",
  };
}

/** Creates a default LoginProfile for a new player */
export function createDefaultProfile(
  handle: string,
  password: string,
  label: string,
  tone: Tone,
): LoginProfile {
  return {
    handle,
    label,
    access: "Player / ficha dedicada",
    password,
    routeHint: `abre ficha do ${handle}`,
    tone,
    role: "player",
  };
}

export type VttMapLayer = {
  id: string;
  url: string;
  isVideo: boolean;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  name: string;
};

export type VttAssetPermission = "gm-only" | "players-can-see" | "public";

export type VttAsset = {
  id: string;
  type: "map" | "token";
  name: string;
  imageSrc: string; // Base64 or object URL
  // Token-specific
  characterId?: string;       // Handle/ID do personagem vinculado
  ownerHandle?: string;       // Handle do dono do token
  color?: string;             // Cor da borda circular
  showBorder?: boolean;       // Se desenha o círculo em volta
  size?: number;              // Tamanho padrão em px
  // Map-specific
  hidden?: boolean;           // Se true, players não veem o mapa
  // Shared
  permission: VttAssetPermission; // Visibilidade geral do asset
};

export type VttToken = {
  id: string;
  x: number;
  y: number;
  rotation: number;
  label: string;
  size: number;
  color: string;
  showBorder?: boolean;
  ownerHandle: string;
  imageSrc?: string;
};

export type VttState = {
  maps: VttMapLayer[];
  tokens: VttToken[];
  assets: VttAsset[];
  bgIsVideo?: boolean;
  bgUrl?: string;
};

export const initialVttState: VttState = {
  maps: [],
  tokens: [],
  assets: [],
};
