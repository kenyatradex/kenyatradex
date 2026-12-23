export async function getReleaseCommit() {
  // Read the image's built-in asset, never a mutable runtime environment value.
  const release = await useStorage("assets:release").getItem<{ commit: string }>("metadata.json");
  return release?.commit?.length === 40 && /^[a-f0-9]{40}$/.test(release.commit) ? release.commit : null;
}
