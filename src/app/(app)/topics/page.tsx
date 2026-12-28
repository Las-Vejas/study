import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { PapersManager } from "@/components/topics/papers-manager";
import { TopicsManager } from "@/components/topics/topics-manager";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { missingTopics } from "@/lib/bracket-topics";
import { requireUser } from "@/server/auth";
import { listPapers, listTopics } from "@/server/data";
import { db } from "@/server/db";
import { savedTopicLists } from "@/server/services/bracket";

export const metadata: Metadata = { title: "Topics" };

export default async function TopicsPage({ searchParams }: PageProps<"/topics">) {
  const user = await requireUser();
  const { subject: subjectParam } = await searchParams;
  const subjects = await db.subject.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
  if (subjects.length === 0) {
    return (
      <Screen title="Topics">
        <EmptyState
          title="No subjects yet"
          description="Add a subject first, then add its topics here."
          action={
            <Button asChild>
              <Link href="/subjects">Add a subject</Link>
            </Button>
          }
        />
      </Screen>
    );
  }
  const subject = subjects.find((s) => s.id === subjectParam) ?? subjects[0];
  const [topics, papers, lists] = await Promise.all([listTopics(user.id, subject.id), listPapers(user.id, subject.id), savedTopicLists(user.id)]);

  return (
    <Screen title={subject.name} detail={`${topics.length} topic${topics.length === 1 ? "" : "s"}, ${papers.length} paper${papers.length === 1 ? "" : "s"}`}>
      <Tabs defaultValue="topics">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <TabsList>
            <TabsTrigger value="topics">Topics</TabsTrigger>
            <TabsTrigger value="papers">Papers</TabsTrigger>
          </TabsList>
          <SubjectSwitcher subjects={subjects} value={subject.id} />
        </div>
        <TabsContent value="topics">
          <TopicsManager key={subject.id} subjectId={subject.id} topics={topics} fromBracket={missingTopics(subject.code, topics, lists).length} />
        </TabsContent>
        <TabsContent value="papers">
          <PapersManager key={subject.id} subjectId={subject.id} papers={papers} />
        </TabsContent>
      </Tabs>
    </Screen>
  );
}
