import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { PapersManager } from "@/components/topics/papers-manager";
import { TopicsManager } from "@/components/topics/topics-manager";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requireUser } from "@/server/auth";
import { listPapers, listTopics } from "@/server/data";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Topics" };

export default async function TopicsPage({ searchParams }: PageProps<"/topics">) {
  const user = await requireUser();
  const { subject: subjectParam } = await searchParams;
  const subjects = await db.subject.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  if (subjects.length === 0) {
    return (
      <>
        <PageHeader title="Topics" />
        <EmptyState
          title="No subjects yet"
          description="Add a subject first, then add its topics here."
          action={
            <Button asChild>
              <Link href="/subjects">Add a subject</Link>
            </Button>
          }
        />
      </>
    );
  }
  const subject = subjects.find((s) => s.id === subjectParam) ?? subjects[0];
  const [topics, papers] = await Promise.all([listTopics(user.id, subject.id), listPapers(user.id, subject.id)]);

  return (
    <>
      <PageHeader title="Topics" description={`Topics and papers for ${subject.name}.`}>
        <SubjectSwitcher subjects={subjects} value={subject.id} />
      </PageHeader>
      <Tabs defaultValue="topics">
        <TabsList className="mb-4">
          <TabsTrigger value="topics">Topics ({topics.length})</TabsTrigger>
          <TabsTrigger value="papers">Papers ({papers.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="topics">
          <TopicsManager key={subject.id} subjectId={subject.id} topics={topics} />
        </TabsContent>
        <TabsContent value="papers">
          <PapersManager key={subject.id} subjectId={subject.id} papers={papers} />
        </TabsContent>
      </Tabs>
    </>
  );
}
