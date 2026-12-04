// Builds AN-AMO-paper.docx. All numbers come from ../results/paper_data.json (written by experiments/analyze.py).
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType, HeadingLevel,
  WidthType, ShadingType, BorderStyle, TabStopType, LevelFormat, Footer, PageNumber,
  Math: DMath, MathRun, MathSubScript, MathSuperScript, MathSubSuperScript, MathFraction, MathRoundBrackets, MathSum,
} = require("docx");

const D = JSON.parse(fs.readFileSync("../results/paper_data.json", "utf8"));
const REFS = JSON.parse(fs.readFileSync("refs.json", "utf8"));
const KEYS = REFS.map((r) => r.key);
const FONT = "Times New Roman";

// ---------- helpers ----------
const ci = (...ks) => "[" + ks.map((k) => { const i = KEYS.indexOf(k); if (i < 0) throw new Error("missing ref " + k); return i + 1; }).join(", ") + "]";
const pf = (p) => (p < 0.001 ? "< 0.001" : p.toFixed(3));
const f2 = (x) => x.toFixed(2);
const wtl = (o) => `${o.w.length}/${o.t.length}/${o.l.length}`;
const list = (a) => (a.length ? a.join(", ") : "none");
const P = (text, o = {}) => new Paragraph({
  alignment: o.align || AlignmentType.JUSTIFIED, spacing: { after: o.after ?? 120, line: 276 }, indent: o.indent, keepNext: o.keepNext,
  children: Array.isArray(text) ? text : [new TextRun({ text, bold: o.bold, italics: o.italics, size: o.size })],
});
const R = (text, o = {}) => new TextRun({ text, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const bullet = (t) => new Paragraph({ numbering: { reference: "b", level: 0 }, spacing: { after: 60 }, alignment: AlignmentType.JUSTIFIED, children: Array.isArray(t) ? t : [new TextRun(t)] });
const caption = (t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: [new TextRun({ text: t, size: 20 })] });
const tcap = (t) => new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 }, children: [new TextRun({ text: t, size: 20 })] });
const code = (t, o = {}) => new Paragraph({ spacing: { after: 20 }, indent: { left: 360 + (o.lvl || 0) * 360 }, children: [new TextRun({ text: t, size: 20, font: "Courier New" })] });

// math helpers (native Word equations)
const m = (s) => new MathRun(s);
const sub = (b, s) => new MathSubScript({ children: [m(b)], subScript: [m(s)] });
const ssub = (b, s, p) => new MathSubSuperScript({ children: [m(b)], subScript: [m(s)], superScript: [m(p)] });
const br = (...c) => new MathRoundBrackets({ children: c });
const fr = (n, d) => new MathFraction({ numerator: n, denominator: d });
const eqm = (children, n) => new Paragraph({
  spacing: { before: 60, after: 120 },
  tabStops: [{ type: TabStopType.CENTER, position: 4513 }, { type: TabStopType.RIGHT, position: 9026 }],
  children: [new TextRun("\t"), new DMath({ children }), new TextRun("\t(" + n + ")")],
});

const eqt = (text, n) => new Paragraph({
  spacing: { before: 60, after: 120 },
  tabStops: [{ type: TabStopType.CENTER, position: 4513 }, { type: TabStopType.RIGHT, position: 9026 }],
  children: [new TextRun({ text: "\t" + text + "\t(" + n + ")", italics: true })],
});
const border = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, rows, o = {}) {
  const sz = o.size || 17;
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0, cantSplit: true,
      children: r.map((c, ci_) => {
        const cell = typeof c === "object" ? c : { t: c };
        return new TableCell({
          width: { size: widths[ci_], type: WidthType.DXA }, borders,
          shading: ri === 0 ? { fill: "E7E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined,
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          children: [new Paragraph({ alignment: ci_ === 0 || o.left ? AlignmentType.LEFT : AlignmentType.CENTER,
            children: [new TextRun({ text: cell.t, size: sz, bold: ri === 0 || cell.b })] })],
        });
      }),
    })),
  });
}
const img = (f, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120 },
  children: [new ImageRun({ type: "png", data: fs.readFileSync(f), transformation: { width: w, height: h }, altText: { title: f, description: f, name: f } })] });

