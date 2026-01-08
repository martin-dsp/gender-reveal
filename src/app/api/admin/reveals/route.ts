import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const reveals = await prisma.genderReveal.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json(reveals);
  } catch (error) {
    console.error("Failed to fetch reveals:", error);
    return NextResponse.json(
      { error: "젠더리빌 목록 조회에 실패했습니다" },
      { status: 500 }
    );
  }
}

