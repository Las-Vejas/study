import { z } from "zod";

/**
 * Figures inside quiz Markdown: ```graph blocks (a JSON spec drawn as a chart) and ```svg blocks
 * (a drawing). Shared by the renderer and the API, so Claude gets the same errors the app would show.
 * The guide Claude reads is FIGURES_GUIDE below; keep it in step with docs/quiz.md.
 */

// ---------------------------------------------------------------------------------------------
// Maths expressions: a small parser for function plots. No eval, only these names.

const FUNCTIONS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  sign: Math.sign,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
};
const CONSTANTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E };

type Token = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
    } else if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
      if (!m) throw new Error(`Unexpected "${c}"`);
      out.push({ t: "num", v: Number(m[0]) });
      i += m[0].length;
    } else if (/[a-zπ]/i.test(c)) {
      const m = /^(π|[a-z][a-z0-9]*)/i.exec(src.slice(i))!;
      out.push({ t: "id", v: m[0].toLowerCase() });
      i += m[0].length;
    } else if ("+-*/^(),|×·−".includes(c)) {
      out.push({ t: "op", v: c === "×" || c === "·" ? "*" : c === "−" ? "-" : c });
      i++;
    } else {
      throw new Error(`Unexpected "${c}"`);
    }
  }
  return out;
}

export type CompiledExpression = (x: number) => number;

/** Compiles "2x^2 - 3sin(x) + 1" into a function of x. Throws an Error with a readable message. */
export function compileExpression(src: string): CompiledExpression {
  const tokens = tokenize(src);
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (v: string) => peek()?.t === "op" && peek()!.v === v;
  const expect = (v: string) => {
    if (!isOp(v)) throw new Error(`Expected "${v}"`);
    pos++;
  };

  function expr(): CompiledExpression {
    let left = term();
    while (isOp("+") || isOp("-")) {
      const op = tokens[pos++].v;
      const l = left;
      const r = term();
      left = op === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x);
    }
    return left;
  }
  // A factor can start a product without "*": 2x, 3(x+1), 2sin(x), x(x-1).
  const startsFactor = () => {
    const t = peek();
    return !!t && (t.t === "num" || t.t === "id" || (t.t === "op" && t.v === "("));
  };
  function term(): CompiledExpression {
    let left = unary();
    for (;;) {
      if (isOp("*") || isOp("/")) {
        const op = tokens[pos++].v;
        const l = left;
        const r = unary();
        left = op === "*" ? (x) => l(x) * r(x) : (x) => l(x) / r(x);
      } else if (startsFactor()) {
        const l = left;
        const r = power();
        left = (x) => l(x) * r(x);
      } else return left;
    }
  }
  function unary(): CompiledExpression {
    if (isOp("-")) {
      pos++;
      const v = unary();
      return (x) => -v(x);
    }
    if (isOp("+")) {
      pos++;
      return unary();
    }
    return power();
  }
  function power(): CompiledExpression {
    const base = primary();
    if (isOp("^")) {
      pos++;
      const exp = unary();
      return (x) => Math.pow(base(x), exp(x));
    }
    return base;
  }
  function primary(): CompiledExpression {
    const t = peek();
    if (!t) throw new Error("The expression ends too early");
    if (t.t === "num") {
      pos++;
      return () => t.v;
    }
    if (t.t === "op" && t.v === "(") {
      pos++;
      const inner = expr();
      expect(")");
      return inner;
    }
    if (t.t === "op" && t.v === "|") {
      pos++;
      const inner = expr();
      expect("|");
      return (x) => Math.abs(inner(x));
    }
    if (t.t === "id") {
      pos++;
      if (t.v === "x") return (x) => x;
      // Own properties only, so names like "constructor" never reach Object.prototype.
      if (Object.hasOwn(CONSTANTS, t.v)) {
        const c = CONSTANTS[t.v];
        return () => c;
      }
      const fn = Object.hasOwn(FUNCTIONS, t.v) ? FUNCTIONS[t.v] : undefined;
      if (!fn) throw new Error(`Unknown name "${t.v}". Use x, pi, e and ${Object.keys(FUNCTIONS).join(", ")}`);
      expect("(");
      const args = [expr()];
      while (isOp(",")) {
        pos++;
        args.push(expr());
      }
      expect(")");
      return (x) => fn(...args.map((a) => a(x)));
    }
    throw new Error(`Unexpected "${t.v}"`);
  }

  const result = expr();
  if (pos < tokens.length) throw new Error(`Unexpected "${tokens[pos].v}"`);
  return result;
}

