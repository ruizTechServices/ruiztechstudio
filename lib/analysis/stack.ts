import type { StackInfo, TreeEntry } from "../types";

const DEP_BADGES: [string, string][] = [
  ["next", "Next.js"], ["react", "React"], ["vue", "Vue"], ["svelte", "Svelte"],
  ["astro", "Astro"], ["vite", "Vite"], ["tailwindcss", "Tailwind CSS"],
  ["@supabase/supabase-js", "Supabase"], ["@supabase/ssr", "Supabase"],
  ["stripe", "Stripe"], ["@stripe/stripe-js", "Stripe"], ["prisma", "Prisma"],
  ["drizzle-orm", "Drizzle"], ["express", "Express"], ["fastify", "Fastify"],
  ["flask", "Flask"], ["electron", "Electron"], ["three", "Three.js"],
  ["openai", "OpenAI"], ["@anthropic-ai/sdk", "Anthropic"], ["ollama", "Ollama"],
  ["@mlc-ai/web-llm", "WebLLM"],
];

export function detectStack(
  pkg: Record<string, unknown> | null,
  entries: TreeEntry[]
): StackInfo {
  const badges = new Set<string>();
  let depCount = 0;

  const deps: Record<string, string> = {
    ...((pkg?.dependencies as Record<string, string>) ?? {}),
    ...((pkg?.devDependencies as Record<string, string>) ?? {}),
  };
  depCount = Object.keys(deps).length;
  for (const [dep, badge] of DEP_BADGES) {
    if (deps[dep]) badges.add(badge);
  }

  const paths = new Set(entries.map((e) => e.path.toLowerCase()));
  if (paths.has("tsconfig.json")) badges.add("TypeScript");
  if (paths.has("components.json")) badges.add("shadcn/ui");
  if (paths.has("netlify.toml")) badges.add("Netlify");
  if (paths.has("vercel.json")) badges.add("Vercel");
  if (paths.has("dockerfile") || paths.has("docker-compose.yml")) badges.add("Docker");
  if (paths.has("requirements.txt") || paths.has("pyproject.toml")) badges.add("Python");
  if (paths.has("cargo.toml")) badges.add("Rust");
  if (paths.has("go.mod")) badges.add("Go");

  return { badges: [...badges], depCount, hasPackageJson: pkg !== null };
}
