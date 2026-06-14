import type { WarehousePart } from "../types";

function cdata(s: string): string {
  return `<![CDATA[${s.split("]]>").join("]]]]><![CDATA[>")}]]>`;
}

function langFromPath(path: string): string {
  const ext = path.slice(path.lastIndexOf(".") + 1);
  return ext || "text";
}

function partXml(p: WarehousePart, indent = "  "): string {
  const code = p.code
    ? `${indent}  <code language="${langFromPath(p.path)}">${cdata(p.code)}</code>`
    : `${indent}  <code_unavailable>Fetch from source: ${p.blobUrl}</code_unavailable>`;
  return [
    `${indent}<part name="${p.name}" category="${p.category}" reusability_score="${p.score}">`,
    `${indent}  <source repo="${p.repo}" branch="${p.branch}" path="${p.path}" url="${p.blobUrl}" />`,
    code,
    `${indent}</part>`,
  ].join("\n");
}

/** Single-part adaptation prompt. */
export function partToXmlPrompt(p: WarehousePart): string {
  return [
    `<task>`,
    `  <objective>Integrate this proven, reusable part into my current project.</objective>`,
    partXml(p),
    `  <instructions>`,
    `    - Adapt import paths and naming to this project's structure.`,
    `    - Preserve strict separation of concerns; keep the part modular.`,
    `    - Do not change the part's core logic unless required by this codebase.`,
    `    - Flag any dependencies this part requires that the project is missing.`,
    `  </instructions>`,
    `</task>`,
  ].join("\n");
}

/** Multi-part build sheet: the "new car shell + chosen parts" assembly prompt. */
export function buildSheetXml(parts: WarehousePart[]): string {
  return [
    `<task>`,
    `  <objective>`,
    `    Assemble a new project using the proven parts below, harvested from my previous codebases.`,
    `    Describe the new project's requirements in the project_shell block, then integrate every part.`,
    `  </objective>`,
    `  <project_shell>`,
    `    <!-- DESCRIBE YOUR NEW PROJECT HERE: stack, purpose, structure -->`,
    `  </project_shell>`,
    `  <parts_manifest count="${parts.length}">`,
    ...parts.map((p) => partXml(p, "    ")),
    `  </parts_manifest>`,
    `  <instructions>`,
    `    - Wire the parts together respecting separation of concerns.`,
    `    - Adapt imports, types, and naming to the new project's conventions.`,
    `    - List any gaps the parts do not cover, before writing new code.`,
    `  </instructions>`,
    `</task>`,
  ].join("\n");
}
