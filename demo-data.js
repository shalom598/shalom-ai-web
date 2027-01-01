export const SPEAKER_PALETTE = [
  "#1D4ED8",
  "#0D9488",
  "#7C3AED",
  "#D97706",
  "#DB2777",
  "#059669",
  "#0284C7",
  "#475569",
];

export const INITIAL_DEMO_CONVERSATIONS = [
  {
    id: "demo_conv_1",
    createdAt: "2027-01-01T09:10:00.000Z",
    durationSeconds: 312,
    isDemo: true,
    speakers: [
      { id: "spk_1", label: "שלום", role: "יזם / ספק" },
      { id: "spk_2", label: "רועי", role: "לקוח" },
    ],
    segments: [
      {
        id: "seg_1",
        speakerId: "spk_1",
        text: "היי רועי, עברתי על האפיון ששלחת. אפשר למסור את המערכת המלאה כולל גרסת מובייל תוך 14 ימי עסקים.",
        startSeconds: 0,
        endSeconds: 7.4,
      },
      {
        id: "seg_2",
        speakerId: "spk_2",
        text: "מעולה. מבחינת תקציב, אנחנו מדברים על 8,000 ש״ח פלוס מע״מ כמו שדיברנו?",
        startSeconds: 8.0,
        endSeconds: 13.5,
      },
      {
        id: "seg_3",
        speakerId: "spk_1",
        text: "כן, בדיוק — 8,000 ש״ח + מע״מ. 50% מקדמה לפני תחילת העבודה ביום ראשון, ו-50% במסירה אחרי בדיקות.",
        startSeconds: 14.2,
        endSeconds: 22.8,
      },
      {
        id: "seg_4",
        speakerId: "spk_2",
        text: "מוסכם לגמרי. אשמח שתשלח לי הסכם מסודר לחתימה כבר מחר כדי שנספיק להעביר מקדמה.",
        startSeconds: 23.4,
        endSeconds: 29.6,
      },
      {
        id: "seg_5",
        speakerId: "spk_1",
        text: "סגור, מחר בבוקר אצלך במייל. לגבי תחזוקה חודשית — נבדוק אם לכלול את החודש הראשון כחלק מהמסירה.",
        startSeconds: 30.2,
        endSeconds: 37.8,
      },
    ],
    analysis: {
      title: "סגירת עסקת פיתוח אפליקציה — שלום ורועי",
      executiveSummary:
        "הצדדים סיכמו על פיתוח ומסירת מערכת מלאה כולל גרסת מובייל תוך 14 ימי עסקים בעלות של 8,000 ש״ח + מע״מ, בתנאי תשלום של 50% מקדמה ו-50% במסירה.",
      toneAndDynamics:
        "שיחה חיובית, ממוקדת ועניינית עם הסכמה מהירה על לוחות זמנים ותקציב.",
      agreements: [
        {
          id: "agr_1",
          title: "מחיר ותנאי תשלום",
          details: "עלות כוללת של 8,000 ש״ח + מע״מ; 50% מקדמה לפני תחילת העבודה ו-50% במסירה לאחר בדיקות.",
          parties: ["שלום", "רועי"],
          effectiveDate: "יום ראשון הקרוב",
          conditions: "קבלת מקדמה לפני תחילת הפיתוח",
          status: "agreed",
        },
        {
          id: "agr_2",
          title: "לוח זמנים למסירה",
          details: "אספקת מערכת מלאה כולל התאמה לנייד בתוך 14 ימי עסקים.",
          parties: ["שלום", "רועי"],
          effectiveDate: "מתחיל עם קבלת המקדמה",
          conditions: null,
          status: "agreed",
        },
        {
          id: "agr_3",
          title: "תחזוקה בחודש הראשון",
          details: "בחינת הכללת תחזוקה שוטפת בחודש הראשון כחלק מהעסקה.",
          parties: ["שלום", "רועי"],
          effectiveDate: null,
          conditions: "דורש אישור סופי בהסכם הכתוב",
          status: "needs_followup",
        },
      ],
      decisions: [
        "מתחילים בפיתוח ביום ראשון מיד לאחר קבלת המקדמה",
        "עבודה לפי האפיון המעודכן ששלח רועי",
      ],
      actionItems: [
        {
          id: "task_1",
          title: "לשלוח הסכם מסודר לחתימה במייל",
          ownerSpeakerId: "spk_1",
          ownerName: "שלום",
          dueDate: "מחר בבוקר",
          priority: "high",
          completed: false,
        },
        {
          id: "task_2",
          title: "להעביר 50% מקדמה לאחר חתימה על ההסכם",
          ownerSpeakerId: "spk_2",
          ownerName: "רועי",
          dueDate: "לפני יום ראשון",
          priority: "high",
          completed: false,
        },
        {
          id: "task_3",
          title: "להגדיר סעיף תחזוקה לחודש הראשון",
          ownerSpeakerId: "spk_1",
          ownerName: "שלום",
          dueDate: "לפני שליחת ההסכם",
          priority: "medium",
          completed: false,
        },
      ],
      insights: [
        {
          category: "risk",
          title: "תלות במועד קבלת המקדמה",
          description: "עיכוב בחתימה או בהעברת המקדמה ידחה את פתיחת הפיתוח ביום ראשון ואת מועד המסירה.",
        },
        {
          category: "agreement_insight",
          title: "בהירות גבוהה בתנאים המסחריים",
          description: "סכום העסקה, חלוקת התשלומים ומשך הביצוע הוגדרו בצורה מפורשת וללא עמימות.",
        },
        {
          category: "next_step",
          title: "סגירת סעיף התחזוקה בכתב",
          description: "מומלץ להבהיר בהסכם מה כוללת התמיכה בחודש הראשון (תיקוני באגים מול פיצ'רים חדשים).",
        },
      ],
      openQuestions: [
        "האם התחזוקה בחודש הראשון כלולה במחיר או מתומחרת בנפרד?",
        "מי איש הקשר מטעם הלקוח לבדיקות הקבלה לפני התשלום השני?",
      ],
      participants: [
        { id: "spk_1", label: "שלום", role: "יזם / ספק" },
        { id: "spk_2", label: "רועי", role: "לקוח" },
      ],
    },
    chatHistory: [],
  },
  {
    id: "demo_conv_2",
    createdAt: "2026-12-31T15:40:00.000Z",
    durationSeconds: 194,
    isDemo: true,
    speakers: [
      { id: "spk_1", label: "שלום", role: "מנהל מוצר" },
      { id: "spk_2", label: "דנה", role: "מעצבת UX" },
      { id: "spk_3", label: "איתי", role: "מפתח" },
    ],
    segments: [
      {
        id: "seg_2_1",
        speakerId: "spk_1",
        text: "אנחנו רוצים שמשתמשים יוכלו לפתוח את SHALOM AI ישר מהנייד, גם מאייפון וגם מאנדרואיד, בלי להסתבך.",
        startSeconds: 0,
        endSeconds: 7.2,
      },
      {
        id: "seg_2_2",
        speakerId: "spk_2",
        text: "גרסת PWA עם כפתור הקלטה בולט בתחתית ותצוגת כרטיסיות להסכמות תעבוד הכי חלק על שני המכשירים.",
        startSeconds: 7.8,
        endSeconds: 14.9,
      },
      {
        id: "seg_2_3",
        speakerId: "spk_3",
        text: "אני דואג ל-MediaRecorder, ייבוא קבצי אודיו והוספה למסך הבית. נסיים גרסה ראשונה עד יום שלישי.",
        startSeconds: 15.5,
        endSeconds: 23.0,
      },
    ],
    analysis: {
      title: "תכנון חוויית מובייל ו-PWA ל-SHALOM AI",
      executiveSummary:
        "הצוות החליט לבנות גרסת Web/PWA מותאמת ל-iPhone ו-Android עם הקלטה ישירה, ייבוא קבצים ותצוגת הסכמות בכרטיסיות.",
      toneAndDynamics: "שיחת צוות פרודוקטיבית עם חלוקת אחריות ברורה.",
      agreements: [
        {
          id: "agr_2_1",
          title: "השקת גרסת Web/PWA ראשונה",
          details: "פיתוח גרסת מובייל דפדפן התומכת בהוספה למסך הבית, הקלטה חיה וייבוא אודיו עד יום שלישי.",
          parties: ["שלום", "דנה", "איתי"],
          effectiveDate: "יום שלישי",
          conditions: null,
          status: "agreed",
        },
      ],
      decisions: [
        "תעדוף PWA תומך iOS Safari ו-Android Chrome לפני הגשה לחנויות",
        "ניווט תחתון עם גישה מיידית להקלטה",
      ],
      actionItems: [
        {
          id: "task_2_1",
          title: "לאשר סקיצת מסכי מובייל וטאב הסכמות",
          ownerSpeakerId: "spk_2",
          ownerName: "דנה",
          dueDate: "מחר",
          priority: "medium",
          completed: true,
        },
        {
          id: "task_2_2",
          title: "לממש הקלטת מיקרופון וייבוא אודיו בדפדפן",
          ownerSpeakerId: "spk_3",
          ownerName: "איתי",
          dueDate: "יום שלישי",
          priority: "high",
          completed: false,
        },
      ],
      insights: [
        {
          category: "opportunity",
          title: "זמן הגעה מהיר למשתמשים",
          description: "PWA מאפשר הפצה מיידית בקישור אחד לשני סוגי המכשירים ללא המתנה לאישורי חנויות.",
        },
      ],
      openQuestions: ["האם להוסיף ייצוא PDF ישירות מתפריט השיתוף בנייד?"],
      participants: [
        { id: "spk_1", label: "שלום", role: "מנהל מוצר" },
        { id: "spk_2", label: "דנה", role: "מעצבת UX" },
        { id: "spk_3", label: "איתי", role: "מפתח" },
      ],
    },
    chatHistory: [],
  },
];