// ---------------------------------------------------------------------------------------------
// Graph spec

const finite = z.number().finite();
const point = z.tuple([finite, finite]);
const expression = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .superRefine((src, ctx) => {
    try {
      compileExpression(src);
    } catch (e) {
      ctx.addIssue({ code: "custom", message: `Cannot read "${src}": ${(e as Error).message}` });
    }
  });

const axis = z
  .object({
    min: finite.optional(),
    max: finite.optional(),
    label: z.string().max(60).optional(),
    /** Distance between ticks; picked automatically when left out. */
    step: z.number().positive().finite().optional(),
    /** Category names for bar charts; bar points then use 0, 1, 2… as x. */
    categories: z.array(z.string().max(40)).max(40).optional(),
  })
  .strict()
  .refine((a) => a.min === undefined || a.max === undefined || a.min < a.max, { message: "min must be below max" });

export const graphSpecSchema = z
  .object({
    title: z.string().max(120).optional(),
    x: axis.optional(),
    y: axis.optional(),
    /** Width divided by height, 0.5 to 3. Default 1.6. */
    aspect: z.number().min(0.5).max(3).optional(),
    grid: z.boolean().optional(),
    functions: z
      .array(
        z
          .object({
            fn: expression,
            label: z.string().max(80).optional(),
            domain: point.optional(),
            dashed: z.boolean().optional(),
          })
          .strict(),
      )
      .max(6)
      .optional(),
    series: z
      .array(
        z
          .object({
            type: z.enum(["line", "scatter", "bar"]).default("line"),
            label: z.string().max(80).optional(),
            points: z.array(point).min(1).max(500),
            dashed: z.boolean().optional(),
          })
          .strict(),
      )
      .max(6)
      .optional(),
    points: z
      .array(z.object({ x: finite, y: finite, label: z.string().max(40).optional() }).strict())
      .max(30)
      .optional(),
    lines: z
      .array(
        z
          .object({ x: finite.optional(), y: finite.optional(), label: z.string().max(40).optional(), dashed: z.boolean().optional() })
          .strict()
          .refine((l) => (l.x === undefined) !== (l.y === undefined), { message: 'A line needs exactly one of "x" (vertical) or "y" (horizontal)' }),
      )
      .max(10)
      .optional(),
  })
  .strict()
  .refine((g) => (g.functions?.length ?? 0) + (g.series?.length ?? 0) + (g.points?.length ?? 0) > 0, {
    message: 'A graph needs at least one of "functions", "series" or "points"',
  });

export type GraphSpec = z.output<typeof graphSpecSchema>;

export function parseGraph(source: string): { ok: true; spec: GraphSpec } | { ok: false; error: string } {
  let json: unknown;
  try {
    json = JSON.parse(source);
  } catch (e) {
    return { ok: false, error: `The graph is not valid JSON: ${(e as Error).message}` };
  }
  const r = graphSpecSchema.safeParse(json);
  if (r.success) return { ok: true, spec: r.data };
  const issue = r.error.issues[0];
  const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
  return { ok: false, error: `${where}${issue.message}` };
}

// ---------------------------------------------------------------------------------------------
// SVG drawings

export const MAX_SVG_LENGTH = 20_000;

