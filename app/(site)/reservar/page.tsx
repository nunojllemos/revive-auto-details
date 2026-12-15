import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import BookingWizard from "@/components/BookingWizard";

export const dynamic = "force-dynamic";

export default async function ReservarPage() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft className="h-4 w-4" /> Voltar ao início
      </Link>
      <BookingWizard
        plans={plans.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          price: p.price,
          durationMinutes: p.durationMinutes,
          features: p.features,
        }))}
      />
    </div>
  );
}