export function buildDemoProcessedConversation(contextNotes = "") {
  const now = new Date();
  return {
    id: `conv_${Date.now()}`,
    createdAt: now.toISOString(),
    durationSeconds: 148,
    isDemo: true,
    speakers: [
      { id: "spk_1", label: "דובר 1", role: "מזמין" },
      { id: "spk_2", label: "דובר 2", role: "ספק" },
    ],
    segments: [
      {
        id: `seg_${Date.now()}_1`,
        speakerId: "spk_1",
        text: contextNotes
          ? `סיכום שיחה (${contextNotes}): חשוב לנו לסיים את כל שלבי העבודה עד סוף החודש בלי הפתעות במחיר.`
          : "חשוב לנו לסיים את כל שלבי העבודה עד סוף החודש בלי הפתעות במחיר.",
        startSeconds: 0,
        endSeconds: 6.5,
      },
      {
        id: `seg_${Date.now()}_2`,
        speakerId: "spk_2",
        text: "מאה אחוז. המחיר סגור על 4,500 ש״ח כולל התקנה ואחריות לשנה, ונשלח אישור בוואטסאפ היום בערב.",
        startSeconds: 7.0,
        endSeconds: 14.2,
      },
    ],
    analysis: {
      title: contextNotes ? `סיכום: ${contextNotes.slice(0, 42)}` : "שיחת תיאום והסכמת שירות חדשה",
      executiveSummary:
        "סוכם על השלמת העבודה עד סוף החודש במחיר קבוע של 4,500 ש״ח כולל התקנה ואחריות לשנה, עם אישור כתוב בוואטסאפ עוד היום.",
      toneAndDynamics: "שיחה ישירה וברורה עם התחייבות למחיר סופי ומועד מסירה.",
      agreements: [
        {
          id: `agr_${Date.now()}_1`,
          title: "מחיר סופי ואחריות לשנה",
          details: "4,500 ש״ח כולל התקנה ואחריות מלאה לשנה, מסירה עד סוף החודש.",
          parties: ["דובר 1", "דובר 2"],
          effectiveDate: "עד סוף החודש",
          conditions: "שליחת אישור כתוב בוואטסאפ היום בערב",
          status: "agreed",
        },
      ],
      decisions: ["אין תוספות מחיר מעבר לסכום שסוכם"],
      actionItems: [
        {
          id: `task_${Date.now()}_1`,
          title: "לשלוח אישור מסוכם בוואטסאפ",
          ownerSpeakerId: "spk_2",
          ownerName: "דובר 2",
          dueDate: "היום בערב",
          priority: "high",
          completed: false,
        },
      ],
      insights: [
        {
          category: "agreement_insight",
          title: "מומלץ לתת שמות לדוברים",
          description: "לחץ על תגיות הדוברים למעלה כדי להחליף את 'דובר 1' ו-'דובר 2' לשמות האמיתיים בכל ההסכמות והמשימות.",
        },
      ],
      openQuestions: ["האם המחיר כולל מע״מ?"],
      participants: [
        { id: "spk_1", label: "דובר 1", role: "מזמין" },
        { id: "spk_2", label: "דובר 2", role: "ספק" },
      ],
    },
    chatHistory: [],
  };
}

