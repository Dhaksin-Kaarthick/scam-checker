import { check } from "@/lib/check";
import { bad, checkLimit, handle } from "@/lib/http";
import { isMock, services } from "@/lib/sarvam";
import { MAX_TEXT } from "@/lib/text";
import { isLanguage } from "@/lib/translate";

export const maxDuration = 120;

export const POST = (request: Request) =>
  handle(async () => {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (text.length < 10) throw bad("Add the message, or tell me what the caller said.");
    if (text.length > MAX_TEXT) throw bad(`That is too long to check at once. Keep it under ${MAX_TEXT} characters.`);
    if (!isLanguage(body?.language)) throw bad("Please choose a language.");
    checkLimit(request, "check", 40);
    return { ...(await check(text, body.language, services)), mock: isMock };
  });
