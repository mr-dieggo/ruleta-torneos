import type { APIRoute } from "astro";
import { llmsTxt } from "../lib/seo";

export const GET: APIRoute = ({ site }) => new Response(llmsTxt(site!));
