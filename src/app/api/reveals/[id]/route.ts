import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const reveal = await prisma.genderReveal.findUnique({
      where: { id },
      select: {
        id: true,
        husbandName: true,
        wifeName: true,
        babyNickname: true,
        gender: true,
        createdAt: true,
      },
    });

    if (!reveal) {
      return NextResponse.json(
        { error: "젠더리빌을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json(reveal);
  } catch (error) {
    console.error("Failed to fetch reveal:", error);
    return NextResponse.json(
      { error: "젠더리빌 조회에 실패했습니다" },
      { status: 500 }
    );
  }
}

