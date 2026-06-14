import type { StackInfo } from "@/lib/types";

export default function StackBadges({ stack }: { stack: StackInfo }) {
  if (stack.badges.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {stack.badges.map((b) => (
        <span
          key={b}
          className="tag border border-amber/40 text-amber px-2.5 py-1 bg-amber/5"
        >
          {b}
        </span>
      ))}
      {stack.hasPackageJson && (
        <span className="tag border border-line text-dim px-2.5 py-1">
          {stack.depCount} deps
        </span>
      )}
    </div>
  );
}
