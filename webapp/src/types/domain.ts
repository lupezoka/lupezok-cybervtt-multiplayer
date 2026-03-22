export type UserRole = "ADMIN" | "GM" | "PLAYER";

export type AttributeKey = "vit" | "agi" | "int" | "for";

export type ResourceKey = "health" | "energy" | "focus" | "armor" | "stress";

export type HudVisibility = "private" | "campaign" | "gm";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  campaignIds: string[];
}

export interface AttributeBlock {
  vit: number;
  agi: number;
  int: number;
  for: number;
}

export interface Resource {
  key: ResourceKey;
  label: string;
  current: number;
  max: number;
}

export interface SheetStat {
  key: string;
  label: string;
  value: number;
}

export interface CharacterSheet {
  id: string;
  campaignId: string;
  ownerUserId: string;
  name: string;
  callsign: string;
  level: number;
  attributes: AttributeBlock;
  stats: SheetStat[];
  resources: Resource[];
  notes: string;
  status: "online" | "injured" | "critical" | "offline";
}

export interface CampaignMember {
  userId: string;
  role: UserRole;
  characterSheetId?: string;
}

export interface Campaign {
  id: string;
  slug: string;
  name: string;
  system: string;
  members: CampaignMember[];
}

export interface HudEvent {
  id: string;
  campaignId: string;
  createdByUserId: string;
  targetUserId?: string;
  title: string;
  message: string;
  visibility: HudVisibility;
  createdAt: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  campaign?: Campaign;
  characterSheet?: CharacterSheet;
  reason?: string;
}

export interface DomainState {
  users: User[];
  campaigns: Campaign[];
  characterSheets: CharacterSheet[];
  hudEvents: HudEvent[];
}
