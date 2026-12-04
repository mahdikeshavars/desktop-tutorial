// Persian summary (docx -> PDF via LibreOffice). Numbers come from ../results/paper_data.json.
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle, ShadingType, HeadingLevel } = require("docx");
const D = JSON.parse(fs.readFileSync("../results/paper_data.json", "utf8"));
const REFS = JSON.parse(fs.readFileSync("refs.json", "utf8"));
const FA = { ascii: "DejaVu Sans", hAnsi: "DejaVu Sans", cs: "DejaVu Sans" };
const SZ = 19;
const tr = (t, o = {}) => new TextRun({ text: t, font: FA, size: o.size || SZ, sizeComplexScript: o.size || SZ, bold: o.bold, boldComplexScript: o.bold, rightToLeft: true, italics: o.italics });
const ltr = (t, o = {}) => new TextRun({ text: t, font: FA, size: o.size || SZ, bold: o.bold, italics: o.italics });
const P = (kids, o = {}) => new Paragraph({ bidirectional: true, spacing: { after: o.after ?? 100, line: 300 }, keepNext: o.keepNext, children: Array.isArray(kids) ? kids : [tr(kids, o)] });
const H = (t) => new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 220, after: 100 }, children: [tr(t, { size: 26, bold: true })] });
const EQ = (eq, desc) => [
  new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 60, after: 0 }, indent: { left: 400 }, children: [ltr(eq, { italics: true, size: 21 })] }),
  new Paragraph({ bidirectional: true, spacing: { after: 80 }, indent: { right: 400 }, children: [tr(desc, { size: 17 })] }),
];
const border = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const cell = (kids, w, head) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 50, bottom: 50, left: 90, right: 90 },
  shading: head ? { fill: "E7E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined, children: [new Paragraph({ bidirectional: true, children: kids })] });
const T = (widths, rows) => new Table({ visuallyRightToLeft: true, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
  rows: rows.map((r, i) => new TableRow({ cantSplit: true, children: r.map((c, j) => cell(Array.isArray(c) ? c : [tr(c, { size: 17, bold: i === 0 })], widths[j], i === 0)) })) });

const AMOc = D.main_cmp["AMO"], r = D.main_stats.mean_rank;
const rw = [AMOc.raw.w.length, AMOc.raw.t.length, AMOc.raw.l.length], hw = [AMOc.holm.w.length, AMOc.holm.t.length, AMOc.holm.l.length];
const RS = D.rs || null;
const cat = { Li2014: "اصلی", Cao2013: "توسعه‌یافته", Ma2015: "توسعه‌یافته", Luo2016: "توسعه‌یافته", Hou2016: "توسعه‌یافته", LevyAMO2016: "توسعه‌یافته", Gulcu2022: "توسعه‌یافته",
  Ulker2016: "کاربردی", Ulker2018: "کاربردی", Son2018: "کاربردی", Dash2022: "کاربردی", Rai2024: "مروری", Dragoi2021: "مروری", Rajwar2023: "مروری", Liu2022: "مروری" };
const refLine = (x, i) => {
  const au = x.authors.slice(0, 3).join("; ") + (x.authors.length > 3 ? " et al." : "");
  return `[${i + 1}] ${au} (${x.year || "n.d."}). ${x.title}. ${x.journal}.`;
};
const rev = REFS.map((x, i) => [x, i]).filter(([x]) => cat[x.key]);
const oth = REFS.map((x, i) => [x, i]).filter(([x]) => !cat[x.key]);
const ref = ([x, i]) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 50 }, children: [ltr(refLine(x, i), { size: 15 })] });
const refC = ([x, i]) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 50 }, children: [tr(cat[x.key] + ": ", { size: 15, bold: true }), ltr(refLine(x, i), { size: 15 })] });

const c = [];
c.push(new Paragraph({ bidirectional: true, spacing: { after: 80 }, children: [tr("خلاصه‌ی پروژه: AN-AMO", { size: 34, bold: true })] }));
c.push(P("همسایگی تطبیقی مبتنی بر موفقیت برای الگوریتم بهینه‌سازی مهاجرت جانوران (AMO، الگوریتم شماره‌ی ۲۲)", { size: 21 }));
c.push(T([3000, 6026], [
  [[tr("نام و نام خانوادگی", { bold: true })], [tr("مهدی کشاورز (Mehdi Keshavarz)")]],
  [[tr("شماره‌ی دانشجویی", { bold: true })], [tr("______________________")]],
  [[tr("درس", { bold: true })], [tr("هوش مصنوعی ـ پروژه‌ی الگوریتم‌های فراابتکاری")]],
  [[tr("الگوریتم انتخابی", { bold: true })], [tr("بهینه‌سازی مهاجرت جانوران (AMO)، شماره‌ی ۲۲ از ۵۰")]],
].map((row, i) => row.map((c_) => c_))));

