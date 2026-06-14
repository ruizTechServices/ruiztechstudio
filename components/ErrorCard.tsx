import { AlertTriangle } from "lucide-react";

export default function ErrorCard({ message }: { message: string }) {
  return (
    <section className="border border-[#f87171]/40 bg-[#f87171]/5 p-5 flex items-start gap-3">
      <AlertTriangle size={18} className="text-[#f87171] shrink-0 mt-0.5" />
      <div>
        <p className="tag text-[#f87171] mb-1">Engine trouble</p>
        <p className="text-sm text-steel">{message}</p>
      </div>
    </section>
  );
}
