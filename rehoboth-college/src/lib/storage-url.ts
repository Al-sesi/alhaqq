/** Public URL for an object in the "uploads" bucket. Shared by server and client. */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.includes("YOUR-PROJECT")) return null;
  if (path.startsWith("http")) return path;
  return `${url}/storage/v1/object/public/uploads/${path}`;
}
