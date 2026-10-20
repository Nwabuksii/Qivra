import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", service: "veloceqivra-api", database: "connected" });
  } catch {
    return NextResponse.json({ status: "error", service: "veloceqivra-api", database: "unavailable" }, { status: 503 });
  }
}
