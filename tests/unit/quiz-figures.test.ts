import { describe, expect, it } from "vitest";
import { checkFigures, compileExpression, parseGraph, parseSvg } from "@/lib/quiz-figures";
import { quizQuestionInput } from "@/lib/schemas/quiz";
import { stripQuizMarkdown } from "@/components/quiz/quiz-markdown";

describe("compileExpression", () => {
  const at = (src: string, x: number) => compileExpression(src)(x);

  it("follows precedence and right-associative powers", () => {
    expect(at("1 + 2 * 3", 0)).toBe(7);
    expect(at("2^3^2", 0)).toBe(512);
    expect(at("-x^2", 3)).toBe(-9);
    expect(at("(1 + x) / 2", 3)).toBe(2);
  });

  it("reads implicit products, functions, constants and |x|", () => {
    expect(at("2x", 4)).toBe(8);
    expect(at("3(x + 1)", 1)).toBe(6);
    expect(at("2sin(x)", Math.PI / 2)).toBeCloseTo(2);
    expect(at("x(x - 1)", 3)).toBe(6);
    expect(at("|x - 5|", 2)).toBe(3);
    expect(at("ln(e) + log(100) + max(1, x)", 7)).toBeCloseTo(10);
    expect(at("pi", 0)).toBeCloseTo(Math.PI);
    expect(at("2 × x − 1", 3)).toBe(5);
  });

  it("refuses anything else instead of evaluating it", () => {
    expect(() => compileExpression("alert(1)")).toThrow(/Unknown name "alert"/);
    expect(() => compileExpression("constructor")).toThrow(/Unknown name/);
    expect(() => compileExpression("x +")).toThrow(/ends too early/);
    expect(() => compileExpression("(x")).toThrow(/Expected "\)"/);
    expect(() => compileExpression("x; 1")).toThrow(/Unexpected ";"/);
  });
});

describe("parseGraph", () => {
  it("accepts a function plot", () => {
    const r = parseGraph(JSON.stringify({ x: { min: -3, max: 3 }, functions: [{ fn: "x^2 - 4", label: "y" }] }));
    expect(r.ok).toBe(true);
  });

  it("explains what is wrong", () => {
    expect(parseGraph("{ nope")).toMatchObject({ ok: false, error: expect.stringMatching(/not valid JSON/) });
    expect(parseGraph("{}")).toMatchObject({ ok: false, error: expect.stringMatching(/at least one of/) });
    expect(parseGraph(JSON.stringify({ functions: [{ fn: "foo(x)" }] }))).toMatchObject({ ok: false, error: expect.stringMatching(/functions\.0\.fn.*Unknown name "foo"/) });
    expect(parseGraph(JSON.stringify({ points: [{ x: 1, y: 1 }], colour: "red" }))).toMatchObject({ ok: false });
    expect(parseGraph(JSON.stringify({ points: [{ x: 1, y: 1 }], lines: [{ x: 1, y: 2 }] }))).toMatchObject({ ok: false, error: expect.stringMatching(/exactly one/) });
  });
});

describe("parseSvg", () => {
  it("adds the namespace an <img> needs", () => {
    const r = parseSvg('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');
    expect(r).toMatchObject({ ok: true, svg: expect.stringContaining('xmlns="http://www.w3.org/2000/svg"') });
  });

  it("refuses scripts, handlers, missing viewBox and non-svg", () => {
    expect(parseSvg('<svg viewBox="0 0 1 1"><script>x()</script></svg>').ok).toBe(false);
    expect(parseSvg('<svg viewBox="0 0 1 1"><rect onclick="x()"/></svg>').ok).toBe(false);
    expect(parseSvg('<svg width="10"><rect/></svg>')).toMatchObject({ ok: false, error: expect.stringMatching(/viewBox/) });
    expect(parseSvg("<div></div>").ok).toBe(false);
  });
});

describe("checkFigures and the question schema", () => {
  const good = 'Read the graph.\n\n```graph\n{"functions":[{"fn":"2x+1"}]}\n```\n\nThen answer.';
  const bad = 'Look:\n\n```svg\n<svg><rect/></svg>\n```';

  it("finds errors only in graph and svg blocks", () => {
    expect(checkFigures(good)).toEqual([]);
    expect(checkFigures("```js\nnot checked {\n```")).toEqual([]);
    expect(checkFigures(bad)).toEqual([expect.stringMatching(/^svg block 1: .*viewBox/)]);
  });

  it("rejects a question with a broken figure, naming the field", () => {
    const base = { subjectId: "s", topicId: "t", type: "MCQ", options: ["a", "b"], correctIndex: 0 };
    expect(quizQuestionInput.safeParse({ ...base, prompt: good }).success).toBe(true);
    const r = quizQuestionInput.safeParse({ ...base, prompt: "Which?", options: ["a", bad] });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["options", 1]);
  });
});

describe("stripQuizMarkdown", () => {
  it("gives a plain one-line preview", () => {
    expect(stripQuizMarkdown("**Find** $v$ when `t = 2`\n\n```graph\n{}\n```")).toBe("Find v when t = 2 [graph]");
    expect(stripQuizMarkdown("snake_case stays")).toBe("snake_case stays");
  });
});
