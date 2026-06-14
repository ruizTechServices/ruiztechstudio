import type { PartCategory } from "../types";

interface CategoryMeta {
  label: string;
  bay: string;
  color: string; // dot/chip color
}

export const CATEGORY_META: Record<PartCategory, CategoryMeta> = {
  component: { label: "Component", bay: "BODY SHOP", color: "#7DD3FC" },
  hook:      { label: "Hook",      bay: "ELECTRICAL", color: "#C4B5FD" },
  util:      { label: "Utility",   bay: "TOOLBOX", color: "#FFAE1A" },
  api:       { label: "API Handler", bay: "ENGINE BAY", color: "#FB7E45" },
  auth:      { label: "Auth Pattern", bay: "LOCKSMITH", color: "#F87171" },
  db:        { label: "Data Layer", bay: "DRIVETRAIN", color: "#34D399" },
  route:     { label: "Route",     bay: "CHASSIS", color: "#8FA3B8" },
  config:    { label: "Config",    bay: "SPEC SHEETS", color: "#6B7A8C" },
  style:     { label: "Style",     bay: "PAINT BOOTH", color: "#E879B9" },
  test:      { label: "Test",      bay: "INSPECTION", color: "#5EEAD4" },
  doc:       { label: "Doc",       bay: "MANUALS", color: "#9CA3AF" },
  asset:     { label: "Asset",     bay: "TRIM", color: "#737E8C" },
  other:     { label: "Other",     bay: "MISC", color: "#5C6670" },
};

/** Bays shown in the reusable-parts garage view, in display order. */
export const BAY_ORDER: PartCategory[] = ["component", "hook", "util", "api", "auth", "db"];
