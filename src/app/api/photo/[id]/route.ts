import { bad, handle } from "@/lib/http";
import { getPhotoText } from "@/lib/sarvam";

export const GET = (_request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { id } = await params;
    if (!/^[\w-]{1,100}$/.test(id)) throw bad("That photo wasn't found.");
    return { text: await getPhotoText(id) };
  });
