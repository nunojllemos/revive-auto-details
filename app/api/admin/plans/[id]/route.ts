import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { planSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;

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

  const exists = await prisma.plan.findUnique({ where: { id } });
  if (!exists) {
    return NextResponse.json({ error: "Plano não encontrado" }, { status: 404 });
  }

  const plan = await prisma.plan.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json(plan);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;

  const exists = await prisma.plan.findUnique({ where: { id } });
  if (!exists) {
    return NextResponse.json({ error: "Plano não encontrado" }, { status: 404 });
  }

  await prisma.plan.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}