import { 
  Knowledge, 
  Skill, 
  CromosEntry, 
  Ability, 
  Metric, 
  LoginProfile, 
  CyberImplant, 
  PlayerSheet, 
  HudEvent, 
  CommandCard, 
  VttState,
  Tone
} from "@/types";
import { 
  deriveResources, 
  deriveSweetSpot, 
  deriveAvailableAttributePoints, 
  deriveAvailableSkillPoints,
  deriveSkillDice
} from "./formulas";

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

export const defaultKnowledges: Knowledge[] = [
  { name: "Medicina", acquired: false },
  { name: "Politica Corporativa", acquired: false },
  { name: "Streetwise", acquired: false },
  { name: "Militar", acquired: false },
  { name: "Engenharia", acquired: false },
  { name: "Tecnologia", acquired: false },
  { name: "Historia", acquired: false },
  { name: "Cultura", acquired: false },
];

export function makeSkills(overrides: Record<string, number> = {}): Skill[] {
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

export const cromosDatabase: CromosEntry[] = [
  { trackingCode: "opt.p1", type: "optico", name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", cnCost: 1, description: "Sensores opticos basicos.", bonusType: null, bonusValue: 0, classification: "PADRAO", price: 800, serial: "NL-2084-0A01" },
  { trackingCode: "opt.c1", type: "optico", name: "Hawk.eye v2", manufacturer: "Mitsutaka.Corp", cnCost: 3, description: "Zoom optico 8x.", bonusType: "Mira", bonusValue: 1, classification: "COMERCIAL", price: 3500, serial: "NL-2084-0A02" },
  { trackingCode: "opt.c2", type: "optico", name: "Thermal.scan v1", manufacturer: "Nacional.Militec", cnCost: 4, description: "Visao termica integrada.", bonusType: "Percepcao", bonusValue: 1, classification: "COMERCIAL", price: 5000, serial: "NL-2084-0A03" },
  { trackingCode: "opt.s1", type: "optico", name: "Ghost.iris v1", manufacturer: "Nacional.Militec", cnCost: 8, description: "Iris adaptativa stealth.", bonusType: "Percepcao", bonusValue: 2, classification: "SECRETO", price: 18000, serial: "NL-2084-0A04" },
  { trackingCode: "prot.c1", type: "protese", name: "Titannium.Arm v1", manufacturer: "Nacional.Militec", cnCost: 5, description: "Protese de titanio.", bonusType: "for", bonusValue: 3, classification: "COMERCIAL", price: 8000, serial: "NL-2084-1B01" },
  { trackingCode: "prot.c2", type: "protese", name: "Micro Actuator", manufacturer: "SynthCorp", cnCost: 3, description: "Micro servos musculares.", bonusType: "Furtividade", bonusValue: 2, classification: "COMERCIAL", price: 4000, serial: "NL-2084-1B02" },
  { trackingCode: "prot.c3", type: "protese", name: "Reflex.Tendons v1", manufacturer: "BioForge", cnCost: 4, description: "Tendoes sinteticos rápidos.", bonusType: "agi", bonusValue: 2, classification: "COMERCIAL", price: 6000, serial: "NL-2084-1B03" },
  { trackingCode: "prot.m1", type: "protese", name: "Gorilla.Arms v1", manufacturer: "Nacional.Militec", cnCost: 7, description: "Bracos de combate pesado.", bonusType: "for", bonusValue: 5, classification: "MILITAR", price: 15000, serial: "NL-2084-1B04" },
  { trackingCode: "prot.c4", type: "protese", name: "Carbon.Legs v1", manufacturer: "BioForge", cnCost: 5, description: "Pernas de fibra de carbono.", bonusType: "Atletismo", bonusValue: 2, classification: "COMERCIAL", price: 7500, serial: "NL-2084-1B05" },
  { trackingCode: "armour.c1", type: "armadura", name: "Dermashield v1", manufacturer: "SynthCorp", cnCost: 5, description: "Camadas sinteticas sob a pele.", bonusType: "pd", bonusValue: 1, classification: "COMERCIAL", price: 5000, serial: "NL-2084-2C01" },
  { trackingCode: "armour.c2", type: "armadura", name: "Arc Filter", manufacturer: "Nacional.Militec", cnCost: 8, description: "Blindagem contra pulsos eletromagneticos.", bonusType: "pc", bonusValue: 2, classification: "COMERCIAL", price: 9000, serial: "NL-2084-2C02" },
  { trackingCode: "armour.m1", type: "armadura", name: "Sub.Dermal Plate", manufacturer: "Nacional.Militec", cnCost: 6, description: "Placas subdermais balisticas.", bonusType: "pd", bonusValue: 2, classification: "MILITAR", price: 12000, serial: "NL-2084-2C03" },
  { trackingCode: "armour.s1", type: "armadura", name: "Reactive.Layer v1", manufacturer: "Nacional.Militec", cnCost: 10, description: "Armadura reativa tecnológica.", bonusType: "pd", bonusValue: 3, classification: "SECRETO", price: 25000, serial: "NL-2084-2C04" },
  { trackingCode: "neural.s1", type: "neural", name: "Sandevisk v0.92", manufacturer: "Nacional.Militec", cnCost: 15, description: "Dilatacao temporal subjetiva.", bonusType: "agi", bonusValue: 10, classification: "SECRETO", price: 50000, serial: "NL-2084-3D01" },
  { trackingCode: "neural.s2", type: "neural", name: "Covert Mesh", manufacturer: "SynthCorp", cnCost: 12, description: "Malha neural de camuflagem.", bonusType: "Furtividade", bonusValue: 3, classification: "SECRETO", price: 35000, serial: "NL-2084-3D02" },
  { trackingCode: "neural.c1", type: "neural", name: "Signal Bloom", manufacturer: "Mitsutaka.Corp", cnCost: 8, description: "Amplificador de sinais.", bonusType: "Hacking", bonusValue: 2, classification: "COMERCIAL", price: 12000, serial: "NL-2084-3D03" },
  { trackingCode: "neural.c2", type: "neural", name: "Neon Spine", manufacturer: "BioForge", cnCost: 10, description: "Coluna neural buffer.", bonusType: "Enfermagem", bonusValue: 2, classification: "COMERCIAL", price: 18000, serial: "NL-2084-3D04" },
  { trackingCode: "neural.c3", type: "neural", name: "Synapse.Boost v1", manufacturer: "Mitsutaka.Corp", cnCost: 6, description: "Booster sinaptico processador.", bonusType: "int", bonusValue: 2, classification: "COMERCIAL", price: 8000, serial: "NL-2084-3D05" },
  { trackingCode: "neural.p1", type: "neural", name: "Memory.Bank v1", manufacturer: "Mitsutaka.Corp", cnCost: 2, description: "Banco de memoria 2Tb.", bonusType: "Investigacao", bonusValue: 1, classification: "PADRAO", price: 2000, serial: "NL-2084-3D06" },
  { trackingCode: "chip.c1", type: "chip", name: "Karatec v1", manufacturer: "Mitsutaka.Corp", cnCost: 2, description: "Skill chip Faixa Preta.", bonusType: "Combate", bonusValue: 1, classification: "COMERCIAL", price: 3000, serial: "NL-2084-4E01" },
  { trackingCode: "chip.c2", type: "chip", name: "Auditory Spike", manufacturer: "SynthCorp", cnCost: 2, description: "Amplificador auditivo.", bonusType: "Percepcao", bonusValue: 1, classification: "COMERCIAL", price: 2500, serial: "NL-2084-4E02" },
  { trackingCode: "chip.c3", type: "chip", name: "Cipher Mind", manufacturer: "Mitsutaka.Corp", cnCost: 4, description: "Co-processador criptografico.", bonusType: "Cyberseguranca", bonusValue: 2, classification: "COMERCIAL", price: 6000, serial: "NL-2084-4E03" },
  { trackingCode: "chip.c4", type: "chip", name: "Echo Filter", manufacturer: "SynthCorp", cnCost: 3, description: "Filtro de ruido neural.", bonusType: "Investigacao", bonusValue: 1, classification: "COMERCIAL", price: 4000, serial: "NL-2084-4E04" },
  { trackingCode: "chip.c5", type: "chip", name: "Ghost Cache", manufacturer: "SynthCorp", cnCost: 5, description: "Memoria volatil.", bonusType: "Cyberseguranca", bonusValue: 1, classification: "COMERCIAL", price: 7000, serial: "NL-2084-4E05" },
  { trackingCode: "chip.p1", type: "chip", name: "Linguist.Mod v1", manufacturer: "Mitsutaka.Corp", cnCost: 1, description: "Modulo de traducao.", bonusType: "Carisma", bonusValue: 1, classification: "PADRAO", price: 1500, serial: "NL-2084-4E06" },
  { trackingCode: "chip.c6", type: "chip", name: "Skill.Wire v1", manufacturer: "BioForge", cnCost: 3, description: "Interface habilidades motoras.", bonusType: "Atletismo", bonusValue: 1, classification: "COMERCIAL", price: 4500, serial: "NL-2084-4E07" },
  { trackingCode: "iagun.s1", type: "arma", name: "Redected", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola-tec automatica.", bonusType: "Mira", bonusValue: 1, classification: "SECRETO", price: 20000, serial: "NL-2084-5F01" },
  { trackingCode: "gun.c1", type: "arma", name: "Coltec", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola-tec clássica.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 1000, serial: "NL-2084-5F02" },
  { trackingCode: "kata.c1", type: "arma", name: "Samurai", manufacturer: "Artesanal", cnCost: 0, description: "Katana tradicional.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 1000, serial: "NL-2084-5F03" },
  { trackingCode: "knife.c1", type: "arma", name: "Signal Knife", manufacturer: "SynthCorp", cnCost: 0, description: "Faca tatica disruptora.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 800, serial: "NL-2084-5F04" },
  { trackingCode: "gun.c2", type: "arma", name: "Shotblast v1", manufacturer: "Nacional.Militec", cnCost: 0, description: "Escopeta tatica.", bonusType: null, bonusValue: 0, classification: "COMERCIAL", price: 2500, serial: "NL-2084-5F05" },
  { trackingCode: "gun.m1", type: "arma", name: "Railpistol v1", manufacturer: "Nacional.Militec", cnCost: 0, description: "Pistola de trilho magnetico.", bonusType: null, bonusValue: 0, classification: "MILITAR", price: 8000, serial: "NL-2084-5F06" },
  { trackingCode: "kata.m1", type: "arma", name: "Mono.Blade", manufacturer: "Mitsutaka.Corp", cnCost: 0, description: "Lamina monomolecular.", bonusType: null, bonusValue: 0, classification: "MILITAR", price: 5000, serial: "NL-2084-5F07" },
];

export const abilitiesDatabase: Ability[] = [
  { id: "ab-1", name: "Reflexo de Rua", type: "passiva", peCost: 0, description: "Reage primeiro em emboscadas urbanas." },
  { id: "ab-2", name: "Overdrive Neural", type: "ativa", peCost: 4, description: "Acelera processamento neural." },
];

export const campaignMetrics: Metric[] = [
  { label: "Jogadores online", value: "04", detail: "1 mestre + 3 ativos", tone: "cyan" },
  { label: "Sinal da mesa", value: "94%", detail: "sincronizado e estavel", tone: "lime" },
];

export const loginProfiles: LoginProfile[] = [
  { handle: "mestre", label: "Command console", access: "GM / full control", password: "123", routeHint: "abre dashboard e HUD", tone: "magenta", role: "master" },
  { handle: "pacheco", label: "Operador tatico", access: "Player / ficha dedicada", password: "111", routeHint: "abre ficha do pacheco", tone: "cyan", role: "player" },
];

const pachecoCyberware: CyberImplant[] = [
  { trackingCode: "opt.p1", type: "optico", cnCost: 1, name: "Pop.optics v1", manufacturer: "Mitsutaka.Corp", description: "Sensores opticos Mitsutaka.Corp.", bonusType: null, bonusValue: 0, classification: "PADRAO" },
];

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
    resources: deriveResources(7, 6, 5, 3, pachecoCyberware),
    sweetSpot: deriveSweetSpot(3),
    stats: [
      { key: "vit", label: "Vitalidade", value: 7 },
      { key: "agi", label: "Agilidade", value: 6 },
      { key: "int", label: "Inteligencia", value: 5 },
      { key: "for", label: "Forca", value: 4 },
    ],
    availableAttributePoints: deriveAvailableAttributePoints(3, 22),
    skills: makeSkills({ "Combate": 2, "Hacking": 3, "Carisma": 1 }),
    knowledges: defaultKnowledges.map((k) => k.name === "Streetwise" ? { ...k, acquired: true } : k),
    availableSkillPoints: deriveAvailableSkillPoints(3, 9),
    cyberware: pachecoCyberware,
    inventory: [],
    credits: 1000,
    abilities: [],
    notes: [],
    prompt: "",
  },
];

export const commandCards: CommandCard[] = [
  { title: "Access route", detail: "login, dashboard, ficha e HUD", tone: "cyan" },
];

export const hudFeed: HudEvent[] = [
  { time: "00:12", title: "Firewall mimic online", detail: "Trava de acesso simulada.", tone: "cyan" },
];

export const hudActions = [
  "Broadcast alert",
  "Ping selected sheet",
];

export const initialVttState: VttState = {
  maps: [],
  tokens: [],
  assets: [],
  rollLog: [],
};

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
