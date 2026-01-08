"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Message {
  id: string;
  senderName: string;
  content: string;
  createdAt: string;
}

interface Reveal {
  id: string;
  husbandName: string;
  wifeName: string;
  babyNickname: string;
  gender: "BOY" | "GIRL";
  createdAt: string;
  messages: Message[];
}

export default function AdminRevealsPage() {
  const [reveals, setReveals] = useState<Reveal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReveal, setSelectedReveal] = useState<string | null>(null);

  useEffect(() => {
    fetchReveals();
  }, []);

  const fetchReveals = async () => {
    try {
      const response = await fetch("/api/admin/reveals");
      if (!response.ok) throw new Error("데이터를 불러오는데 실패했습니다");
      const data = await response.json();
      setReveals(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📋 젠더리빌 관리</h1>
            <p className="text-gray-600 mt-1">등록된 젠더리빌과 축하 메시지를 확인하세요</p>
          </div>
          <Link href="/admin/create">
            <Button>+ 새로 만들기</Button>
          </Link>
        </header>

        {error && (
          <div className="p-4 mb-6 text-red-600 bg-red-50 rounded-md">{error}</div>
        )}

        {reveals.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">아직 등록된 젠더리빌이 없습니다</p>
              <Link href="/admin/create">
                <Button>첫 젠더리빌 만들기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reveals.map((reveal) => (
              <Card
                key={reveal.id}
                className={`cursor-pointer transition-shadow hover:shadow-lg ${
                  selectedReveal === reveal.id ? "ring-2 ring-purple-400" : ""
                }`}
                onClick={() =>
                  setSelectedReveal(
                    selectedReveal === reveal.id ? null : reveal.id
                  )
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {reveal.husbandName} & {reveal.wifeName}
                    </CardTitle>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        reveal.gender === "BOY"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-pink-100 text-pink-700"
                      }`}
                    >
                      {reveal.gender === "BOY" ? "👶 아들" : "👶 딸"}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>태명: {reveal.babyNickname}</span>
                    <span>•</span>
                    <span>메시지 {reveal.messages.length}개</span>
                  </div>
                </CardHeader>

                {selectedReveal === reveal.id && (
                  <CardContent className="pt-0 border-t mt-2">
                    <div className="flex gap-2 mb-4 pt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(
                            `${window.location.origin}/reveal/${reveal.id}`
                          );
                        }}
                      >
                        URL 복사
                      </Button>
                      <Link
                        href={`/reveal/${reveal.id}`}
                        target="_blank"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button size="sm" variant="secondary">
                          페이지 열기 →
                        </Button>
                      </Link>
                    </div>

                    {reveal.messages.length === 0 ? (
                      <p className="text-gray-400 text-sm py-4 text-center">
                        아직 받은 축하 메시지가 없습니다
                      </p>
                    ) : (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        <h3 className="font-medium text-gray-700">
                          💌 축하 메시지
                        </h3>
                        {reveal.messages.map((message) => (
                          <div
                            key={message.id}
                            className="p-3 bg-gray-50 rounded-lg"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-gray-800">
                                {message.senderName}
                              </span>
                              <span className="text-xs text-gray-400">
                                {formatDate(message.createdAt)}
                              </span>
                            </div>
                            <p className="text-gray-600 text-sm whitespace-pre-wrap">
                              {message.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