c.push(H("۱. تاریخچه‌ی روش"));
c.push(P("الگوریتم‌های فراابتکاری از روش‌های الهام‌گرفته از تکامل (الگوریتم ژنتیک، ۱۹۹۲) و رفتار جمعی (ازدحام ذرات، ۱۹۹۵؛ تکامل تفاضلی، ۱۹۹۷) به روش‌های متعددی با الهام از جانوران (گرگ خاکستری ۲۰۱۴، نهنگ ۲۰۱۶) رسیدند. AMO با الهام از مهاجرت گروهی جانوران را Li، Zhang و Yin معرفی کردند (انتشار آنلاین ۲۰۱۳، چاپ در Neural Computing and Applications سال ۲۰۱۴). از آن زمان به‌این‌صورت توسعه و به‌کار برده شده است (سال‌ها از فایل مرور ادبیات):"));
c.push(T([1300, 5826, 1900], [
  ["سال", "پیشرفت", "نوع"],
  ["۲۰۱۳", "معرفی AMO؛ AMO مبتنی بر یادگیری مقابل (OBL)", "اصلی / توسعه‌یافته"],
  ["۲۰۱۵", "AMO بهبودیافته برای تحلیل خوشه‌بندی", "توسعه‌یافته"],
  ["۲۰۱۶", "فرایند مهاجرت جدید؛ AMO مبتنی بر آنتروپی اطلاعات؛ AMO با پرواز لوی؛ طراحی آنتن", "توسعه‌یافته / کاربردی"],
  ["۲۰۱۸", "AMO نخبه‌گرا برای مسئله‌ی فروشنده‌ی دوره‌گرد؛ ARM-AMO برای قواعد انجمنی", "کاربردی"],
  ["۲۰۲۱ و ۲۰۲۲", "آموزش شبکه‌ی عصبی با AMO؛ AMO با مرز اختصاص‌یافته برای پخش بار بهینه؛ مرور روش‌های الهام‌گرفته از جانوران", "توسعه‌یافته / کاربردی / مروری"],
  ["۲۰۲۳", "مرور جامع الگوریتم‌های فراابتکاری (رده‌بندی و چالش‌ها)", "مروری"],
  ["این پروژه", "AN-AMO: شعاع همسایگی تطبیقی برای هر فرد", "پیشنهادی"],
]));

c.push(H("۲. کارهای انجام‌شده"));
[
  "گام ۱ (مرور): ۱۵ مقاله از Google Scholar (۱ اصلی، ۶ توسعه‌یافته، ۴ کاربردی، ۴ مروری) و بیان خلأ پژوهشی.",
  "گام ۲ (پیاده‌سازی پایه): AMO در پایتون؛ کد پایه بررسی شد و مرحله‌ی مهاجرت اصلاح شد (δ اسکالر، به‌روزرسانی بُعد‌به‌بُعد).",
  "گام ۳ (توسعه): AN-AMO-S، یعنی شعاع همسایگی تطبیقی مبتنی بر موفقیت با شمارنده‌ی موفقیت و آستانه‌ی θ برای کاهش شعاع، افزایش شعاع پس از شکست و بازنشانی همه‌ی شعاع‌ها هنگام رکود (patience). تعریف «موفقیت»: بهبود اکید برازندگی خود فرد. شبه‌کد کامل در مقاله آمده است.",
  `گام ۴ (آزمایش): ۲۶ مسئله‌ی کلاسیک و مهندسی (F1 تا F13 در ۳۰ بعد، F14 تا F23، سه مسئله‌ی مهندسی) و یک مجموعه‌ی CEC-مانند با شیفت و چرخش (۱۰، ۳۰ و ۵۰ بعد، بودجه‌ی ۱۰٬۰۰۰×D). مقایسه با PSO، DE، GWO، WOA، AMO و دو نسخه‌ی کنترلی AMO (شعاع ثابت و شعاع تصادفی)؛ ۳۰ اجرای مستقل؛ آزمون ویلکاکسون با تصحیح Holm، اندازه‌ی اثر A12، آزمون فریدمن و پس‌آزمون؛ نرخ شدنی‌بودن؛ حساسیت به r_max و r_0 و θ و patience؛ تحلیل پیچیدگی و زمان اجرا.`,
  `نتیجه: AN-AMO-S نسبت به AMO پیش از تصحیح روی ${rw[0]} مسئله بهتر، ${rw[1]} مساوی و ${rw[2]} بدتر است (پس از تصحیح Holm: ${hw[0]} بهتر، ${hw[1]} مساوی، ${hw[2]} بدتر). میانگین رتبه‌ها: AMO ${r["AMO"].toFixed(2)}، AN-AMO-S ${r["AN-AMO-S"].toFixed(2)}، GWO ${r["GWO"].toFixed(2)}. یعنی بهبود یکنواخت دیده نشد و مقاله به‌صورت «تحلیل تجربی» بازتعریف شد.`,
  "گام ۵ (نگارش): مقاله‌ی IMRaD، ریپوی GitHub با README، فایل‌های منابع BibTeX و RIS.",
].forEach((t) => c.push(new Paragraph({ bidirectional: true, spacing: { after: 70, line: 300 }, children: [tr("• " + t)] })));

