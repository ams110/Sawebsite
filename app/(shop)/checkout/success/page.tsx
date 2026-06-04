import Link from "next/link";
import SuccessView from "@/components/SuccessView";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; session_id?: string }>;
}) {
  const sp = await searchParams;
  if (!sp.order) {
    return (
      <div className="px-4 py-24 text-center">
        <Link href="/" className="font-bold text-brand-600">
          ←
        </Link>
      </div>
    );
  }
  return <SuccessView order={sp.order} sessionId={sp.session_id} />;
}
