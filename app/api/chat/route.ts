/**
 * Chat API Route
 * Endpoint untuk chatbot dengan OpenRouter integration
 */

import { NextRequest } from "next/server";
import { ErrorCode } from "@/enums/error-code";
import type { ApiResponse } from "@/types/api-response";
import { buildContext, combineContext, isRelevantQuery } from "@/lib/chatbot/context";
import { buildSystemPrompt } from "@/lib/chatbot/prompt";
import { chatWithAI } from "@/lib/chatbot/openrouter";

interface ChatRequest {
  message: string;
  history?: Array<{ role: string; content: string }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { message, history = [] } = body;

    // Validate input
    if (!message || typeof message !== "string" || message.trim().length === 0) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Message is required",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Limit message length
    if (message.length > 500) {
      const response: ApiResponse<never> = {
        success: false,
        error: {
          code: ErrorCode.INVALID_PARAMS,
          message: "Message too long. Maximum 500 characters.",
        },
      };
      return Response.json(response, { status: 400 });
    }

    // Cek relevansi query sebelum memanggil AI
    if (!isRelevantQuery(message)) {
      const responseData: ApiResponse<{ response: string }> = {
        success: true,
        data: {
          response:
            "Maaf, saya kurang mengerti. Saya adalah asisten khusus wisata Banyuwangi. Ada yang bisa saya bantu terkait destinasi liburanmu di sini?",
        },
      };
      return Response.json(responseData);
    }

    // Build context from database
    const context = await buildContext(message);
    const contextString = combineContext(context);

    // Build system prompt with context
    const systemPrompt = buildSystemPrompt(contextString);

    // Build messages array
    const messages = [
      { role: "system" as const, content: systemPrompt },
      // Include last 5 messages from history for context
      ...history.slice(-5).map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user" as const, content: message },
    ];

    // Call OpenRouter API with retry logic to bypass moderation models
    let aiResponse = await chatWithAI(messages);
    let retryCount = 0;

    // Kadang openrouter/free me-route ke model moderasi konten seperti nemotron-safety yang hanya membalas status aman.
    // Jika itu terjadi, kita panggil ulang API agar mendapat model text-gen.
    while (
      (aiResponse.includes("User Safety:") || aiResponse.includes("Response Safety:")) &&
      retryCount < 3
    ) {
      console.log(`Hit moderation model, retrying... (attempt ${retryCount + 1})`);
      aiResponse = await chatWithAI(messages);
      retryCount++;
    }

    const responseData: ApiResponse<{ response: string }> = {
      success: true,
      data: { response: aiResponse },
    };

    return Response.json(responseData);
  } catch (error) {
    console.error("Chat API error:", error);

    const response: ApiResponse<never> = {
      success: false,
      error: {
        code: ErrorCode.INTERNAL_ERROR,
        message:
          error instanceof Error
            ? error.message
            : "Failed to process chat request",
      },
    };

    return Response.json(response, { status: 500 });
  }
}