export function generateOfflineAction(actionType, conv, customInstruction = "") {
  const { analysis } = conv;
  const agrLines = analysis.agreements
    .map((a, i) => `${i + 1}. ${a.title}: ${a.details}${a.conditions ? ` (תנאי: ${a.conditions})` : ""}`)
    .join("\n");
  const taskLines = analysis.actionItems
    .map((t) => `• ${t.title} — אחראי: ${t.ownerName}${t.dueDate ? ` (${t.dueDate})` : ""}`)
    .join("\n");

  if (actionType === "whatsapp") {
    return {
      title: "הודעת וואטסאפ מוכנה",
      content: `היי! מסכם בקצרה את השיחה שלנו (${analysis.title}):\n\n*מה שסיכמנו:*\n${agrLines || analysis.executiveSummary}\n\n*צעדים הבאים:*\n${taskLines || "אין משימות פתוחות."}\n\nאשמח לאישור שזה תואם להבנה שלך 🙏`,
    };
  }
  if (actionType === "email") {
    return {
      title: "טיוטת אימייל מקצועית",
      content: `נושא: סיכום שיחה והסכמות — ${analysis.title}\n\nשלום,\n\nבהמשך לשיחתנו, להלן סיכום ההסכמות והמשימות:\n\nתקציר:\n${analysis.executiveSummary}\n\nהסכמות עיקריות:\n${agrLines}\n\nמשימות להמשך:\n${taskLines}\n\nנשמח לאישור במייל חוזר.\nבברכה`,
    };
  }
  if (actionType === "protocol") {
    return {
      title: "מסמך הסכמות ופרוטוקול",
      content: `פרוטוקול הסכמות — ${analysis.title}\nמשתתפים: ${conv.speakers.map((s) => s.label).join(", ")}\n\n1. תקציר מנהלים\n${analysis.executiveSummary}\n\n2. סעיפי הסכמה\n${agrLines}\n\n3. החלטות\n${analysis.decisions.map((d) => `• ${d}`).join("\n")}\n\n4. שאלות פתוחות\n${analysis.openQuestions.map((q) => `• ${q}`).join("\n")}`,
    };
  }
  if (actionType === "tasks_summary") {
    return {
      title: "תכנית משימות לפי אחראי",
      content: `רשימת משימות — ${analysis.title}\n\n${taskLines || "לא זוהו משימות."}`,
    };
  }
  return {
    title: "תוצר מותאם אישית",
    content: `בקשה: ${customInstruction || "סיכום מותאם"}\n\n${analysis.executiveSummary}\n\n${agrLines}`,
  };
}

