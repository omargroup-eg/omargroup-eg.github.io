#!/usr/bin/env node
/* عمر جروب — مولّد نسخة جديدة (config-driven)
   الاستخدام:
   node tools/new-copy.mjs --slug acme --brand "أكمي" --whatsapp 201012345678 \
        --key "ShopKey2026" --firebase ./acme-firebase.json --out ./copies/acme

   --firebase: ملف JSON فيه إعدادات مشروع Firebase الجديد
   (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId)
   --key: باسورد حسابات المحل التلاتة في المشروع الجديد (manager@/staff@/supervisor@)
   السكربت بيكوّن ملف النسخة كامل + يشفر المفتاح جوه firebase-sync.js + يطبع خطوات النشر.
*/
import fs from 'node:fs';
import path from 'node:path';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const k = String(process.argv[i] || '').replace(/^--/, '');
  args[k] = process.argv[i + 1];
}
const need = ['slug', 'brand', 'whatsapp', 'key', 'firebase'];
for (const k of need) if (!args[k]) { console.error('ناقص: --' + k); process.exit(1); }

const src = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(args.out || path.join(src, 'copies', args.slug));
const fb = JSON.parse(fs.readFileSync(path.resolve(args.firebase), 'utf8'));
for (const k of ['apiKey', 'authDomain', 'projectId', 'appId']) {
  if (!fb[k]) { console.error('إعدادات Firebase ناقصة: ' + k); process.exit(1); }
}

const FILES = ['index.html', 'app.js', 'app.min.js', 'styles.css', 'firebase-sync.js', 'sync.js',
  'update.js', 'surahs.js', 'fixtures.js', 'icons3d.js', 'manifest.webmanifest', 'sw.js', 'firestore.rules'];
const DIRS = ['fonts', 'icons', 'logos'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of FILES) {
  const from = path.join(src, f);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(out, f));
}
for (const d of DIRS) {
  const from = path.join(src, d);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(out, d), { recursive: true });
}

/* config.js: كل حاجة خاصة بالمحل */
const cfg = {
  brand: args.brand,
  tagline: args.tagline || 'خدمات الدفع والشحن',
  theme: { navy: args.navy || '#141C6E', accent: args.accent || '#C42439', cream: args.cream || '#F4F1E9' },
  whatsapp: String(args.whatsapp).replace(/[^0-9]/g, ''),
  logo: args.logo || './icons/logo-emblem.svg?v=1',
  ads: [],
  sheetUrl: args.sheetUrl || '',
  firebase: fb
};
fs.writeFileSync(path.join(out, 'config.js'),
  '/* ' + args.brand + ' — إعدادات المحل. كل حاجة من هنا. */\n' +
  'window.OG_CONFIG = ' + JSON.stringify(cfg, null, 2) + ';\n', 'utf8');

/* تشفير مفتاح المحل جوه firebase-sync.js */
const XK = 'ogK9';
const key = String(args.key);
let x = '';
for (let i = 0; i < key.length; i++) x += String.fromCharCode(key.charCodeAt(i) ^ XK.charCodeAt(i % XK.length));
const blob = Buffer.from(x, 'latin1').toString('base64');
const fbPath = path.join(out, 'firebase-sync.js');
let fbs = fs.readFileSync(fbPath, 'utf8');
fbs = fbs.replace(/var SHOP_BLOB = "[^"]*"/, 'var SHOP_BLOB = "' + blob + '"');
fs.writeFileSync(fbPath, fbs, 'utf8');

/* كاش الـservice worker باسم النسخة */
const swPath = path.join(out, 'sw.js');
let sw = fs.readFileSync(swPath, 'utf8');
sw = sw.replace(/const CACHE = '[^']*'/, "const CACHE = '" + args.slug + "-v1'");
fs.writeFileSync(swPath, sw, 'utf8');

console.log('تم إنشاء النسخة في: ' + out);
console.log('');
console.log('الخطوات المطلوبة (مرة واحدة لكل نسخة):');
console.log('1) Firebase Console → مشروع جديد → Firestore (production) → الصق firestore.rules → Publish.');
console.log('2) Authentication → فعّل Email/Password + Anonymous.');
console.log('3) Authentication → أضف ٣ حسابات: manager@، staff@، supervisor@ (الدومين اللي في القواعد) وباسوردهم = نفس --key.');
console.log('4) ريبو جديد على GitHub → ارفع ملفات ' + path.basename(out) + ' → Settings → Pages → Deploy from branch (main / root).');
console.log('5) افتح الموقع → #/setup → اكتب اسم المحل والواتساب وكود المدير والباسورد → يبقى جاهز.');
