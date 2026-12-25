import { bad, checkLimit, handle } from "@/lib/http";
import { startPhoto } from "@/lib/sarvam";
import { isLanguage } from "@/lib/translate";

export const POST = (request: Request) =>
  handle(async () => {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    const language = form?.get("language");
    if (!(file instanceof File) || !["image/jpeg", "image/png"].includes(file.type)) throw bad("Please choose a JPG or PNG photo.");
    if (file.size === 0 || file.size > 4 * 1024 * 1024) throw bad("That photo is empty or too large.");
    if (!isLanguage(language)) throw bad("Please choose the language on the paper.");
    checkLimit(request, "photo", Number(process.env.PHOTOS_PER_DAY) || 10);
    return { jobId: await startPhoto(file, language) };
  });
