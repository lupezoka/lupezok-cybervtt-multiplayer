/**
 * Utilities for managing large VTT assets (images/videos) to keep the core state size small.
 */

export interface AssetMap {
  [id: string]: string; // id -> base64
}

/**
 * Checks if a string is a base64 data URL.
 */
export function isBase64(str: any): boolean {
  return typeof str === "string" && str.startsWith("data:");
}

/**
 * Generates a unique ID for an asset.
 */
export function generateAssetId(): string {
  return `asset-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Recursively scans an object and extracts base64 strings into an AssetMap,
 * replacing them with 'asset-id:ID' references.
 */
export function extractAssets(obj: any, assetsMap: AssetMap = {}): { stripped: any; map: AssetMap } {
  if (!obj || typeof obj !== "object") {
    return { stripped: obj, map: assetsMap };
  }

  if (Array.isArray(obj)) {
    const strippedArray = obj.map((item) => {
      const { stripped } = extractAssets(item, assetsMap);
      return stripped;
    });
    return { stripped: strippedArray, map: assetsMap };
  }

  const strippedObj: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (isBase64(value)) {
      // Find if this exact base64 is already in the map to avoid duplicates
      let existingId = Object.keys(assetsMap).find((id) => assetsMap[id] === value);
      if (!existingId) {
        existingId = generateAssetId();
        assetsMap[existingId] = value as string;
      }
      strippedObj[key] = `asset-id:${existingId}`;
    } else if (value && typeof value === "object") {
      const { stripped } = extractAssets(value, assetsMap);
      strippedObj[key] = stripped;
    } else {
      strippedObj[key] = value;
    }
  }

  return { stripped: strippedObj, map: assetsMap };
}

/**
 * Resolves an asset reference (asset-id:ID) to its content (base64 or URL).
 */
export function resolveAsset(value: string | undefined, localCache: AssetMap, serverIndex: Record<string, string>): string | undefined {
  if (!value?.startsWith("asset-id:")) return value;
  const id = value.replace("asset-id:", "");
  return localCache[id] || serverIndex[id] || value;
}

/**
 * Syncs extracted assets with the server.
 */
export async function syncAssetsWithServer(assetsMap: AssetMap): Promise<boolean> {
  if (Object.keys(assetsMap).length === 0) return true;
  
  try {
    const response = await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(assetsMap),
    });
    return response.ok;
  } catch (error) {
    console.error("Failed to sync assets with server:", error);
    return false;
  }
}
