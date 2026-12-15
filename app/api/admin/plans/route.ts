import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { planSchema } from "@/lib/validations";

export async function GET() {
  const plans = await prisma.plan.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(plans);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }

  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  const plan = await prisma.plan.create({ data: parsed.data });
  return NextResponse.json(plan, { status: 201 });
}