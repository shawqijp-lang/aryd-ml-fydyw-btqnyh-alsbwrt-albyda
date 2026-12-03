/**
 * Complete Whiteboard Video Story Templates:
 * 1) admin_report_oct2026: The 8-Scene Executive Administrative Report (Oct 2026) matching the user's voiceover script.
 * 2) energy_staff: Single-board vertical infographic matching the user's attached reference whiteboard photo.
 */
window.WBTemplates = (() => {
  const D = window.WBDraw;
  const I = window.WBIllustrations;

  // =========================================================================
  // TEMPLATE 1 (DEFAULT): التقرير الإداري حتى أكتوبر 2026 (8 مشاهد كاملة)
  // =========================================================================
  const ADMIN_REPORT_DEFAULT = {
    id: "admin_report_oct2026",
    mode: "slides", // Each scene draws cleanly on its own 9:16 whiteboard slide
    title: "التقرير الإداري حتى أكتوبر 2026",
    scenes: [
      {
        id: "s1",
        badge: "المشهد 01",
        title: "النطاق",
        subtitle: "بيانات 10 أشهر — ملف الشؤون الإدارية 2026",
        voiceover:
          "في هذا العرض نقرأ بيانات عشرة أشهر من ملف الشؤون الإدارية ألفين وستة وعشرين. نفصل المصروفات ومؤشرات الصحة والسكن والمرافق والوقود والصيانة، وهذا عرض تنفيذي موجز لأبرز النتائج.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Central executive dossier hub
          I.addFillBox(cmds, 210, 245, 300, 128, 18, D.YELLOW, 0.85, 220);
          I.addRect(cmds, 210, 245, 300, 128, 18, { width: 3.1, durationMs: 320 });
          cmds.push(D.makeTextCmd("10 أشهر", 360, 298, { fontSize: 40, fontWeight: 900, align: "center", durationMs: 320 }));
          cmds.push(D.makeTextCmd("ملف الشؤون الإدارية 2026", 360, 344, { fontSize: 20, fontWeight: 800, align: "center", durationMs: 340 }));

          // 6 branches connected with curved dashed arrows
          const cards = [
            { x: 380, y: 440, title: "المصروفات", sub: "الموازنة والفروقات", icon: (c, x, y) => I.iconCoins(c, x, y, 0.9), color: D.YELLOW },
            { x: 64, y: 440, title: "الصحة", sub: "العيادة والتحويلات", icon: (c, x, y) => I.iconHospitalCross(c, x, y, 0.85), color: I.RED_SOFT },
            { x: 380, y: 650, title: "السكن", sub: "التكاليف والإقامة", icon: (c, x, y) => I.iconBed(c, x, y, 0.9), color: D.GREEN },
            { x: 64, y: 650, title: "المرافق", sub: "الماء والكهرباء", icon: (c, x, y) => I.iconBolt(c, x, y, 0.9), color: D.YELLOW },
            { x: 380, y: 860, title: "الوقود", sub: "الديزل والبترول", icon: (c, x, y) => I.iconFuelPump(c, x, y, 0.85), color: I.AMBER },
            { x: 64, y: 860, title: "الصيانة", sub: "والمطالبات المفتوحة", icon: (c, x, y) => I.iconWrench(c, x, y, 0.95), color: I.BLUE_SOFT }
          ];

          cards.forEach((card, idx) => {
            const targetX = card.x + 138;
            const startX = idx % 2 === 0 ? 440 : 280;
            cmds.push(...D.curvedArrow([startX, 375], [targetX, card.y - 25], [targetX, card.y - 4], { dashed: [7, 6], durationMs: 200 }));
            I.addSketchCard(cmds, card.x, card.y, 276, 165, card.color, false);
            card.icon(cmds, card.x + 138, card.y + 52);
            cmds.push(D.makeTextCmd(card.title, card.x + 138, card.y + 116, { fontSize: 25, fontWeight: 900, align: "center", durationMs: 240 }));
            cmds.push(D.makeTextCmd(card.sub, card.x + 138, card.y + 146, { fontSize: 16, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 210 }));
          });

          I.addFooterNote(cmds, "عرض تنفيذي موجز لأبرز النتائج التشغيلية والمالية", 1095, D.GREEN);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s2",
        badge: "المشهد 02",
        title: "الصورة المالية",
        subtitle: "يناير — أكتوبر 2026 (بالمليون ريال يمني)",
        voiceover:
          "بلغ المنصرف الإداري من يناير إلى أكتوبر ألفين وستة وعشرين نحو سبعمئة واثنين وأربعين مليونًا وسبعمئة ألف ريال يمني، مقابل موازنة قدرها سبعمئة وخمسة وثمانون مليونًا وثمانمئة وثلاثون ألف ريال يمني. بلغت نسبة التنفيذ أربعة وتسعين فاصلة واحد وخمسين بالمئة، مع فرق حسابي قدره ثلاثة وأربعون مليونًا ومئة وأربعون ألف ريال يمني دون الموازنة. ومقارنة بالفترة نفسها من ألفين وخمسة وعشرين، ارتفع الإنفاق بنسبة أربعة وثلاثين فاصلة أربعة وسبعين بالمئة، من خمسمئة وواحد وخمسين مليونًا ومئتين وعشرين ألف ريال يمني إلى سبعمئة واثنين وأربعين مليونًا وسبعمئة ألف ريال يمني. هذه الأرقام تصف الاتجاه ولا تفسر أسبابه.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Top KPI row: Execution % Gauge + Variance
          I.addSketchCard(cmds, 360, 232, 310, 200, D.GREEN, true);
          cmds.push(D.makeTextCmd("نسبة تنفيذ الموازنة", 515, 257, { fontSize: 18, fontWeight: 800, align: "center", durationMs: 220 }));
          // Semi-circular progress arc
          I.addCircle(cmds, 515, 355, 62, { startAngle: Math.PI, endAngle: Math.PI * 2, width: 12, color: "#d6dbe0", durationMs: 200 });
          I.addCircle(cmds, 515, 355, 62, { startAngle: Math.PI, endAngle: Math.PI * 1.945, width: 12, color: D.GREEN, durationMs: 360 });
          cmds.push(D.makeTextCmd("94.51%", 515, 352, { fontSize: 34, fontWeight: 900, align: "center", durationMs: 280 }));
          cmds.push(D.makeTextCmd("الفرق: -43.14 مليون ر.ي", 515, 412, { fontSize: 17, fontWeight: 800, align: "center", color: "#217a36", durationMs: 260 }));

          // YoY Growth Card
          I.addSketchCard(cmds, 50, 232, 290, 200, D.YELLOW, true);
          cmds.push(D.makeTextCmd("التغير عن 2025", 195, 257, { fontSize: 18, fontWeight: 800, align: "center", durationMs: 220 }));
          cmds.push(...D.curvedArrow([120, 365], [160, 320], [220, 290], { width: 4, color: I.AMBER, durationMs: 280 }));
          cmds.push(D.makeTextCmd("+34.74%", 195, 368, { fontSize: 36, fontWeight: 900, align: "center", color: "#b76e00", durationMs: 280 }));
          cmds.push(D.makeTextCmd("ارتفاع عن الفترة المناظرة", 195, 412, { fontSize: 16, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 260 }));

          // Sketchy Bar Chart Card
          I.addSketchCard(cmds, 50, 458, 620, 450, D.INK_SOFT, false);
          cmds.push(D.makeTextCmd("مقارنة المنصرف والموازنة (مليون ر.ي)", 360, 496, { fontSize: 22, fontWeight: 900, align: "center", durationMs: 300 }));

          // Baseline
          I.addLine(cmds, 95, 825, 625, 825, { width: 2.8, durationMs: 220 });

          const bars = [
            { x: 135, h: 205, val: "551.22", label: "فعلي 2025", color: D.GRAY_SHADE },
            { x: 310, h: 276, val: "742.70", label: "فعلي 2026", color: D.YELLOW },
            { x: 485, h: 292, val: "785.83", label: "موازنة 2026", color: D.GREEN }
          ];
          bars.forEach((b) => {
            const topY = 825 - b.h;
            I.addFillBox(cmds, b.x, topY, 100, b.h, 6, b.color, 0.9, 260);
            I.addRect(cmds, b.x, topY, 100, b.h, 6, { width: 2.7, durationMs: 240 });
            cmds.push(D.makeTextCmd(b.val, b.x + 50, topY - 12, { fontSize: 23, fontWeight: 900, align: "center", durationMs: 220 }));
            cmds.push(D.makeTextCmd(b.label, b.x + 50, 862, { fontSize: 18, fontWeight: 800, align: "center", durationMs: 220 }));
          });

          // Key numerical highlight strip
          I.addFillBox(cmds, 50, 932, 620, 118, 12, D.YELLOW, 0.25, 180);
          I.addRect(cmds, 50, 932, 620, 118, 12, { width: 2.4, durationMs: 220 });
          cmds.push(D.makeTextCmd("• الفعلي 2026: 742,700,000 ر.ي  |  الموازنة: 785,830,000 ر.ي", 360, 972, { fontSize: 19, fontWeight: 800, align: "center", durationMs: 360 }));
          cmds.push(D.makeTextCmd("• الوفر الحسابي عن الموازنة: 43,140,000 ر.ي  |  فعلي 2025: 551.22 مليون", 360, 1018, { fontSize: 18, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 360 }));

          I.addFooterNote(cmds, "ملاحظة: هذه الأرقام تصف الاتجاه ولا تفسر أسبابه", 1095, D.YELLOW);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s3",
        badge: "المشهد 03",
        title: "الفروقات عن الموازنة",
        subtitle: "أبرز بنود التجاوز والانخفاض (بالمليون ريال يمني)",
        voiceover:
          "أكبر التجاوزات عن الموازنة ظهرت في إيجارات المخازن، بفارق سبعة عشر مليونًا وخمسمئة وعشرة آلاف ريال يمني، ثم النظافة والحدائق، بفارق خمسة عشر مليونًا وثلاثين ألف ريال يمني. وفي الاتجاه المقابل، انخفض نقل العاملين عن الموازنة بنحو أربعة وثلاثين مليونًا وخمسين ألف ريال يمني، وانخفضت الصيانة وقطع الغيار بنحو ستة عشر مليونًا وخمسمئة ألف ريال يمني. هذه فروق حسابية، وليست حكمًا على الأداء أو وفورات مؤكدة.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Section 1: Overspends
          I.addSketchCard(cmds, 50, 240, 620, 340, I.RED_SOFT, true);
          I.iconWarning(cmds, 95, 258, 0.72);
          cmds.push(D.makeTextCmd("أبرز التجاوزات فوق الموازنة (+)", 645, 265, { fontSize: 21, fontWeight: 900, align: "right", durationMs: 280 }));

          // Bar 1: Warehouse rent +17.51M
          cmds.push(D.makeTextCmd("إيجارات المخازن", 645, 345, { fontSize: 23, fontWeight: 800, align: "right", durationMs: 220 }));
          I.addFillBox(cmds, 195, 366, 445, 42, 8, I.AMBER, 0.85, 240);
          I.addRect(cmds, 195, 366, 445, 42, 8, { width: 2.5, durationMs: 220 });
          cmds.push(D.makeTextCmd("+17.51 مليون ر.ي", 178, 395, { fontSize: 21, fontWeight: 900, align: "right", color: "#b73131", durationMs: 250 }));

          // Bar 2: Cleaning & Gardens +15.03M
          cmds.push(D.makeTextCmd("النظافة والحدائق", 645, 465, { fontSize: 23, fontWeight: 800, align: "right", durationMs: 220 }));
          I.addFillBox(cmds, 255, 486, 385, 42, 8, I.AMBER, 0.75, 220);
          I.addRect(cmds, 255, 486, 385, 42, 8, { width: 2.5, durationMs: 220 });
          cmds.push(D.makeTextCmd("+15.03 مليون ر.ي", 238, 515, { fontSize: 21, fontWeight: 900, align: "right", color: "#b73131", durationMs: 250 }));

          // Connector arrow down
          cmds.push(...D.curvedArrow([360, 585], [360, 610], [360, 628], { dashed: [6, 5], durationMs: 180 }));

          // Section 2: Underspends
          I.addSketchCard(cmds, 50, 635, 620, 355, D.GREEN, true);
          I.iconCheckmark(cmds, 95, 653, 0.78, D.GREEN);
          cmds.push(D.makeTextCmd("أبرز الانخفاضات دون الموازنة (-)", 645, 660, { fontSize: 21, fontWeight: 900, align: "right", durationMs: 280 }));

          // Bar 3: Staff transport -34.05M
          cmds.push(D.makeTextCmd("نقل العاملين", 645, 742, { fontSize: 23, fontWeight: 800, align: "right", durationMs: 220 }));
          I.addFillBox(cmds, 80, 764, 560, 42, 8, D.GREEN, 0.85, 260);
          I.addRect(cmds, 80, 764, 560, 42, 8, { width: 2.5, durationMs: 240 });
          cmds.push(D.makeTextCmd("-34.05 مليون ر.ي", 360, 793, { fontSize: 22, fontWeight: 900, align: "center", color: "#0f421a", durationMs: 250 }));

          // Bar 4: Maintenance & spare parts -16.50M
          cmds.push(D.makeTextCmd("الصيانة وقطع الغيار", 645, 862, { fontSize: 23, fontWeight: 800, align: "right", durationMs: 220 }));
          I.addFillBox(cmds, 340, 884, 300, 42, 8, D.GREEN, 0.72, 220);
          I.addRect(cmds, 340, 884, 300, 42, 8, { width: 2.5, durationMs: 220 });
          cmds.push(D.makeTextCmd("-16.50 مليون ر.ي", 322, 913, { fontSize: 21, fontWeight: 900, align: "right", color: "#19672a", durationMs: 250 }));

          I.addFooterNote(cmds, "هذه فروق حسابية وليست حكماً على الأداء أو وفورات مؤكدة", 1075, D.YELLOW);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s4",
        badge: "المشهد 04",
        title: "الخدمات الصحية",
        subtitle: "مقارنة السجلات الصحية (2025 مقابل 2026)",
        voiceover:
          "في السجلات الصحية، انخفضت تحويلات المستشفيات من خمسمئة وأربع وعشرين حالة في ألفين وخمسة وعشرين إلى مئة وخمس حالات في ألفين وستة وعشرين، أي بنحو ثمانين بالمئة. وارتفعت مراجعات العيادة الداخلية من ثلاثة آلاف وسبعمئة وثلاث وخمسين إلى ثلاثة آلاف وثمانمئة وخمس وثلاثين مراجعة، بنحو اثنين بالمئة. بينما انخفضت الإجازات المرضية من خمسة آلاف وسبعمئة واثنتين وستين إلى أربعة آلاف وخمسمئة وخمس وستين إجازة، بنحو واحد وعشرين بالمئة.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          const healthCards = [
            {
              y: 250,
              title: "تحويلات المستشفيات",
              v2025: "524 حالة",
              v2026: "105 حالات",
              delta: "-80%",
              deltaColor: D.GREEN,
              icon: (c, x, y) => I.iconHospitalCross(c, x, y, 0.95)
            },
            {
              y: 530,
              title: "مراجعات العيادة الداخلية",
              v2025: "3,753 مراجعة",
              v2026: "3,835 مراجعة",
              delta: "+2%",
              deltaColor: D.YELLOW,
              icon: (c, x, y) => I.iconPeopleGroup(c, x, y, 1.15)
            },
            {
              y: 810,
              title: "الإجازات المرضية",
              v2025: "5,762 إجازة",
              v2026: "4,565 إجازة",
              delta: "-21%",
              deltaColor: D.GREEN,
              icon: (c, x, y) => I.iconBed(c, x, y, 1.0)
            }
          ];

          healthCards.forEach((hc, idx) => {
            I.addSketchCard(cmds, 50, hc.y, 620, 225, hc.deltaColor, false);
            hc.icon(cmds, 125, hc.y + 88);

            // Title & Delta Badge
            cmds.push(D.makeTextCmd(hc.title, 640, hc.y + 52, { fontSize: 27, fontWeight: 900, align: "right", durationMs: 280 }));
            I.addFillBox(cmds, 72, hc.y + 150, 108, 46, 12, hc.deltaColor, 0.88, 160);
            I.addRect(cmds, 72, hc.y + 150, 108, 46, 12, { width: 2.5, durationMs: 180 });
            cmds.push(D.makeTextCmd(hc.delta, 126, hc.y + 182, { fontSize: 24, fontWeight: 900, align: "center", durationMs: 180 }));

            // 2025 -> 2026 Comparison
            I.addFillBox(cmds, 435, hc.y + 92, 200, 96, 10, D.GRAY_SHADE, 0.65, 160);
            I.addRect(cmds, 435, hc.y + 92, 200, 96, 10, { width: 2.1, durationMs: 180 });
            cmds.push(D.makeTextCmd("2025", 535, hc.y + 124, { fontSize: 16, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 150 }));
            cmds.push(D.makeTextCmd(hc.v2025, 535, hc.y + 166, { fontSize: 23, fontWeight: 900, align: "center", durationMs: 220 }));

            // Arrow pointing left from 2025 to 2026
            cmds.push(...D.curvedArrow([428, hc.y + 140], [408, hc.y + 132], [392, hc.y + 140], { width: 2.8, durationMs: 140 }));

            I.addFillBox(cmds, 205, hc.y + 92, 182, 96, 10, hc.deltaColor, 0.35, 160);
            I.addRect(cmds, 205, hc.y + 92, 182, 96, 10, { width: 2.4, durationMs: 180 });
            cmds.push(D.makeTextCmd("2026", 296, hc.y + 124, { fontSize: 16, fontWeight: 800, align: "center", durationMs: 150 }));
            cmds.push(D.makeTextCmd(hc.v2026, 296, hc.y + 166, { fontSize: 23, fontWeight: 900, align: "center", durationMs: 220 }));

            if (idx < healthCards.length - 1) {
              cmds.push(...D.curvedArrow([360, hc.y + 230], [360, hc.y + 252], [360, hc.y + 272], { dashed: [6, 5], durationMs: 140 }));
            }
          });

          I.addFooterNote(cmds, "انخفاض ملحوظ في التحويلات (-80%) والإجازات المرضية (-21%)", 1095, D.GREEN);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s5",
        badge: "المشهد 05",
        title: "السكن والإقامة",
        subtitle: "التكاليف التراكمية ومعدلات الإشغال حتى أكتوبر 2026",
        voiceover:
          "بلغت تكاليف السكن التراكمية حتى أكتوبر ألفين وستة وعشرين نحو سبعة وتسعين مليونًا ومئة وعشرة آلاف ريال يمني. وارتفع إجمالي أغسطس إلى سبعة عشر مليونًا وستمئة وأربعين ألف ريال يمني، وشمل سبعة ملايين ومئة ألف ريال يمني لمستلزمات السكن، أبرزها شراء مئتين وإحدى وثمانين فرشة، ضمن مصروفات السكن التفصيلية لذلك الشهر البالغة ثمانية ملايين ومئة وثلاثين ألف ريال يمني، قبل إضافة الماء والكهرباء والإنترنت وموظفي السكن. وسجلت الفترة مئة وثمانية وعشرين ألفًا وستة وثلاثين يوم إقامة خلال ثلاثمئة وأربعة أيام، بمتوسط يومي مرجح يقارب أربعمئة وواحدًا وعشرين ساكنًا، وتراوح المتوسط الشهري بين أربعمئة وخمسة عشر وأربعمئة واثنين وثلاثين ساكنًا شهريًا.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Card 1: Cumulative cost + Housing building
          I.addSketchCard(cmds, 50, 232, 620, 200, D.YELLOW, false);
          I.iconBuilding(cmds, 130, 330, 1.15, "STAFF");
          cmds.push(D.makeTextCmd("التكاليف التراكمية للسكن (حتى أكتوبر)", 640, 282, { fontSize: 22, fontWeight: 800, align: "right", durationMs: 280 }));
          I.addFillBox(cmds, 285, 310, 355, 76, 12, D.YELLOW, 0.85, 200);
          I.addRect(cmds, 285, 310, 355, 76, 12, { width: 2.5, durationMs: 200 });
          cmds.push(D.makeTextCmd("97.11 مليون ر.ي", 462, 360, { fontSize: 34, fontWeight: 900, align: "center", durationMs: 300 }));

          cmds.push(...D.curvedArrow([480, 438], [520, 456], [490, 474], { dashed: [6, 5], durationMs: 140 }));

          // Card 2: August Spike & 281 Mattresses
          I.addSketchCard(cmds, 50, 480, 620, 270, I.AMBER, true);
          I.iconBed(cmds, 126, 610, 1.15);
          cmds.push(D.makeTextCmd("ذروة شهر أغسطس 2026:  17.64 مليون ر.ي", 640, 506, { fontSize: 21, fontWeight: 900, align: "right", durationMs: 320 }));
          cmds.push(D.makeTextCmd("• المصروفات التفصيلية للسكن: 8.13 مليون ر.ي", 640, 568, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 300 }));
          cmds.push(D.makeTextCmd("• مستلزمات السكن: 7.10 مليون (منها شراء 281 فرشة)", 640, 618, { fontSize: 20, fontWeight: 900, align: "right", color: "#994c00", durationMs: 320 }));
          cmds.push(D.makeTextCmd("• قبل إضافة: الماء + الكهرباء + الإنترنت + موظفي السكن", 640, 672, { fontSize: 18, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 320 }));

          cmds.push(...D.curvedArrow([220, 756], [240, 775], [270, 792], { dashed: [6, 5], durationMs: 140 }));

          // Card 3: Occupancy Stats
          I.addSketchCard(cmds, 50, 798, 620, 260, D.GREEN, true);
          I.iconPeopleGroup(cmds, 126, 945, 1.25);
          cmds.push(D.makeTextCmd("مؤشرات الإقامة والإشغال (خلال 304 أيام)", 640, 824, { fontSize: 21, fontWeight: 900, align: "right", durationMs: 300 }));

          I.addFillBox(cmds, 225, 868, 415, 70, 10, D.GREEN, 0.35, 180);
          I.addRect(cmds, 225, 868, 415, 70, 10, { width: 2.3, durationMs: 180 });
          cmds.push(D.makeTextCmd("128,036 يوم إقامة", 432, 914, { fontSize: 30, fontWeight: 900, align: "center", durationMs: 260 }));

          cmds.push(D.makeTextCmd("• المتوسط اليومي المرجح: ~421 ساكناً", 640, 976, { fontSize: 21, fontWeight: 800, align: "right", durationMs: 260 }));
          cmds.push(D.makeTextCmd("• المتوسط الشهري: 415 – 432 ساكناً / شهر", 640, 1018, { fontSize: 20, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 260 }));

          I.addFooterNote(cmds, "متوسط إشغال مستقر مع ذروة تجهيزات السكن في أغسطس", 1105, D.GREEN);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s6",
        badge: "المشهد 06",
        title: "الماء والكهرباء",
        subtitle: "مقارنة كميات الاستهلاك (2025 مقابل 2026)",
        voiceover:
          "سجل استهلاك الماء اثني عشر ألفًا وتسعمئة وستة أمتار مكعبة في ألفين وستة وعشرين، مقابل اثني عشر ألفًا ومئة وسبعة وعشرين مترًا مكعبًا في ألفين وخمسة وعشرين، بزيادة تقارب ستة فاصلة أربعة بالمئة. لكن المقارنة تتأثر بتسجيل صفر في مايو ألفين وخمسة وعشرين، وإغلاق سكن المقاولين خلال يوليو وأغسطس من العام نفسه. وسجل استهلاك الكهرباء نحو خمسمئة وخمسة وثلاثين ألف كيلوواط ساعة في ألفين وستة وعشرين، مقابل نحو ثلاثمئة واثنين وسبعين ألف كيلوواط ساعة في ألفين وخمسة وعشرين، بزيادة تقارب ثلاثة وأربعين فاصلة تسعة بالمئة. وتُعرض تكاليف الماء والكهرباء بالريال اليمني منفصلة عن كميات الاستهلاك.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Water Card
          I.addSketchCard(cmds, 50, 236, 620, 390, I.BLUE_SOFT, true);
          I.iconWaterDrop(cmds, 120, 342, 1.15);
          cmds.push(D.makeTextCmd("استهلاك الماء (+6.4%)", 640, 262, { fontSize: 22, fontWeight: 900, align: "right", durationMs: 260 }));

          // Water bars
          cmds.push(D.makeTextCmd("2026", 638, 336, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 140 }));
          I.addFillBox(cmds, 210, 308, 355, 42, 8, I.BLUE_SOFT, 0.55, 220);
          I.addRect(cmds, 210, 308, 355, 42, 8, { width: 2.5, durationMs: 200 });
          cmds.push(D.makeTextCmd("12,906 م³", 387, 337, { fontSize: 22, fontWeight: 900, align: "center", durationMs: 220 }));

          cmds.push(D.makeTextCmd("2025", 638, 396, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 140 }));
          I.addFillBox(cmds, 240, 368, 325, 42, 8, D.GRAY_SHADE, 0.85, 200);
          I.addRect(cmds, 240, 368, 325, 42, 8, { width: 2.4, durationMs: 180 });
          cmds.push(D.makeTextCmd("12,127 م³", 402, 397, { fontSize: 22, fontWeight: 900, align: "center", durationMs: 220 }));

          // Water caveat box
          I.addFillBox(cmds, 74, 444, 572, 154, 10, D.YELLOW, 0.35, 180);
          I.addRect(cmds, 74, 444, 572, 154, 10, { width: 2.2, dashed: [7, 5], durationMs: 220 });
          I.iconWarning(cmds, 118, 520, 0.8);
          cmds.push(D.makeTextCmd("تنبيه المقارنة للماء:", 622, 482, { fontSize: 19, fontWeight: 900, align: "right", durationMs: 200 }));
          cmds.push(D.makeTextCmd("• تسجيل (0) في مايو 2025", 622, 524, { fontSize: 19, fontWeight: 700, align: "right", durationMs: 220 }));
          cmds.push(D.makeTextCmd("• إغلاق سكن المقاولين خلال يوليو وأغسطس 2025", 622, 566, { fontSize: 19, fontWeight: 700, align: "right", durationMs: 260 }));

          // Electricity Card
          I.addSketchCard(cmds, 50, 654, 620, 395, D.YELLOW, true);
          I.iconBolt(cmds, 120, 815, 1.35);
          cmds.push(D.makeTextCmd("استهلاك الكهرباء (+43.9%)", 640, 680, { fontSize: 22, fontWeight: 900, align: "right", durationMs: 280 }));

          // Electricity comparison bars
          cmds.push(D.makeTextCmd("2026", 638, 766, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 140 }));
          I.addFillBox(cmds, 195, 738, 370, 48, 8, D.YELLOW, 0.9, 240);
          I.addRect(cmds, 195, 738, 370, 48, 8, { width: 2.6, durationMs: 220 });
          cmds.push(D.makeTextCmd("~535,000 ك.و.س", 380, 770, { fontSize: 22, fontWeight: 900, align: "center", durationMs: 240 }));

          cmds.push(D.makeTextCmd("2025", 638, 842, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 140 }));
          I.addFillBox(cmds, 305, 814, 260, 48, 8, D.GRAY_SHADE, 0.85, 200);
          I.addRect(cmds, 305, 814, 260, 48, 8, { width: 2.4, durationMs: 190 });
          cmds.push(D.makeTextCmd("~372,000 ك.و.س", 435, 846, { fontSize: 22, fontWeight: 900, align: "center", durationMs: 240 }));

          I.addFillBox(cmds, 195, 902, 445, 114, 12, D.GREEN, 0.25, 180);
          I.addRect(cmds, 195, 902, 445, 114, 12, { width: 2.2, durationMs: 190 });
          cmds.push(D.makeTextCmd("الزيادة الفعلية: +163 ألف ك.و.س (+43.9%)", 618, 946, { fontSize: 19, fontWeight: 800, align: "right", durationMs: 260 }));
          cmds.push(D.makeTextCmd("مقياس كمّي مستقل عن الفواتير المالية", 618, 988, { fontSize: 17, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 240 }));

          I.addFooterNote(cmds, "تُعرض تكاليف الماء والكهرباء بالريال اليمني منفصلة عن الكميات", 1095, D.YELLOW);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s7",
        badge: "المشهد 07",
        title: "الوقود والصيانة والمطالبات",
        subtitle: "الاستهلاك الفعلي مقابل الموازنة وسجل الحوادث",
        voiceover:
          "في جدول الوقود، بلغ الاستهلاك الفعلي للديزل في ألفين وستة وعشرين سبعة وعشرين ألفًا وتسعمئة وتسعة وسبعين لترًا، مقابل موازنة أربعة وثلاثين ألفًا وتسعمئة وثمانية لترات، بقيمة فعلية خمسة عشر مليونًا ومئة وثلاثين ألف ريال يمني. وبلغ استهلاك البترول ألفًا وخمسمئة واثني عشر لترًا، مقابل موازنة سبعة آلاف وثلاثة وثلاثين لترًا، بقيمة فعلية سبعمئة واثنين وثمانين ألفًا وثمانمئة ريال يمني. وبلغت الصيانة الفعلية اثني عشر مليونًا وسبعمئة وخمسين ألف ريال يمني، مقابل موازنة خمسة عشر مليونًا وعشرة آلاف ريال يمني. وفي سجل المطالبات المفتوحة لعام ألفين وستة وعشرين، سُجلت ست إصابات أفراد وخمسة وأربعون حادث مركبة، مقابل إصابتين واثنين وعشرين حادث مركبة في ألفين وخمسة وعشرين، بينما أُغلق خمسة وثلاثون حادث مركبة في ألفين وستة وعشرين. وهذه أعداد سجلات، ولا تقيس شدة الحوادث أو تكلفتها.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Card 1: Fuel (Diesel + Petrol)
          I.addSketchCard(cmds, 50, 232, 620, 290, I.AMBER, true);
          I.iconFuelPump(cmds, 114, 378, 1.15);
          cmds.push(D.makeTextCmd("جدول الوقود (2026: الفعلي مقابل الموازنة)", 642, 258, { fontSize: 20, fontWeight: 900, align: "right", durationMs: 280 }));

          // Diesel box
          I.addFillBox(cmds, 185, 292, 455, 96, 10, D.YELLOW, 0.35, 160);
          I.addRect(cmds, 185, 292, 455, 96, 10, { width: 2.2, durationMs: 180 });
          cmds.push(D.makeTextCmd("الديزل: 27,979 لتر فعلي  (موازنة: 34,908 لتر)", 622, 330, { fontSize: 19, fontWeight: 900, align: "right", durationMs: 280 }));
          cmds.push(D.makeTextCmd("القيمة الفعلية: 15,130,000 ريال يمني", 622, 368, { fontSize: 18, fontWeight: 800, align: "right", color: D.INK_SOFT, durationMs: 240 }));

          // Petrol box
          I.addFillBox(cmds, 185, 404, 455, 96, 10, D.GREEN, 0.25, 160);
          I.addRect(cmds, 185, 404, 455, 96, 10, { width: 2.2, durationMs: 180 });
          cmds.push(D.makeTextCmd("البترول: 1,512 لتر فعلي  (موازنة: 7,033 لتر)", 622, 442, { fontSize: 19, fontWeight: 900, align: "right", durationMs: 280 }));
          cmds.push(D.makeTextCmd("القيمة الفعلية: 782,800 ريال يمني", 622, 480, { fontSize: 18, fontWeight: 800, align: "right", color: D.INK_SOFT, durationMs: 240 }));

          // Card 2: Maintenance
          I.addSketchCard(cmds, 50, 546, 620, 180, D.GREEN, true);
          I.iconWrench(cmds, 114, 650, 1.15);
          cmds.push(D.makeTextCmd("الصيانة (الفعلي مقابل الموازنة)", 642, 572, { fontSize: 20, fontWeight: 900, align: "right", durationMs: 240 }));
          cmds.push(D.makeTextCmd("الفعلي: 12.75 مليون ر.ي", 635, 636, { fontSize: 27, fontWeight: 900, align: "right", color: "#19672a", durationMs: 260 }));
          cmds.push(D.makeTextCmd("الموازنة: 15.01 مليون ر.ي  (دون الموازنة)", 635, 686, { fontSize: 20, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 260 }));

          // Card 3: Open Claims Log
          I.addSketchCard(cmds, 50, 750, 620, 310, I.RED_SOFT, true);
          I.iconWarning(cmds, 114, 882, 1.05);
          cmds.push(D.makeTextCmd("سجل المطالبات المفتوحة (2026 مقابل 2025)", 642, 776, { fontSize: 20, fontWeight: 900, align: "right", durationMs: 280 }));

          I.addFillBox(cmds, 412, 822, 228, 128, 12, D.YELLOW, 0.35, 160);
          I.addRect(cmds, 412, 822, 228, 128, 12, { width: 2.3, durationMs: 180 });
          cmds.push(D.makeTextCmd("إصابات الأفراد", 526, 856, { fontSize: 18, fontWeight: 800, align: "center", durationMs: 180 }));
          cmds.push(D.makeTextCmd("6  مقابل  2", 526, 904, { fontSize: 30, fontWeight: 900, align: "center", durationMs: 200 }));
          cmds.push(D.makeTextCmd("2026        2025", 526, 936, { fontSize: 14, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 150 }));

          I.addFillBox(cmds, 175, 822, 222, 128, 12, I.RED_SOFT, 0.25, 160);
          I.addRect(cmds, 175, 822, 222, 128, 12, { width: 2.3, durationMs: 180 });
          cmds.push(D.makeTextCmd("حوادث المركبات", 286, 856, { fontSize: 18, fontWeight: 800, align: "center", durationMs: 180 }));
          cmds.push(D.makeTextCmd("45  مقابل  22", 286, 904, { fontSize: 30, fontWeight: 900, align: "center", durationMs: 200 }));
          cmds.push(D.makeTextCmd("2026        2025", 286, 936, { fontSize: 14, fontWeight: 700, align: "center", color: D.INK_SOFT, durationMs: 150 }));

          I.addFillBox(cmds, 175, 968, 465, 62, 10, D.GREEN, 0.3, 150);
          I.addRect(cmds, 175, 968, 465, 62, 10, { width: 2.1, durationMs: 160 });
          cmds.push(D.makeTextCmd("✓ تم إغلاق 35 حادث مركبة خلال عام 2026", 408, 1007, { fontSize: 20, fontWeight: 900, align: "center", durationMs: 260 }));

          I.addFooterNote(cmds, "هذه أعداد سجلات ولا تقيس شدة الحوادث أو تكلفتها", 1098, D.YELLOW);
          cmds.push(D.makePauseCmd(900));
        }
      },

      {
        id: "s8",
        badge: "المشهد 08",
        title: "الخلاصة والتوصيات",
        subtitle: "قراءة تنفيذية وضوابط ما قبل اتخاذ القرار",
        voiceover:
          "الخلاصة: المصروفات الإجمالية دون الموازنة حسابيًا، لكنها أعلى من الفترة المناظرة في ألفين وخمسة وعشرين. أما مؤشرات التشغيل فتختلف في وحداتها وفتراتها، فلا تُجمع في إجمالي واحد. قبل اتخاذ القرار، يلزم مراجعة القيم السالبة والصيغ المرتبطة بها، وتأكيد الفترة التي يغطيها جدول الوقود، والمحافظة على فصل المبالغ بالريال اليمني عن الكميات والأعداد. وتظل النتائج مشروطة بصحة الإدخالات والتصنيفات في المصدر.",
        build(cmds, scene) {
          I.addReportSlideHeader(cmds, scene.badge, scene.title, scene.subtitle);

          // Summary Card 1
          I.addSketchCard(cmds, 50, 238, 620, 175, D.GREEN, false);
          I.iconCheckmark(cmds, 108, 326, 1.15, D.GREEN);
          cmds.push(D.makeTextCmd("1. الصورة المالية العامة", 640, 286, { fontSize: 23, fontWeight: 900, align: "right", durationMs: 240 }));
          cmds.push(D.makeTextCmd("المصروفات دون الموازنة حسابياً (-43.14 مليون)", 640, 334, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 280 }));
          cmds.push(D.makeTextCmd("لكنها أعلى من الفترة المناظرة في 2025 (+34.74%)", 640, 376, { fontSize: 19, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 280 }));

          // Summary Card 2
          I.addSketchCard(cmds, 50, 438, 620, 155, D.YELLOW, false);
          I.iconWarning(cmds, 108, 515, 0.95);
          cmds.push(D.makeTextCmd("2. تباين مؤشرات التشغيل", 640, 486, { fontSize: 23, fontWeight: 900, align: "right", durationMs: 240 }));
          cmds.push(D.makeTextCmd("تختلف في وحداتها وفتراتها الزمنية؛", 640, 532, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 260 }));
          cmds.push(D.makeTextCmd("لذا لا تُجمع في إجمالي واحد", 640, 568, { fontSize: 20, fontWeight: 900, align: "right", color: "#994c00", durationMs: 240 }));

          // Action Checklist Card
          I.addSketchCard(cmds, 50, 622, 620, 415, D.YELLOW, true);
          I.iconLightbulb(cmds, 114, 708, 0.9, true);
          cmds.push(D.makeTextCmd("إجراءات لازمة قبل اتخاذ القرار", 640, 648, { fontSize: 22, fontWeight: 900, align: "right", durationMs: 280 }));

          const checks = [
            "مراجعة القيم السالبة والصيغ المرتبطة بها",
            "تأكيد الفترة الزمنية التي يغطيها جدول الوقود",
            "فصل المبالغ (ر.ي) عن الكميات والأعداد"
          ];
          checks.forEach((chk, i) => {
            const cy = 735 + i * 95;
            I.addFillBox(cmds, 170, cy - 34, 470, 72, 10, D.GREEN, 0.24, 150);
            I.addRect(cmds, 170, cy - 34, 470, 72, 10, { width: 2.2, durationMs: 170 });
            I.iconCheckmark(cmds, 608, cy + 2, 0.65, D.GREEN);
            cmds.push(D.makeTextCmd(chk, 574, cy + 10, { fontSize: 20, fontWeight: 800, align: "right", durationMs: 290 }));
          });

          I.addFooterNote(cmds, "تظل النتائج مشروطة بصحة الإدخالات والتصنيفات في المصدر", 1085, D.GREEN);
          cmds.push(D.makePauseCmd(1200));
        }
      }
    ]
  };

  // =========================================================================
  // TEMPLATE 2: ترشيد استهلاك الكهرباء — سكن الموظفين (مطابق للصورة المرفقة)
  // =========================================================================
  const ENERGY_STAFF_TEMPLATE = {
    id: "energy_staff",
    mode: "single",
    title: "ترشيد استهلاك الكهرباء... مسؤوليتنا المشتركة",
    scenes: [
      {
        id: "e_header",
        badge: "العنوان",
        title: "ترشيد استهلاك الكهرباء... مسؤوليتنا المشتركة",
        voiceover: "ترشيد استهلاك الكهرباء، مسؤوليتنا المشتركة."
      },
      {
        id: "e1",
        badge: "الرسالة 01",
        title: "السكن بيتكم الثاني",
        voiceover: "السكن بيتكم، بيتكم الثاني، فحافظوا على مرافقه."
      },
      {
        id: "e2",
        badge: "الرسالة 02",
        title: "اضبط التكييف على 24°م",
        voiceover: "اضبط التكييف على أربع وعشرين درجة مئوية."
      },
      {
        id: "e3",
        badge: "الرسالة 03",
        title: "أطفئ المكيف والأنوار عند المغادرة",
        voiceover: "أطفئ المكيف والأنوار عند المغادرة."
      },
      {
        id: "e4",
        badge: "الرسالة 04",
        title: "افصل الأجهزة من المقابس",
        voiceover: "افصل الأجهزة الكهربائية من المقابس عند عدم الاستخدام."
      },
      {
        id: "e_footer",
        badge: "الخاتمة",
        title: "معاً لبيئة مستدامة",
        voiceover: "معاً لبيئة مستدامة."
      }
    ],
    buildSingleBoard(cmds, scenes) {
      // Header: Staff Building (left) + Title (center) + Yellow Bulb (right) + underline
      I.iconBuilding(cmds, 125, 118, 1.35, "STAFF");
      I.iconLightbulb(cmds, 615, 92, 1.05, false);

      const headerTitle = scenes[0]?.title || "ترشيد استهلاك الكهرباء... مسؤوليتنا المشتركة";
      const words = headerTitle.split(" ");
      const mid = Math.ceil(words.length / 2);
      cmds.push(D.makeTextCmd(words.slice(0, mid).join(" "), 550, 96, { fontSize: 34, fontWeight: 900, align: "right", durationMs: 420 }));
      cmds.push(D.makeTextCmd(words.slice(mid).join(" "), 550, 148, { fontSize: 36, fontWeight: 900, align: "right", durationMs: 420 }));

      // Line from bulb curving into horizontal divider
      I.pushIf(
        cmds,
        D.makePathCmd(
          [
            [615, 126],
            [615, 184],
            [610, 194],
            [68, 194]
          ],
          { width: 3.1, durationMs: 380 }
        )
      );

      // Section 1: Building + Happy Residents + Bulb + Text
      I.iconBuilding(cmds, 138, 310, 1.15, "");
      I.iconPeopleGroup(cmds, 286, 355, 1.0);
      I.iconLightbulb(cmds, 298, 254, 0.72, false);
      cmds.push(D.makeTextCmd(scenes[1]?.title || "السكن بيتكم بيتكم الثاني", 648, 295, { fontSize: 32, fontWeight: 900, align: "right", durationMs: 420 }));
      cmds.push(...D.curvedArrow([642, 260], [672, 330], [610, 396], { durationMs: 260 }));
      cmds.push(...D.curvedArrow([545, 368], [440, 385], [350, 412], { dashed: [8, 7], durationMs: 260 }));

      // Section 2: Split AC 24°C + Green Check + Text
      I.iconAC(cmds, 515, 476, "24°C");
      I.iconCheckmark(cmds, 340, 496, 1.15, D.GREEN);
      cmds.push(D.makeTextCmd(scenes[2]?.title || "اضبط التكييف على 24°م", 295, 488, { fontSize: 28, fontWeight: 900, align: "right", durationMs: 420 }));
      cmds.push(...D.curvedArrow([90, 486], [42, 540], [74, 608], { durationMs: 260 }));
      I.addLine(cmds, 195, 588, 560, 588, { width: 2.4, dashed: [10, 8], durationMs: 220 });

      // Section 3: Open Door + Leaving Person + Light Switch + Text
      I.addRect(cmds, 84, 622, 62, 136, 2, { width: 2.8, durationMs: 260 });
      I.addLine(cmds, 84, 622, 128, 642, { width: 2.6, durationMs: 140 });
      I.addLine(cmds, 128, 642, 128, 768, { width: 2.6, durationMs: 160 });
      I.addLine(cmds, 128, 768, 84, 758, { width: 2.6, durationMs: 140 });
      I.iconPeopleGroup(cmds, 178, 718, 0.9);
      I.iconAC(cmds, 272, 646, "OFF");
      I.addRect(cmds, 286, 704, 28, 42, 3, { width: 2.3, durationMs: 160 });
      cmds.push(D.makeTextCmd(scenes[3]?.title || "أطفئ المكيف والأنوار عند المغادرة", 650, 688, { fontSize: 26, fontWeight: 900, align: "right", durationMs: 460 }));
      cmds.push(...D.curvedArrow([642, 705], [678, 775], [632, 838], { durationMs: 260 }));
      I.addLine(cmds, 185, 796, 565, 796, { width: 2.4, dashed: [10, 8], durationMs: 220 });

      // Section 4: Unplugging + Warning + Text
      I.addRect(cmds, 152, 838, 48, 48, 6, { width: 2.5, durationMs: 200 });
      I.addCircle(cmds, 176, 862, 14, { width: 2.1, steps: 14, durationMs: 120 });
      I.addRect(cmds, 84, 882, 42, 74, 7, { width: 2.4, durationMs: 200 });
      I.addRect(cmds, 160, 932, 48, 58, 6, { width: 2.4, durationMs: 200 });
      I.addLine(cmds, 198, 862, 265, 868, { width: 4.5, durationMs: 180 });
      I.iconWarning(cmds, 340, 858, 0.95);
      cmds.push(D.makeTextCmd(scenes[4]?.title || "افصل الأجهزة من المقابس", 648, 898, { fontSize: 28, fontWeight: 900, align: "right", durationMs: 420 }));
      cmds.push(...D.curvedArrow([68, 930], [42, 995], [88, 1052], { dashed: [7, 6], durationMs: 260 }));
      I.addLine(cmds, 210, 1020, 560, 1020, { width: 2.4, dashed: [10, 8], durationMs: 220 });

      // Footer: Eco Bulb with Green Leaf + Text
      I.iconLightbulb(cmds, 376, 1122, 1.35, true);
      I.addLine(cmds, 165, 1188, 585, 1188, { width: 2.1, dashed: [8, 7], durationMs: 200 });
      cmds.push(D.makeTextCmd(scenes[5]?.title || "معاً لبيئة مستدامة", 285, 1118, { fontSize: 33, fontWeight: 900, align: "right", durationMs: 420 }));
      cmds.push(D.makePauseCmd(900));
    }
  };

  function cloneTemplate(id) {
    const src = id === "energy_staff" ? ENERGY_STAFF_TEMPLATE : ADMIN_REPORT_DEFAULT;
    return {
      ...src,
      scenes: src.scenes.map((s) => ({ ...s }))
    };
  }

  return {
    cloneTemplate
  };
})();
