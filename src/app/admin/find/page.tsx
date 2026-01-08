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

const findRevealSchema = z.object({
  husbandName: z.string().min(1, "남편 이름을 입력해주세요"),
  wifeName: z.string().min(1, "아내 이름을 입력해주세요"),
  babyNickname: z.string().min(1, "태명을 입력해주세요"),
  gender: z.enum(["BOY", "GIRL"]),
});

type FindRevealFormData = z.infer<typeof findRevealSchema>;

interface FoundReveal {
  id: string;
  adminId: string;
  husbandName: string;
  wifeName: string;
  babyNickname: string;
  gender: "BOY" | "GIRL";
  createdAt: string;
}

export default function AdminFindPage() {
  const [isSearching, setIsSearching] = useState(false);
  const [foundReveal, setFoundReveal] = useState<FoundReveal | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedAdmin, setCopiedAdmin] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FindRevealFormData>({
    resolver: zodResolver(findRevealSchema),
    defaultValues: {
      gender: "BOY",
    },
  });

  const onSubmit = async (data: FindRevealFormData) => {
    setIsSearching(true);
    setError(null);
    setFoundReveal(null);
    setNotFound(false);

    try {
      const response = await fetch("/api/reveals/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.found) {
        setFoundReveal(result.reveal);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "검색에 실패했습니다");
    } finally {
      setIsSearching(false);
    }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = foundReveal ? `${origin}/${foundReveal.id}` : "";
  const adminUrl = foundReveal ? `${origin}/m/${foundReveal.adminId}` : "";

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      console.log("Clipboard API failed, trying fallback:", err);
    }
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

  const handleCopyAll = async () => {
    const allText = `🎀 젠더리빌 링크

📤 공유 링크 (가족/지인에게):
${shareUrl}

🔒 관리 링크 (나만 보관):
${adminUrl}`;
    const success = await copyToClipboard(allText);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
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

  // Web Share API
  const [canShare, setCanShare] = useState(false);
  
  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  const handleNativeSharePublic = async () => {
    if (canShare) {
      try {
        await navigator.share({
          title: "🎀 젠더리빌 파티",
          text: "우리 아기 성별을 맞춰보세요!",
          url: shareUrl,
        });
      } catch (err) {
        console.log("Share cancelled:", err);
      }
    }
  };

  const handleNativeShareAdmin = async () => {
    if (canShare) {
      try {
        await navigator.share({
          title: "🔒 젠더리빌 관리 링크",
          text: "축하 메시지를 확인할 수 있는 링크입니다",
          url: adminUrl,
        });
      } catch (err) {
        console.log("Share cancelled:", err);
      }
    }
  };

  return (
    <main className="min-h-screen min-h-[100dvh] bg-gradient-to-b from-purple-50 via-white to-pink-50 py-8 sm:py-12 px-4">
      <div className="max-w-md mx-auto w-full">
        <header className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            🔍 내 링크 찾기
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            이전에 만든 젠더리빌 링크를 찾아보세요
          </p>
        </header>

        {!foundReveal ? (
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
                    disabled={isSearching}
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
                    disabled={isSearching}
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
                    disabled={isSearching}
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
                        disabled={isSearching}
                      />
                      <span className="text-blue-600 font-medium">👶 아들</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="GIRL"
                        {...register("gender")}
                        className="w-4 h-4 text-pink-600"
                        disabled={isSearching}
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

                {notFound && (
                  <div className="p-4 text-center bg-gray-50 rounded-md">
                    <p className="text-gray-600 mb-3">
                      일치하는 젠더리빌을 찾을 수 없습니다 😢
                    </p>
                    <Link href="/admin/create">
                      <Button variant="outline" size="sm">
                        새로 만들기 →
                      </Button>
                    </Link>
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isSearching}>
                  {isSearching ? "검색 중..." : "🔍 찾기"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-center text-green-600">
                🎉 찾았습니다!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center p-4 bg-gray-50 rounded-md">
                <p className="font-medium text-gray-800">
                  {foundReveal.husbandName} & {foundReveal.wifeName}
                </p>
                <p className="text-gray-600">
                  태명: {foundReveal.babyNickname}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  {foundReveal.gender === "BOY" ? "👶 아들" : "👶 딸"}
                </p>
              </div>

              {/* 일괄 복사 버튼 */}
              <Button onClick={handleCopyAll} className="w-full" size="lg">
                {copied ? "✓ 복사됨!" : "📋 일괄 복사 (두 링크 모두)"}
              </Button>

              {/* 공유 링크 */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">🔗 공유 링크</Label>
                <div className="p-3 bg-gray-100 rounded-md break-all text-xs sm:text-sm">
                  {shareUrl}
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyShare} variant="outline" size="sm" className="flex-1">
                    {copiedShare ? "✓ 복사됨!" : "📋 복사"}
                  </Button>
                  {canShare && (
                    <Button onClick={handleNativeSharePublic} size="sm" className="flex-1">
                      📤 공유하기
                    </Button>
                  )}
                </div>
              </div>

              {/* 관리 링크 */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">🔒 관리 링크</Label>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-md break-all text-xs sm:text-sm">
                  {adminUrl}
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopyAdmin} variant="outline" size="sm" className="flex-1">
                    {copiedAdmin ? "✓ 복사됨!" : "📋 복사"}
                  </Button>
                  {canShare && (
                    <Button onClick={handleNativeShareAdmin} variant="secondary" size="sm" className="flex-1">
                      📤 나에게 보내기
                    </Button>
                  )}
                </div>
              </div>

              {/* 버튼들 */}
              <div className="flex flex-col gap-2 pt-4 border-t">
                <Link href={adminUrl}>
                  <Button className="w-full">
                    메시지 확인하러 가기 💌
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setFoundReveal(null);
                    setNotFound(false);
                  }}
                >
                  다시 검색
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <footer className="text-center mt-8">
          <Link href="/admin/create" className="text-sm text-purple-600 hover:underline">
            ✨ 새 젠더리빌 만들기
          </Link>
          <p className="mt-2 text-xs text-gray-300">
            Made with 💕 by MartinKim
          </p>
        </footer>
      </div>
    </main>
  );
}

