import { describe, expect, it } from "vitest";
import { checkQuestionRelations } from "@/lib/question-rules";

const physics = { id: "physics" };
const kinematics = { id: "t-kin", subjectId: "physics" };
const csTopic = { id: "t-cs", subjectId: "cs" };

describe("topic must belong to the question's subject", () => {
  it("passes when topic and paper belong to the subject", () => {
    expect(
      checkQuestionRelations("physics", {
        subject: physics,
        topic: kinematics,
        paperId: "p1",
        paper: { id: "p1", subjectId: "physics" },
      }),
    ).toBeNull();
  });

  it("rejects a topic from another subject", () => {
    expect(checkQuestionRelations("physics", { subject: physics, topic: csTopic })).toEqual({
      topicId: "Topic does not belong to the selected subject",
    });
  });

  it("rejects a paper from another subject", () => {
    expect(
      checkQuestionRelations("physics", {
        subject: physics,
        topic: kinematics,
        paperId: "p9",
        paper: { id: "p9", subjectId: "cs" },
      }),
    ).toEqual({ paperId: "Paper does not belong to the selected subject" });
  });

  it("reports missing subject, topic and paper", () => {
    expect(checkQuestionRelations("nope", { subject: null, topic: null, paperId: "x", paper: null })).toEqual({
      subjectId: "Subject not found",
      topicId: "Topic not found",
      paperId: "Paper not found",
    });
  });
});
