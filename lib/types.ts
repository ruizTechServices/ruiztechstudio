// Shared domain types for ruizTechStudio — The Garage

export interface RepoRef {
  owner: string;
  repo: string;
}

export interface RepoMeta {
  fullName: string;
  description: string | null;
  defaultBranch: string;
  language: string | null;
  pushedAt: string;
  stars: number;
  htmlUrl: string;
}

export interface TreeEntry {
  path: string;
  type: "blob" | "tree";
  size?: number;
}

export type PartCategory =
  | "component"
  | "hook"
  | "util"
  | "api"
  | "auth"
  | "db"
  | "route"
  | "config"
  | "style"
  | "test"
  | "doc"
  | "asset"
  | "other";

export interface Part {
  path: string;
  name: string;
  dir: string;
  category: PartCategory;
  score: number;
  reusable: boolean;
  blobUrl: string;
}

export interface StackInfo {
  badges: string[];
  depCount: number;
  hasPackageJson: boolean;
}

export interface Signals {
  readme: boolean;
  tests: boolean;
  ci: boolean;
  envExample: boolean;
  docsFolder: boolean;
  license: boolean;
}

export type ScanStep = "meta" | "tree" | "pkg" | "classify" | "organize";

export interface ScanResult {
  ref: RepoRef;
  meta: RepoMeta;
  stack: StackInfo;
  signals: Signals;
  parts: Part[];
  counts: Record<PartCategory, number>;
  totalFiles: number;
  truncated: boolean;
  scannedAt: number;
}

export interface ShelfEntry {
  fullName: string;
  url: string;
  scannedAt: number;
  reusableCount: number;
  totalFiles: number;
}

export interface WarehousePart {
  id: string; // `${repo}:${path}`
  name: string;
  path: string;
  category: PartCategory;
  score: number;
  repo: string;
  branch: string;
  blobUrl: string;
  code: string | null;
  savedAt: number;
  internalDeps?: number | null;
}

// v2.1: import entanglement (counted when code is cached on shelve)
export interface DepInfo {
  internalDeps: number;
}
