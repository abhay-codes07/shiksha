import { TopicGrid } from "@/components/learn/TopicGrid";

export default function LearnPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold">Pick a topic</h1>
      <TopicGrid />
    </div>
  );
}
