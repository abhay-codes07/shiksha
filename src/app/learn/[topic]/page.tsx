import { notFound } from "next/navigation";
import { Lesson } from "@/components/learn/Lesson";
import { getTopic, TOPICS } from "@/content/topics";

export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic: topic.id }));
}

export default async function TopicPage({ params }: PageProps<"/learn/[topic]">) {
  const { topic: topicId } = await params;
  const topic = getTopic(topicId);
  if (!topic) notFound();

  return <Lesson topic={topic} />;
}
