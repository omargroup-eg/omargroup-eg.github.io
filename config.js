/* ==========================================================
   عمر جروب — إعدادات سريعة
   ----------------------------------------------------------
   ١) رقم واتساب استقبال الطلبات: ده المكان الوحيد اللي بيأثر
      على كل الأجهزة. غيّر الرقم هنا وبس (بصيغة دولية بدون +).
      الرقم الحالي مؤقت (0000) لحد ما محمد يبعت رقم أستاذ إيهاب.
      افتح نفس الرقم على واتساب الويب في المحل عشان الإشعار
      ييجي على الكمبيوتر على طول.
   ========================================================== */
window.OG_CONFIG = {
  /* v158: كل حاجة خاصة بالمحل من هنا. أي نسخة جديدة = الملف ده + قاعدة بيانات لوحدها. */
  brand: "عمر جروب",
  tagline: "شحن · فواتير · تحويل · تكنولوجيا",
  /* ألوان المحل: نفس المتغيرات اللي في styles.css */
  theme: { navy: "#141C6E", accent: "#C42439", cream: "#F4F1E9" },
  whatsapp: "201000000000",
  /* اللوجو: المكان الوحيد اللي بيتغيّر فيه. لما اللوجو النهائي يخلص،
     حط الملف في icons/ وغيّر السطر ده وبس. */
  logo: "./icons/logo-emblem.svg?v=149",
  /* v146: الإعلانات — من هنا بس، من غير كود. سطر لكل إعلان لو حبيت تكتبها كنص. */
  ads: [
    {
      t: 'Three \u2691 \u2014 \u0623\u0628\u0644\u064a\u0643\u064a\u0634\u0646 \u0663',
      d: '\u0645\u0646\u0635\u0627\u062a \u062a\u0639\u0644\u064a\u0645\u064a\u0629: \u0627\u0644\u0632\u0645\u0643\u0627\u0646 \u00b7 \u0641\u0648\u0644\u062a \u00b7 \u062f\u0648\u064a\u062a\u0634 \u0623\u0643\u0627\u062f\u064a\u0645\u064a',
      url: 'https://three-eg.github.io',
      c: 'a',
      logo: './icons/three-icon.svg',
      cta: '\u0627\u0641\u062a\u062d \u0627\u0644\u0623\u0628\u0644\u064a\u0643\u064a\u0634\u0646',
      row: [
        { img: './icons/spacetime-icon.png', t: '\u0627\u0644\u0632\u0645\u0643\u0627\u0646' },
        { img: './icons/plat-volt.jpg', t: '\u0641\u0648\u0644\u062a' },
        { img: './icons/plat-deutsch.jpg', t: '\u062f\u0648\u064a\u062a\u0634 \u0623\u0643\u0627\u062f\u064a\u0645\u064a' }
      ]
    },
    {
      t: '\u0645\u0630\u0643\u0631\u0627\u062a \u0627\u0644\u0632\u0645\u0643\u0627\u0646',
      d: '\u0645\u0630\u0643\u0631\u0627\u062a \u0648\u0645\u0631\u0627\u062c\u0639\u0627\u062a \u0648\u0646\u0645\u0627\u0630\u062c \u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a',
      url: 'https://thespacetime.basata.shop',
      c: 'b',
      logo: './icons/spacetime-icon.png',
      cta: '\u0627\u0641\u062a\u062d \u0627\u0644\u0645\u062a\u062c\u0631'
    },
    {
      t: '\u0623\u0648\u0644\u0627\u062f \u0631\u062d\u064a\u0644 \u0644\u0644\u062a\u062c\u0627\u0631\u0629 \u0648\u0627\u0644\u062a\u0648\u0632\u064a\u0639',
      d: '\u0623\u062c\u0647\u0632\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629 \u0648\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u0629 \u0628\u0627\u0644\u062a\u0642\u0633\u064a\u0637',
      url: 'https://awlad-rahil.github.io/',
      c: 'b',
      partner: true,
      logo: './icons/rahil-logo-mark.svg',
      cta: '\u0627\u0641\u062a\u062d \u0627\u0644\u0645\u0648\u0642\u0639'
    }
  ],
  /* رابط جوجل شيت (Apps Script Web App). POST بـ text/plain والجسم JSON نصي. */
  sheetUrl: "https://script.google.com/macros/s/AKfycbzDD_gYfzTTjk1QpVjOuRgyQSYfo1mHrvMRjjOCh560wLyNH3qEQQmtopK2VoRUvGf6Hw/exec",
  /* قاعدة بيانات المحل: مشروع Firebase بتاعه. نسخة جديدة = مشروع جديد من هنا. */
  firebase: {
    apiKey: "AIzaSyAdWLW8MhrJ53xCOEHXqJuRpjDrnhtCaGk",
    authDomain: "omargroup-app.firebaseapp.com",
    projectId: "omargroup-app",
    storageBucket: "omargroup-app.firebasestorage.app",
    messagingSenderId: "105776368165",
    appId: "1:105776368165:web:3391c834db8cdaf5664dcc"
  }
};
