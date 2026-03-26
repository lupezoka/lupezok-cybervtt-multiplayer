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
  imageSrc: string;
  characterId?: string;
  ownerHandle?: string;
  color?: string;
  showBorder?: boolean;
  size?: number;
  hidden?: boolean;
  permission: VttAssetPermission;
  isVideo?: boolean;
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

export type RollResult = {
  total: number;
  results: number[];
  modifier: number;
  notation: string;
  label?: string;
  time: string;
  error?: string;
};

export type VttState = {
  maps: VttMapLayer[];
  tokens: VttToken[];
  assets: VttAsset[];
  rollLog: RollResult[];
  bgIsVideo?: boolean;
  bgUrl?: string;
};
