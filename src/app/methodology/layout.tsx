import { MethodologySidebar } from "./MethodologySidebar";

export default function MethodologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <MethodologySidebar />
        <div className="min-w-0 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
          {children}
        </div>
      </div>
    </div>
  );
}
