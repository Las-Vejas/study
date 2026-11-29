import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { cn } from "@/lib/utils";
import { parseSvg } from "@/lib/quiz-figures";
import { FigureError, QuizDrawing, QuizGraph } from "./quiz-graph";
import "katex/dist/katex.min.css";

const remarkPlugins = [remarkGfm, remarkMath, remarkBreaks];
// Bad LaTeX shows as red source text instead of breaking the question.
const rehypePlugins: [typeof rehypeKatex, { throwOnError: boolean; strict: boolean }][] = [[rehypeKatex, { throwOnError: false, strict: false }]];

const blockComponents: Components = {
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5 first:mt-0 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5 first:mt-0 last:mb-0">{children}</ol>,
  h1: ({ children }) => <p className="my-2 text-[1.15em] font-semibold first:mt-0">{children}</p>,
  h2: ({ children }) => <p className="my-2 text-[1.1em] font-semibold first:mt-0">{children}</p>,
  h3: ({ children }) => <p className="my-2 font-semibold first:mt-0">{children}</p>,
  h4: ({ children }) => <p className="my-2 font-semibold first:mt-0">{children}</p>,
  blockquote: ({ children }) => <blockquote className="my-2 rounded-lg bg-muted/60 px-3 py-2 text-muted-foreground">{children}</blockquote>,
  // ```graph and ```svg blocks become figures; other code blocks stay code.
  pre: ({ node, children }) => {
    const code = node?.children[0];
    if (code?.type === "element" && code.tagName === "code") {
      const cls = ([] as unknown[]).concat(code.properties.className ?? []).map(String);
      const source = code.children.map((c) => (c.type === "text" ? c.value : "")).join("").replace(/\n$/, "");
      if (cls.includes("language-graph")) return <QuizGraph source={source} />;
      if (cls.includes("language-svg")) {
        const r = parseSvg(source);
        if (!r.ok) return <FigureError kind="drawing" error={r.error} source={source} />;
        const title = /<title>([^<]*)<\/title>/i.exec(r.svg)?.[1];
        return <QuizDrawing svg={r.svg} alt={title} />;
      }
    }
    return <pre className="my-2 overflow-x-auto rounded-xl bg-muted p-3 font-mono text-[0.85em] leading-relaxed first:mt-0 last:mb-0">{children}</pre>;
  },
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto first:mt-0 last:mb-0">
      <table className="w-full text-[0.9em]">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b px-2 py-1.5 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-b px-2 py-1.5 align-top">{children}</td>,
  hr: () => <hr className="my-3" />,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="underline decoration-primary underline-offset-2">
      {children}
    </a>
  ),
  img: ({ src, alt }) =>
    // eslint-disable-next-line @next/next/no-img-element
    typeof src === "string" ? <img src={src} alt={alt ?? ""} className="my-2 max-h-80 rounded-xl" /> : null,
};

// Options sit inside a button: no block paragraphs and no links.
const inlineComponents: Components = {
  ...blockComponents,
  p: ({ children }) => <span className="block [&+&]:mt-1">{children}</span>,
  a: ({ children }) => <span className="underline">{children}</span>,
};

/**
 * Markdown for quiz text written by Claude or the user: question prompts, options, explanations,
 * mark schemes, model answers and feedback. Supports GitHub markdown, single line breaks and
 * LaTeX maths ($…$ inline, $$…$$ display). Text keeps the size and colour of where it sits.
 */
export function QuizMarkdown({ children, inline = false, className }: { children: string | null | undefined; inline?: boolean; className?: string }) {
  if (!children) return null;
  const Wrapper = inline ? "span" : "div";
  return (
    <Wrapper
      className={cn(
        "min-w-0 break-words [&_.katex-display]:my-2 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_strong]:font-semibold",
        "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.88em]",
        inline && "block",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={inline ? inlineComponents : blockComponents}>
        {children}
      </ReactMarkdown>
    </Wrapper>
  );
}

/** Plain text for one-line previews (lists, titles): drops markdown and maths markers. */
export function stripQuizMarkdown(text: string): string {
  return text
    .replace(/^ {0,3}(`{3,}|~{3,})[ \t]*graph[^\n]*\n[\s\S]*?\n {0,3}\1[ \t]*$/gim, " [graph] ")
    .replace(/^ {0,3}(`{3,}|~{3,})[ \t]*svg[^\n]*\n[\s\S]*?\n {0,3}\1[ \t]*$/gim, " [drawing] ")
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]+)\$/g, "$1")
    .replace(/`{1,3}([^`]*)`{1,3}/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(^|\W)(\*|_)(\S(?:.*?\S)?)\2(?=\W|$)/g, "$1$3")
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