export function answerOfflineQuestion(question, conv) {
  const q = question.toLowerCase();
  const speakerMap = Object.fromEntries(conv.speakers.map((s) => [s.id, s.label]));
  const matchingSegs = conv.segments.filter((seg) =>
    q.split(/\s+/).some((word) => word.length > 2 && seg.text.toLowerCase().includes(word))
  );

  if (matchingSegs.length > 0) {
    const quotes = matchingSegs
      .slice(0, 2)
      .map((s) => `• ${speakerMap[s.speakerId] || s.speakerId} (${formatTime(s.startSeconds)}): "${s.text}"`)
      .join("\n");
    return `מצאתי התייחסות ישירה בתמלול:\n${quotes}`;
  }
  if (q.includes("הסכמ") || q.includes("מחיר") || q.includes("סוכם")) {
    return conv.analysis.agreements
      .map((a) => `• ${a.title}: ${a.details}`)
      .join("\n") || conv.analysis.executiveSummary;
  }
  if (q.includes("משימ") || q.includes("אחראי") || q.includes("לעשות")) {
    return conv.analysis.actionItems
      .map((t) => `• ${t.title} — ${t.ownerName} (${t.dueDate || "ללא מועד"})`)
      .join("\n");
  }
  return `לפי סיכום השיחה: ${conv.analysis.executiveSummary} (חבר מפתח GEMINI_API_KEY בשרת למענה AI חופשי מלא.)`;
}

export function formatTime(sec) {
  const total = Math.max(0, Math.floor(sec || 0));
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}