/** Checks an ```svg block. It is shown as an image, so scripts and external files never run or load. */
export function parseSvg(source: string): { ok: true; svg: string } | { ok: false; error: string } {
  const svg = source.trim();
  if (!/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) return { ok: false, error: "A drawing must be one <svg>…</svg> element" };
  if (svg.length > MAX_SVG_LENGTH) return { ok: false, error: `A drawing can be at most ${MAX_SVG_LENGTH} characters` };
  const open = /^<svg[^>]*>/i.exec(svg)![0];
  if (!/\sviewBox=/i.test(open)) return { ok: false, error: 'The <svg> needs a viewBox, e.g. viewBox="0 0 400 300", so it can scale' };
  if (/<script|<foreignObject|\son[a-z]+\s*=/i.test(svg)) return { ok: false, error: "Drawings cannot contain scripts, event handlers or foreignObject" };
  // An <img> only shows SVG that declares its namespace.
  const withNs = /\sxmlns=/i.test(open) ? svg : svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return { ok: true, svg: withNs };
}

// ---------------------------------------------------------------------------------------------
// Checking a whole Markdown text

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([a-z]+)[^\n]*\n([\s\S]*?)\n {0,3}\1[ \t]*$/gim;

/** Errors in the ```graph and ```svg blocks of a Markdown text (empty when all is well). */
export function checkFigures(markdown: string | null | undefined): string[] {
  if (!markdown) return [];
  const errors: string[] = [];
  let n = 0;
  for (const m of markdown.matchAll(FENCE)) {
    const lang = m[2].toLowerCase();
    if (lang !== "graph" && lang !== "svg") continue;
    n++;
    const r = lang === "graph" ? parseGraph(m[3]) : parseSvg(m[3]);
    if (!r.ok) errors.push(`${lang} block ${n}: ${r.error}`);
  }
  return errors;
}

/** Adds an issue per broken figure; use in a Zod superRefine on a Markdown field. */
export function refineFigures(value: string | null | undefined, ctx: z.RefinementCtx, path: (string | number)[] = []) {
  for (const message of checkFigures(value)) ctx.addIssue({ code: "custom", path, message });
}

/** The formatting guide Claude reads (quiz_generation_context) before writing questions. */
export const FIGURES_GUIDE = `Quiz text (prompt, options, explanation, markScheme, modelAnswer, and marking feedback) is Markdown.
- Maths: LaTeX in $…$ inline or $$…$$ on its own line, e.g. $v = u + at$, $$E_k = \\tfrac{1}{2}mv^2$$. A single newline is a line break.
- Graphs: a fenced block with the language "graph" holding JSON. The app draws it with axes, ticks and a legend in its own colours. Fields (all optional except one of functions/series/points):
  {"title": "…", "x": {"min": -5, "max": 5, "label": "t / s", "step": 1}, "y": {"min": 0, "max": 30, "label": "v / m s⁻¹"},
   "functions": [{"fn": "x^2 - 4", "label": "y = x² − 4", "domain": [-3, 3], "dashed": false}],
   "series": [{"type": "line" | "scatter" | "bar", "label": "…", "points": [[0, 0], [1, 2.5]]}],
   "points": [{"x": 2, "y": 0, "label": "A"}], "lines": [{"x": 2, "label": "x = 2", "dashed": true}, {"y": 9.8}],
   "aspect": 1.6, "grid": true}
  fn uses x and + - * / ^ ( ), |x|, implicit products (2x, 3sin(x)), pi, e and sin cos tan asin acos atan sinh cosh tanh sqrt cbrt abs exp ln log log2 floor ceil round sign min max pow. Angles are in radians.
  For a bar chart of categories set "x": {"categories": ["A", "B", "C"]} and use x = 0, 1, 2 in the points. Axes and ranges are worked out from the data when left out.
- Drawings: a fenced block with the language "svg" holding one <svg viewBox="…">…</svg> (at most ${MAX_SVG_LENGTH} characters) for diagrams: circuits, force diagrams, ray diagrams, geometry, apparatus. It is shown on a white panel in light and dark mode, so draw dark lines (e.g. #111) and use plain shapes, paths and <text>. No scripts, event handlers, foreignObject or external images.
- Use a graph or drawing when the question needs one (reading a graph, sketching, a labelled diagram); describe it in words as well, so the question still makes sense to someone who cannot see it. MCQ options can also hold a small graph or drawing.
Invalid graphs or drawings are rejected with an error saying what to fix.`;
