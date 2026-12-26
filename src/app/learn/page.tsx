import { TopicGrid } from "@/components/learn/TopicGrid";
import { Page } from "@/components/ui/Page";

export default function LearnPage() {
  return (
    <Page>
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Pick a topic</h1>
        <TopicGrid />
      </div>
    </Page>
  );
}
