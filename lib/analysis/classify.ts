import type { PartCategory } from "../types";

// Deterministic, path-based classification. No AI, no network — pure function.

const CONFIG_NAMES = new Set([
  "package.json", "package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lockb",
  "tsconfig.json", "jsconfig.json", "netlify.toml", "vercel.json", "components.json",
  "postcss.config.mjs", "postcss.config.js", "tailwind.config.js", "tailwind.config.ts",
  ".gitignore", ".gitattributes", ".prettierrc", ".eslintrc.json", "eslint.config.mjs",
  "dockerfile", "docker-compose.yml", "docker-compose.yaml", "makefile",
  "requirements.txt", "pyproject.toml", "cargo.toml", "go.mod", "go.sum",
]);

const ASSET_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".svg",
  ".woff", ".woff2", ".ttf", ".otf", ".eot", ".mp4", ".mp3", ".wav", ".pdf",
]);
const STYLE_EXT = new Set([".css", ".scss", ".sass", ".less"]);
const CODE_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".py", ".go", ".rs", ".rb", ".php", ".vue", ".svelte",
]);

const APP_ROUTE_FILES = new Set([
  "page.tsx", "page.jsx", "page.ts", "page.js",
  "layout.tsx", "layout.jsx", "layout.ts", "layout.js",
  "template.tsx", "loading.tsx", "error.tsx", "not-found.tsx", "global-error.tsx",
]);

export function classifyFile(path: string): PartCategory {
  const lower = path.toLowerCase();
  const segs = lower.split("/");
  const file = segs[segs.length - 1];
  const origFile = path.split("/").pop() ?? path;
  const dot = file.lastIndexOf(".");
  const ext = dot >= 0 ? file.slice(dot) : "";

  if (ASSET_EXT.has(ext) || segs.includes("public") || segs.includes("assets") || segs.includes("fonts"))
    return "asset";
  if (
    segs.includes("__tests__") || segs.includes("tests") || segs.includes("test") ||
    segs.includes("e2e") || /\.(test|spec)\.[cm]?[jt]sx?$/.test(file)
  )
    return "test";
  if (ext === ".md" || ext === ".mdx" || segs.includes("docs") || file.startsWith("license"))
    return "doc";
  if (CONFIG_NAMES.has(file) || /\.config\.[cm]?[jt]s$/.test(file) || file.startsWith(".env"))
    return "config";
  if (STYLE_EXT.has(ext)) return "style";
  if (
    ext === ".sql" || ext === ".prisma" ||
    segs.includes("migrations") || segs.includes("prisma") || segs.includes("drizzle") ||
    segs.includes("supabase") || file === "schema.ts" || file === "db.ts" || file === "db.js" ||
    file === "database.ts" || file === "database.types.ts"
  )
    return "db";
  if (/(auth|login|signup|sign-in|sign-up|signin|session|oauth)/.test(lower) && CODE_EXT.has(ext))
    return "auth";
  if (
    /(^|\/)(app|src\/app)\/api\//.test(lower) ||
    /(^|\/)(pages|src\/pages)\/api\//.test(lower) ||
    file === "route.ts" || file === "route.js" ||
    (segs.includes("api") && CODE_EXT.has(ext))
  )
    return "api";
  if ((segs.includes("hooks") || /^use[A-Z]/.test(origFile)) && CODE_EXT.has(ext)) return "hook";
  const inApp = /(^|\/)(app|src\/app)\//.test(lower);
  const inPages = /(^|\/)(pages|src\/pages)\//.test(lower);
  if ((inApp && APP_ROUTE_FILES.has(file)) || (inPages && CODE_EXT.has(ext))) return "route";
  if (file === "middleware.ts" || file === "middleware.js") return "route";
  if (segs.includes("components") || segs.includes("ui") || ext === ".vue" || ext === ".svelte" || ext === ".tsx" || ext === ".jsx")
    return "component";
  if (
    segs.includes("lib") || segs.includes("utils") || segs.includes("helpers") ||
    segs.includes("services") || segs.includes("scripts")
  )
    return "util";
  if (CODE_EXT.has(ext)) return "util";
  return "other";
}
