"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const createRevealSchema = z.object({
  husbandName: z.string().min(1, "남편 이름을 입력해주세요"),
  wifeName: z.string().min(1, "아내 이름을 입력해주세요"),
  babyNickname: z.string().min(1, "태명을 입력해주세요"),
  gender: z.enum(["BOY", "GIRL"]),
});

type CreateRevealFormData = z.infer<typeof createRevealSchema>;

export default function AdminCreatePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [createdAdminId, setCreatedAdminId] = useState<string | null>(null);
  const [createdData, setCreatedData] = useState<CreateRevealFormData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedAdmin, setCopiedAdmin] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateRevealFormData>({
    resolver: zodResolver(createRevealSchema),
    defaultValues: {
      gender: "BOY",
    },
  });

  const onSubmit = async (data: CreateRevealFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reveals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("젠더리빌 생성에 실패했습니다");
      }

      const reveal = await response.json();
      setCreatedId(reveal.id);
      setCreatedAdminId(reveal.adminId);
      setCreatedData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setIsSubmitting(false);
    }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = createdId ? `${origin}/${createdId}` : "";
  const adminUrl = createdAdminId ? `${origin}/m/${createdAdminId}` : "";

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      // 먼저 Clipboard API 시도
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      console.log("Clipboard API failed, trying fallback:", err);
    }

    // Fallback: 임시 textarea 사용
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);
      return success;
    } catch (err) {
      console.error("Fallback copy failed:", err);
      return false;
    }
  };

  const handleCopyShare = async () => {
    const success = await copyToClipboard(shareUrl);
    if (success) {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleCopyAdmin = async () => {
    const success = await copyToClipboard(adminUrl);
    if (success) {
      setCopiedAdmin(true);
      setTimeout(() => setCopiedAdmin(false), 2000);
    }
  };

  // 일괄 복사 (두 링크 모두)
  const handleCopyAll = async () => {
    const allText = `🎀 젠더리빌 링크

📤 공유 링크 (가족/지인에게):
${shareUrl}

🔒 관리 링크 (나만 보관):
${adminUrl}`;
    const success = await copyToClipboard(allText);
    if (success) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  // 네이티브 공유 (카카오톡, 메시지 등) - 공유 링크용
  const handleNativeSharePublic = async () => {
    if (navigator.share && createdData) {
      try {
        await navigator.share({
          title: `🎀 ${createdData.babyNickname}의 젠더리빌 파티`,
          text: `${createdData.husbandName} & ${createdData.wifeName} 부부의 아기 성별을 함께 확인해주세요! 🎈`,
          url: shareUrl,
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("공유 실패:", err);
        }
      }
    } else {
      handleCopyShare();
    }
  };

  // 네이티브 공유 - 관리 링크용 (나에게 보내기)
  const handleNativeShareAdmin = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `🔒 내 젠더리빌 관리 링크`,
          text: `이 링크로 축하 메시지를 확인하세요!`,
          url: adminUrl,
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("공유 실패:", err);
        }
      }
    } else {
      handleCopyAdmin();
    }
  };

  // Web Share API 지원 여부
  const [canShare, setCanShare] = useState(false);
  
  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  return (
    <main className="min-h-screen min-h-[100dvh] bg-gradient-to-b from-purple-50 via-white to-pink-50 py-8 sm:py-12 px-4">
      <div className="max-w-md mx-auto w-full">
        <header className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            🎀 젠더리빌 만들기
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            새로운 젠더리빌 파티 페이지를 생성하세요
          </p>
        </header>

        {!createdId ? (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-center">정보 입력</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="husbandName">남편 이름</Label>
                  <Input
                    id="husbandName"
                    placeholder="예: 홍길동"
                    {...register("husbandName")}
                    disabled={isSubmitting}
                  />
                  {errors.husbandName && (
                    <p className="text-sm text-red-500">
                      {errors.husbandName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="wifeName">아내 이름</Label>
                  <Input
                    id="wifeName"
                    placeholder="예: 김영희"
                    {...register("wifeName")}
                    disabled={isSubmitting}
                  />
                  {errors.wifeName && (
                    <p className="text-sm text-red-500">
                      {errors.wifeName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="babyNickname">태명</Label>
                  <Input
                    id="babyNickname"
                    placeholder="예: 복덩이"
                    {...register("babyNickname")}
                    disabled={isSubmitting}
                  />
                  {errors.babyNickname && (
                    <p className="text-sm text-red-500">
                      {errors.babyNickname.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>아기 성별</Label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="BOY"
                        {...register("gender")}
                        className="w-4 h-4 text-blue-600"
                        disabled={isSubmitting}
                      />
                      <span className="text-blue-600 font-medium">👶 아들</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="GIRL"
                        {...register("gender")}
                        className="w-4 h-4 text-pink-600"
                        disabled={isSubmitting}
                      />
                      <span className="text-pink-600 font-medium">👶 딸</span>
                    </label>
                  </div>
                </div>

                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "생성 중..." : "젠더리빌 만들기"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-center text-green-600">
                🎉 생성 완료!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 일괄 복사 버튼 */}
              <Button onClick={handleCopyAll} className="w-full" size="lg">
                {copiedAll ? "✓ 복사됨!" : "📋 일괄 복사 (두 링크 모두)"}
              </Button>

              {/* 공유 링크 */}
              <div className="space-y-3 pt-4 border-t">
                <Label className="text-base font-medium">🔗 공유 링크</Label>
                <p className="text-sm text-gray-500">
                  가족과 지인에게 이 링크를 공유하세요
                </p>
                <div className="p-3 bg-gray-100 rounded-md break-all text-sm">
                  {shareUrl}
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyShare} className="flex-1" variant="outline">
                    {copiedShare ? "✓ 복사됨!" : "📋 복사"}
                  </Button>
                  {canShare && (
                    <Button onClick={handleNativeSharePublic} className="flex-1">
                      📤 공유하기
                    </Button>
                  )}
                </div>
              </div>

              {/* 관리 링크 */}
              <div className="space-y-3 pt-4 border-t">
                <Label className="text-base font-medium">🔒 나만의 관리 링크</Label>
                <p className="text-sm text-gray-500">
                  이 링크로 축하 메시지를 확인하세요 (나만 알고 있어야 해요!)
                </p>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-md break-all text-sm">
                  {adminUrl}
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyAdmin} className="flex-1" variant="outline">
                    {copiedAdmin ? "✓ 복사됨!" : "📋 복사"}
                  </Button>
                  {canShare && (
                    <Button onClick={handleNativeShareAdmin} className="flex-1" variant="secondary">
                      📤 나에게 보내기
                    </Button>
                  )}
                </div>
              </div>

              {/* 버튼들 */}
              <div className="pt-4 border-t">
                <Link href={adminUrl}>
                  <Button className="w-full">
                    메시지 확인하러 가기 💌
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        <footer className="text-center mt-8">
          <Link href="/admin/find" className="text-sm text-purple-600 hover:underline">
            🔍 내 링크 찾기
          </Link>
          <p className="mt-2 text-xs text-gray-300">
            Made with 💕 by MartinKim
          </p>
        </footer>
      </div>
    </main>
  );
}
