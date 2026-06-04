import TrackView from "@/components/TrackView";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const sp = await searchParams;
  return <TrackView initialOrder={sp.order ?? ""} />;
}
