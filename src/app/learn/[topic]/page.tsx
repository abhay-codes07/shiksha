import { notFound } from "next/navigation";
import { Lesson } from "@/components/Lesson";
import { Page } from "@/components/ui";
import { TOPICS } from "@/content/topics";

export const generateStaticParams = () => TOPICS.map((topic) => ({ topic: topic.id }));

export default async function TopicPage({ params }: PageProps<"/learn/[topic]">) {
  const { topic: id } = await params;
  const topic = TOPICS.find((topic) => topic.id === id);
  if (!topic) notFound();
  return <Page><Lesson topic={topic} /></Page>;
}
