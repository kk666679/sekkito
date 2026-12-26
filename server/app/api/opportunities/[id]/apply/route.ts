import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../prisma";
import { z } from "zod";

const Body = z.object({
  applicantName: z.string().min(2),
  phone: z.string().min(6),
  note: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await prisma.application.findFirst({
    where: { opportunityId: id, phone: parsed.data.phone, note: { contains: parsed.data.idempotencyKey ?? "__none__" } },
  });
  if (existing && parsed.data.idempotencyKey) return NextResponse.json(existing, { status: 409 });

  const opp = await prisma.opportunity.findUnique({ where: { id } });
  if (!opp) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (opp.status === "CLOSED") return NextResponse.json({ error: "closed" }, { status: 410 });

  const app = await prisma.application.create({
    data: {
      opportunityId: id,
      applicantName: parsed.data.applicantName,
      phone: parsed.data.phone,
      note: `[${parsed.data.idempotencyKey ?? "direct"}] ${parsed.data.note ?? ""}`.trim(),
    },
  });
  return NextResponse.json(app, { status: 201 });
}
