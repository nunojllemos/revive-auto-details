import { prisma } from "@/lib/prisma";
import PlansAdmin from "@/components/admin/PlansAdmin";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const plans = await prisma.plan.findMany({ orderBy: { price: "asc" } });

  return <PlansAdmin
      plans={plans.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        durationMinutes: p.durationMinutes,
        features: p.features,
        isActive: p.isActive,
      }))}
    />;
}
