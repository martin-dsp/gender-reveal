"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const messageSchema = z.object({
  senderName: z.string().min(1, "보내는 분 성함을 입력해주세요"),
  content: z.string().min(1, "축하 메시지를 입력해주세요"),
});

type MessageFormData = z.infer<typeof messageSchema>;

interface MessageFormProps {
  revealId: string;
  predictionId?: string | null;
}

export function MessageForm({ revealId, predictionId }: MessageFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
  });

  const onSubmit = async (data: MessageFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/reveals/${revealId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          predictionId: predictionId || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("메시지 전송에 실패했습니다");
      }

      setIsSuccess(true);
      reset();

      // 3초 후 성공 메시지 숨기기
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold text-gray-800">
          💌 축하 메시지 남기기
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="senderName">보내는 분</Label>
            <Input
              id="senderName"
              placeholder="이름을 입력해주세요"
              {...register("senderName")}
              disabled={isSubmitting}
            />
            {errors.senderName && (
              <p className="text-sm text-red-500">{errors.senderName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">축하 메시지</Label>
            <Textarea
              id="content"
              placeholder="축하 메시지를 남겨주세요"
              rows={4}
              {...register("content")}
              disabled={isSubmitting}
            />
            {errors.content && (
              <p className="text-sm text-red-500">{errors.content.message}</p>
            )}
          </div>

          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          {isSuccess && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
              축하 메시지가 전송되었습니다! 🎉
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "전송 중..." : "메시지 보내기"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

