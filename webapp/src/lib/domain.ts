import type {
  AttributeKey,
  Campaign,
  CharacterSheet,
  DomainState,
  HudEvent,
  LoginResult,
  ResourceKey,
  User,
} from "@/types/domain";

export function findUserByCredentials(
  state: DomainState,
  email: string,
  password: string,
): User | undefined {
  return state.users.find((user) => user.email === email && user.password === password);
}

export function getCampaignForUser(
  state: DomainState,
  userId: string,
): Campaign | undefined {
  return state.campaigns.find((campaign) =>
    campaign.members.some((member) => member.userId === userId),
  );
}

export function getCharacterForUser(
  state: DomainState,
  userId: string,
): CharacterSheet | undefined {
  return state.characterSheets.find((sheet) => sheet.ownerUserId === userId);
}

export function loginWithMockState(
  state: DomainState,
  email: string,
  password: string,
): LoginResult {
  const user = findUserByCredentials(state, email, password);

  if (!user) {
    return {
      success: false,
      reason: "Credenciais invalidas.",
    };
  }

  return {
    success: true,
    user,
    campaign: getCampaignForUser(state, user.id),
    characterSheet: getCharacterForUser(state, user.id),
  };
}

export function getCampaignMembers(
  state: DomainState,
  campaignId: string,
): Array<{ user: User; characterSheet?: CharacterSheet }> {
  const campaign = state.campaigns.find((item) => item.id === campaignId);

  if (!campaign) {
    return [];
  }

  const members = campaign.members
    .map((member): { user: User; characterSheet?: CharacterSheet } | null => {
      const user = state.users.find((item) => item.id === member.userId);

      if (!user) {
        return null;
      }

      return {
        user,
        characterSheet: member.characterSheetId
          ? state.characterSheets.find((sheet) => sheet.id === member.characterSheetId)
          : undefined,
      };
    })
    .filter(
      (member): member is { user: User; characterSheet?: CharacterSheet } => member !== null,
    );

  return members;
}

export function getHudTimeline(
  state: DomainState,
  campaignId: string,
): HudEvent[] {
  return state.hudEvents
    .filter((event) => event.campaignId === campaignId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function createHudEvent(
  state: DomainState,
  event: Omit<HudEvent, "id" | "createdAt">,
): DomainState {
  const nextEvent: HudEvent = {
    ...event,
    id: `event-${String(state.hudEvents.length + 1).padStart(3, "0")}`,
    createdAt: new Date().toISOString(),
  };

  return {
    ...state,
    hudEvents: [nextEvent, ...state.hudEvents],
  };
}

export function updateSheetAttribute(
  sheet: CharacterSheet,
  attribute: AttributeKey,
  delta: number,
): CharacterSheet {
  return {
    ...sheet,
    attributes: {
      ...sheet.attributes,
      [attribute]: Math.max(0, sheet.attributes[attribute] + delta),
    },
  };
}

export function updateSheetResource(
  sheet: CharacterSheet,
  resourceKey: ResourceKey,
  delta: number,
): CharacterSheet {
  return {
    ...sheet,
    resources: sheet.resources.map((resource) =>
      resource.key === resourceKey
        ? {
            ...resource,
            current: Math.min(resource.max, Math.max(0, resource.current + delta)),
          }
        : resource,
    ),
  };
}

export function resetCharacterAttributes(sheet: CharacterSheet): CharacterSheet {
  return {
    ...sheet,
    attributes: {
      vit: 1,
      agi: 1,
      int: 1,
      for: 1,
    },
  };
}

export function synchronizeStatsFromAttributes(sheet: CharacterSheet): CharacterSheet {
  const nextHealth = Math.max(10, sheet.attributes.vit * 4 + sheet.level * 2);
  const nextEnergy = Math.max(6, sheet.attributes.int * 2 + sheet.level);
  const nextFocus = Math.max(4, sheet.attributes.agi + sheet.attributes.int + 2);

  return {
    ...sheet,
    resources: sheet.resources.map((resource) => {
      if (resource.key === "health") {
        return { ...resource, max: nextHealth, current: Math.min(resource.current, nextHealth) };
      }

      if (resource.key === "energy") {
        return { ...resource, max: nextEnergy, current: Math.min(resource.current, nextEnergy) };
      }

      if (resource.key === "focus") {
        return { ...resource, max: nextFocus, current: Math.min(resource.current, nextFocus) };
      }

      return resource;
    }),
    stats: sheet.stats.map((stat) => {
      if (stat.key === "hp") {
        return { ...stat, value: nextHealth };
      }

      if (stat.key === "signal") {
        return { ...stat, value: nextFocus + 1 };
      }

      return stat;
    }),
  };
}

export function getRoleLabel(role: User["role"]): string {
  if (role === "GM") {
    return "Mestre";
  }

  if (role === "ADMIN") {
    return "Admin";
  }

  return "Jogador";
}
