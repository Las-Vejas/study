import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders a docs page. Internal links use Next.js navigation. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-sm sm:prose-base prose-neutral max-w-none [&>:first-child]:mt-0 dark:prose-invert prose-headings:scroll-mt-20 prose-headings:font-[550] prose-a:text-primary-text prose-a:no-underline hover:prose-a:underline prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:text-foreground prose-table:text-sm prose-th:text-left">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
          // Wide tables scroll instead of stretching the page on a phone.
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
