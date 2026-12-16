import { repositoryImage, repositoryImageParams } from "@/lib/repository-blog";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = repositoryImageParams;
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const image = repositoryImage(slug, file);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image.data), { headers: { "Content-Type": image.mime, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
}
