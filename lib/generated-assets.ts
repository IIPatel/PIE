export const GENERATED_ASSETS_STORAGE_KEY = "groundedlistings.generated.assets.v1";

export type GeneratedAsset = {
  id: string;
  projectId: string;
  assetTitle: string;
  prompt: string;
  imageData: string;
  createdAt: string;
};

export function readGeneratedAssets(): GeneratedAsset[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedAssets = window.localStorage.getItem(GENERATED_ASSETS_STORAGE_KEY);

  if (!storedAssets) {
    return [];
  }

  try {
    const assets = JSON.parse(storedAssets);
    return Array.isArray(assets) ? assets : [];
  } catch {
    return [];
  }
}

export function readGeneratedAssetsForProject(projectId: string): GeneratedAsset[] {
  return readGeneratedAssets().filter((asset) => asset.projectId === projectId);
}

export function saveGeneratedAsset(asset: GeneratedAsset): void {
  const assets = readGeneratedAssets();
  const nextAssets = [
    asset,
    ...assets.filter(
      (existingAsset) =>
        existingAsset.projectId !== asset.projectId || existingAsset.assetTitle !== asset.assetTitle,
    ),
  ];

  window.localStorage.setItem(GENERATED_ASSETS_STORAGE_KEY, JSON.stringify(nextAssets));
}