c.push(H("۳. معادلات"));
c.push(...EQ("(1)  x_i′ = x_i + δ_i (x_nb(i) − x_i),   δ_i ~ N(0, 1)", "مهاجرت در AMO: حرکت به‌سوی یک همسایه‌ی تصادفی روی حلقه"));
c.push(...EQ("(2)  P_i = (N − rank_i + 1) / N", "احتمال نگه‌داشتن هر مؤلفه (بهترین فرد ۱ و بدترین ۱/N)"));
c.push(...EQ("(3)  x_ij′ = x_r1,j + rand·(x_best,j − x_ij) + rand·(x_r2,j − x_ij)", "به‌روزرسانی جمعیت به‌روش شبیه تکامل تفاضلی"));
c.push(...EQ("(4)  x_i′ = clip_bounds( x_i + clip(δ_i, −r_i, r_i)·(x_nb(i) − x_i) )", "AN-AMO-S: گام مهاجرت با گام گاوسیِ محدودشده به شعاع"));
c.push(...EQ("(5)  success: s_i ← s_i + 1;  if s_i ≥ θ then r_i ← max(1, r_i − 1), s_i ← 0", "موفقیت: شمارنده زیاد می‌شود و فقط با رسیدن به آستانه‌ی θ شعاع کم می‌شود"));
c.push(...EQ("(6)  failure: s_i ← 0,  r_i ← min(r_max, r_i + 1)", "شکست: شمارنده صفر و شعاع زیاد می‌شود"));
c.push(...EQ("(7)  if stag ≥ patience:  r_i ← r_max, s_i ← 0 for all i", "بازنشانی در رکود: اگر بهترین جواب برای patience تکرار بهتر نشود"));
c.push(...EQ("(8)  f′(x) = f(x) + ρ Σ_k max(0, g_k(x))²,   ρ = 10⁸", "تابع جریمه برای مسائل مهندسی مقید"));

c.push(H("۴. مقالات استفاده‌شده و تعداد آن‌ها"));
c.push(T([6400, 2626], [
  ["دسته", "تعداد"],
  ["مرور ادبیات (گام ۱): ۱ اصلی + ۶ توسعه‌یافته + ۴ کاربردی + ۴ مروری", "۱۵"],
  ["مقالات دیگر ارجاع‌شده (روش‌های مقایسه، بنچمارک، آمار، کنترل تطبیقی)", String(oth.length).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])],
  ["مجموع منابع مقاله", String(REFS.length).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])],
]));
c.push(new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 160, after: 80 }, children: [tr("۴٫۱ پانزده مقاله‌ی مرور ادبیات", { bold: true, size: 22 })] }));
rev.forEach((x) => c.push(refC(x)));
c.push(new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 160, after: 80 }, children: [tr("۴٫۲ مقالات دیگر", { bold: true, size: 22 })] }));
oth.forEach((x) => c.push(ref(x)));
c.push(P("نام مقاله‌ها به زبان اصلی نوشته شده است. موارد دارای VERIFY در فایل منابع ناقص بودند و باید در Google Scholar کامل شوند.", { size: 16 }));

const doc = new Document({ styles: { default: { document: { run: { font: FA, size: SZ } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1440, right: 1440 } } }, children: c }] });
Packer.toBuffer(doc).then((b) => { fs.writeFileSync("AN-AMO-summary-fa.docx", b); console.log("ok"); });
