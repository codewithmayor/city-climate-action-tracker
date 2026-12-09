import { handleImport } from "./handler";

export async function POST(request: Request) {
  return handleImport(request, process.env.OPENAI_API_KEY?.trim());
}
