/** Current year for the footer, cached so the page shell can still be prerendered. */
export default async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
