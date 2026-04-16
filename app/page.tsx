import { KanbanBoard } from "@/components/KanbanBoard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 text-slate-900 font-sans">
      <KanbanBoard />
    </main>
  );
}
