/* =========================================================
   عمر جروب، تطبيق العميل (نسخة أولى)
   بيانات محلية على الجهاز + إرسال الطلب على واتساب.
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.OG_CONFIG || {};
  var DEFAULT_SETTINGS = {
    brand: 'عمر جروب',
    tagline: 'شحن · فواتير · تحويل · تكنولوجيا',
    whatsapp: CFG.whatsapp || '201000000000',
    waOrders: true,
    staffUser: 'staff',
    staffPass: '1234',
    managerUser: 'manager',
    managerPass: '1234',
    supervisorUser: 'supervisor',
    supervisorPass: '1234',
    commissionPercent: 0,
    commissionFixed: 0,
    rechargePresets: [5, 10, 15, 20, 25, 50, 100],
    storeNote: 'السعر بيتحدد من المحل، وبيتبعتلك على واتساب قبل التنفيذ.'
  };

  var K = { settings: 'og_settings_v1', orders: 'og_orders_v1', session: 'og_session_v1', draft: 'og_draft_v1' };

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    if (SHOP_KEYS[key]) cloudPush();
  }
  function settings() {
    var s = read(K.settings, {});
    var out = Object.assign({}, DEFAULT_SETTINGS, s || {});
    if (!out.whatsapp) out.whatsapp = DEFAULT_SETTINGS.whatsapp;
    return out;
  }
  function saveSettings(patch) {
    var s = Object.assign(settings(), patch || {});
    write(K.settings, s);
    return s;
  }
  /* v136: الطلبات بقت جاية من السحابة لحظياً (LIVE_ORDERS)، والنسخة المحلية احتياطي */
  var LIVE_ORDERS = null, CUST_ORDERS = null;
  function orders() { return LIVE_ORDERS || read(K.orders, []) || []; }
  function saveOrders(list) { write(K.orders, list); }
  function session() { return read(K.session, null); }
  function saveSession(v) { write(K.session, v); }

  /* ---------------- طبقة المزامنة (Firestore) ---------------- */
  var hydrating = false;
  var SHOP_KEYS = { 'og_settings_v1': 1, 'og_orders_v1': 1, 'og_handovers_v1': 1, 'og_machines_v1': 1, 'og_mlog_v1': 1, 'og_disputes_v1': 1, 'og_payclaims_v1': 1, 'og_ops_v1': 1, 'og_notifs_v1': 1, 'og_debts_v1': 1 };
  function isShop() {
    var r = (session() || {}).role;
    return r === 'staff' || r === 'supervisor' || r === 'manager';
  }
  function cloudPayload() {
    return {
      settings: read('og_settings_v1', {}),
      handovers: read('og_handovers_v1', []),
      machines: read('og_machines_v1', null),
      mlog: read('og_mlog_v1', []),
      notifs: read('og_notifs_v1', []),
      debts: read('og_debts_v1', []),
      savedAt: new Date().toISOString()
    };
  }
  function cloudPush() {
    if (hydrating || !window.OGCloud || !isShop()) return;
    try { window.OGCloud.push(cloudPayload()); } catch (e) {}
  }
  /* v136: إرسال الطلب للسحابة مع إعادة محاولة — لو النت قطع الطلب يتحفظ محلياً ويتعاد */
  function cloudAddOrder(o) {
    if (!window.OGCloud || !window.OGCloud.addOrder) return;
    function attempt(n) {
      var pr;
      try { pr = window.OGCloud.addOrder(o); } catch (e) { pr = Promise.reject(e); }
      if (!pr || !pr.then) return;
      pr.then(function () {}).catch(function () {
        if (n < 3) { setTimeout(function () { attempt(n + 1); }, 1200 * n); return; }
        toast('الطلب محفوظ على جهازك، وهنحاول نبعته للمحل تاني أول ما النت يرجع');
      });
    }
    attempt(1);
  }
  function hydrate(p) {
    if (!p) return;
    hydrating = true;
    try {
      if (p.settings) write('og_settings_v1', p.settings);
      if (p.orders) write('og_orders_v1', p.orders);
      if (p.handovers) write('og_handovers_v1', p.handovers);
      if (p.machines) write('og_machines_v1', p.machines);
      if (p.mlog) write('og_mlog_v1', p.mlog);
      if (p.notifs) write('og_notifs_v1', p.notifs);
      if (p.debts) write('og_debts_v1', p.debts);
    } finally { hydrating = false; }
  }
  function cloudStart() {
    if (!window.OGCloud || !isShop()) return;
    window.OGCloud.pull().then(function (p) {
      if (p) { hydrate(p); render(); }
      window.OGCloud.watch(function (payload) { hydrate(payload); render(); });
    }).catch(function () {});
  }
  /* v136: دخول جهاز المحل على Firebase. لو باسورد الموظف اتغيّر ومطابقش حساب الجهاز،
     بنجرّب باسورد الجهاز الافتراضي عشان الإشعارات اللحظية تفضل شغالة. */
  function cloudSignIn(role, pass) {
    if (!window.OGCloud) return;
    var user = role === 'manager' ? 'manager' : role === 'supervisor' ? 'supervisor' : 'staff';
    var email = user + '@omargroup-app.com';
    var tries = [];
    if (pass) tries.push(String(pass) + 'og');
    if (tries.indexOf('1234og') < 0) tries.push('1234og');
    var i = 0;
    function attempt() {
      if (i >= tries.length) { CLOUD_ORD_ERR = 'auth'; return; }
      var pw = tries[i++];
      window.OGCloud.signInStaff(email, pw).then(function () {
        CLOUD_ORD_ERR = '';
        cloudStart();
        ordersLiveStop();
        ordersLiveStart();
      }).catch(function () { attempt(); });
    }
    attempt();
  }

  /* v139: أكواد الدفتر من الشيت (كود + اسم + مبالغ) */
  function pullSheetLedger() {
    if (!window.OG_SHEET || !window.OG_SHEET.pull || pullSheetLedger._on) return;
    pullSheetLedger._on = true;
    try {
      window.OG_SHEET.pull().then(function (snap) {
        var list = (snap && snap.debts && snap.debts.list) || [];
        if (!list.length) return;
        write('og_sheet_debts_v1', list);
        render();
      }).catch(function () { pullSheetLedger._on = false; });
    } catch (e) { pullSheetLedger._on = false; }
  }

  /* ---------------- v136: الطلبات لحظياً من Firestore ---------------- */
  function orderAt(o) { return Date.parse(o.ts || o.sortKey || '') || 0; }
  function normalizeOrder(d) {
    var o = {};
    for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k)) o[k] = d[k];
    o.docId = d.docId || '';
    o.id = d.orderId || d.id || d.docId;
    o.ts = d.sortKey || d.clientTs || nowISO();
    o.customer = { name: d.customerName || (d.customer || {}).name || '', phone: d.customerPhone || (d.customer || {}).phone || '' };
    o.status = d.status || 'new';
    o.executedBy = d.doneByName || d.takenByName || '';
    o.at = orderAt(o);
    return o;
  }
  function sortOrders(list) { return list.sort(function (a, b) { return b.at - a.at; }); }
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = beep._ac || (beep._ac = new AC());
      var os = ac.createOscillator(), gn = ac.createGain();
      os.type = 'sine'; os.frequency.value = 880;
      gn.gain.value = 0.0001;
      os.connect(gn); gn.connect(ac.destination);
      var t = ac.currentTime;
      gn.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      os.start(t); os.stop(t + 0.5);
    } catch (e) {}
  }
  function ordersSeenAt() { return Number(read('og_ordseen_v1', 0) || 0); }
  function markOrdersSeen() { write('og_ordseen_v1', Date.now()); }
  function unreadOrders() {
    if (!isShop()) return 0;
    var t = ordersSeenAt();
    return orders().filter(function (o) { return o.status === 'new' && o.at > t; }).length;
  }
  var CLOUD_ORD_ERR = '', ORD_UNSUB = null;
  function ordersLiveStop() {
    if (ORD_UNSUB) { try { ORD_UNSUB(); } catch (e) {} ORD_UNSUB = null; }
    ordersLiveStart._on = false;
  }
  function ordersLiveStart() {
    if (!window.OGCloud || !window.OGCloud.watchOrders || !isShop() || ordersLiveStart._on) return;
    ordersLiveStart._on = true;
    ORD_UNSUB = window.OGCloud.watchOrders(function (list) {
      var arr = sortOrders((list || []).map(normalizeOrder).filter(function (o) { return o.id; }));
      var prev = LIVE_ORDERS;
      LIVE_ORDERS = arr;
      try { localStorage.setItem(K.orders, JSON.stringify(arr.slice(0, 300))); } catch (e) {}
      if (prev) {
        var fresh = arr.filter(function (o) {
          return o.status === 'new' && !prev.some(function (p) { return p.docId === o.docId; });
        });
        if (fresh.length) {
          toast('طلب جديد: ' + fresh[0].serviceName + ' — ' + (fresh[0].customer.name || 'عميل'));
          beep();
          document.title = '● ' + settings().brand;
        }
      }
      CLOUD_ORD_ERR = '';
      render();
    }, function () {
      CLOUD_ORD_ERR = 'perm';
      render();
    });
  }
  function customerOrdersLiveStart() {
    if (!window.OGCloud || !window.OGCloud.watchCustomerOrders || isShop() || customerOrdersLiveStart._on) return;
    customerOrdersLiveStart._on = true;
    window.OGCloud.watchCustomerOrders(function (list) {
      CUST_ORDERS = sortOrders((list || []).map(normalizeOrder).filter(function (o) { return o.id; }));
      render();
    }, function () {});
  }
  function myOrders() {
    if (CUST_ORDERS) return CUST_ORDERS;
    var ses = session();
    return orders().filter(function (o) {
      return !ses || !ses.phone || digits((o.customer || {}).phone) === digits(ses.phone);
    });
  }
  function claimOrderNow(docId) {
    if (!window.OGCloud || !window.OGCloud.claimOrder) return;
    claimOrderNow._tried = claimOrderNow._tried || {};
    if (claimOrderNow._tried[docId]) return;
    claimOrderNow._tried[docId] = 1;
    var ses = session() || {};
    window.OGCloud.claimOrder(docId, { name: ses.name || '', code: ses.code || '' }).then(function (r) {
      if (r && r.ok) toast('الطلب بقى باسمك — قيد التنفيذ');
      else if (r && r.reason === 'taken') toast('الطلب ده اتنفّذ بواسطة ' + (r.by || 'حد تاني') + ' — حالته ' + statusLabel(r.status));
    }).catch(function () {});
  }
  function setOrderStatusNow(docId, val) {
    if (!window.OGCloud || !window.OGCloud.setOrderStatus) return;
    var ses = session() || {};
    window.OGCloud.setOrderStatus(docId, val, { name: ses.name || '', code: ses.code || '' }).catch(function () {});
  }
  function boot() {
    splash();
    render();
    try {
      quranBar();
      if (quranCfg().on !== false) { quranPlay(); }
      quranArm();
    } catch (e) {}
    if (!window.OGCloud) return;
    try { window.OGCloud.init(); } catch (e) {}
    try { if (isShop()) pullSheetLedger(); } catch (e) {}
    window.OGCloud.ready.then(function () {
      cloudStart(); syncStaff(); ordersLiveStart(); customerOrdersLiveStart();
    }).catch(function () {});
  }

  /* ---------------- icons ---------------- */
  var ICONS = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
    wifi: '<path d="M4.5 11.5a11 11 0 0 1 15 0"/><path d="M7.8 15a6.4 6.4 0 0 1 8.4 0"/><circle cx="12" cy="18.3" r="1.1"/>',
    bolt: '<path d="M13 2.5 5 13.5h5.5L10.5 21.5 19 10.5h-5.6L13 2.5z"/>',
    cap: '<path d="M2.5 8.2 12 4l9.5 4.2L12 12.4 2.5 8.2z"/><path d="M6.5 10.4v4.6c0 1.9 2.6 3.1 5.5 3.1s5.5-1.2 5.5-3.1v-4.6"/>',
    receipt: '<path d="M6 2.8h12v18.4l-3-2-3 2-3-2-3 2V2.8z"/><path d="M9 8h6M9 11.6h6M9 15.2h3.5"/>',
    shield: '<path d="M12 3.2 19 6v6c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6l7-2.8z"/><path d="M9.2 11.8l2 2 3.6-3.8"/>',
    heart: '<path d="M12 20.3S4.8 16 4.8 10.9A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.2 2.9c0 5.1-7.2 9.4-7.2 9.4z"/>',
    gamepad: '<rect x="2.2" y="7" width="19.6" height="10" rx="4.4"/><path d="M7 10.2v3.6M5.2 12h3.6"/><circle cx="16.2" cy="11" r="1"/><circle cx="18.4" cy="13.4" r="1"/>',
    plane: '<path d="M10.4 20.8l2.2-6.1 8.4-4.4-1-2-9.2 3.2-4.2-5.2H4.3l2.1 6.2-3.9 2.1.9 2 4.9-1.1 1.2 5.3h.9z"/>',
    ticket: '<path d="M3.5 8.2a2.2 2.2 0 0 1 0 4.4v3.2a1.6 1.6 0 0 0 1.6 1.6h13.8a1.6 1.6 0 0 0 1.6-1.6v-3.2a2.2 2.2 0 0 1 0-4.4V5a1.6 1.6 0 0 0-1.6-1.6H5.1A1.6 1.6 0 0 0 3.5 5v3.2z"/><path d="M14.2 4.2v2M14.2 9.4v2M14.2 14.4v2"/>',
    transfer: '<path d="M4 8.2h13.5l-3.2-3.2"/><path d="M20 15.8H6.5l3.2 3.2"/>',
    doc: '<path d="M6.5 2.8h7.2l4.3 4.3v14.1H6.5V2.8z"/><path d="M13.5 2.9v4.3h4.2"/><path d="M9.4 12.5h6M9.4 16h6"/>',
    bag: '<path d="M4.8 8h14.4l-1.1 12.2H5.9L4.8 8z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    orders: '<path d="M7 3.2h10v17.6H7z"/><path d="M10 8h4M10 11.6h4M10 15.2h2.5"/>',
    check: '<path d="M20 6.5 9.5 17 4 11.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>',
    wa: '<path d="M20.4 11.6a8.4 8.4 0 0 1-12.3 7.4L3.6 20.4l1.4-4.4a8.4 8.4 0 1 1 15.4-4.4z"/><path d="M8.9 8.6c.4-.1.9.6 1.1 1 .2.5-.4.9-.5 1.2-.1.3 1 1.8 1.8 2.3.5.3.9.5 1.2.2.3-.3.6-.8.9-.8.3 0 1.4.7 1.5 1 .1.3-.2 1.2-.6 1.4-.5.3-1.5.3-2.6-.3-1.6-.8-2.9-2.3-3.4-3.5-.3-.9-.1-1.6.2-1.9.2-.3.4-.6.4-.6z"/>',
    install: '<path d="M12 3.5v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
    user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20.4c0-3.6 3.2-5.8 7.2-5.8s7.2 2.2 7.2 5.8"/>',
    bell: '<path d="M6.5 9.2a5.5 5.5 0 1 1 11 0c0 3.4 1.3 4.6 1.8 5.2H4.7c.5-.6 1.8-1.8 1.8-5.2Z"/><path d="M10 17.6a2 2 0 0 0 4 0"/>',
    refresh: '<path d="M20 11.5a8 8 0 1 0-2.6 5.9"/><path d="M20 4.6v6.2h-6.2"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.6 7.9l1.9 1.1M17.5 15l1.9 1.1M4.6 16.1l1.9-1.1M17.5 9l1.9-1.1"/>',
    wallet: '<path d="M3.5 7.5h13.8a3.2 3.2 0 0 1 3.2 3.2v6.3a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.5z"/><path d="M3.5 7.5V6.2a2 2 0 0 1 2-2h9.6"/><circle cx="16.6" cy="13.4" r="1.1"/>',
    play: '<path d="M8 5.2 19 12 8 18.8V5.2z"/>',
    pause: '<path d="M9 5.5v13M15 5.5v13"/>',
    next: '<path d="M6 5.5 14 12 6 18.5z"/><path d="M18 5.5v13"/>',
    book: '<path d="M4.5 5.2c3-1.2 5.6-1.2 7.5 0 1.9-1.2 4.5-1.2 7.5 0v13.4c-3-1.2-5.6-1.2-7.5 0-1.9-1.2-4.5-1.2-7.5 0V5.2z"/><path d="M12 5.4v13.2"/>',
    trash: '<path d="M4.8 7h14.4"/><path d="M9.4 7V5.2h5.2V7"/><path d="M6.6 7l.9 12.8h9l.9-12.8"/>'
  };
  var icSeq = 0;
  function ic(name, cls) {
    var d3 = (window.OG_ICONS3D || {})[name];
    if (d3) {
      /* v101: كل أيقونة بتاخد معرّفات تدرج خاصة بيها، عشان التكرار ميخليش الأيقونة تطلع رمادي */
      var n = '_' + (++icSeq);
      var body = String(d3).replace(/(id="|url\(#)([A-Za-z0-9_-]+)/g, function (m, pre, id) { return pre + id + n; });
      return '<svg class="og-i3d ' + (cls || '') + '" viewBox="0 0 48 48" aria-hidden="true">' + body + '</svg>';
    }
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- services data ---------------- */
  function F(key, label, type, extra) {
    return Object.assign({ key: key, label: label, type: type }, extra || {});
  }

  var CATS = [
    {
      id: 'recharge', title: 'شحن رصيد', icon: 'phone',
      desc: 'أورنج · فودافون · اتصالات · وي',
      services: [
        { id: 'orange', name: 'أورنج', kind: 'recharge', img: './icons/tel_orange.png?v=2' },
        { id: 'vodafone', name: 'فودافون', kind: 'recharge', img: './icons/tel_vodafone.png?v=2' },
        { id: 'etisalat', name: 'اتصالات', kind: 'recharge', img: './icons/tel_etisalat.png?v=4' },
        { id: 'we', name: 'وي', kind: 'recharge', img: './icons/tel_we.png?v=2' }
      ]
    },
    {
      id: 'bills', title: 'فواتير', icon: 'receipt',
      desc: 'أرضي · إنترنت · محمول',
      services: [
        { id: 'mobile-bundle', name: 'تجديد باقة', icon: 'sim', img: './icons/svc_mobile.svg?v=1', fields: [
          F('bundle', 'اسم الباقة أو فئتها', 'text', { placeholder: 'مثال: باقة ٢٠٠٠ دقيقة' }),
          F('target', 'رقم الموبايل', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'قيمة الباقة', 'amount', { optional: true })
        ]},
        { id: 'landline-bill', name: 'دفع فاتورة أرضي', icon: 'doc', fields: [
          F('target', 'رقم التليفون الأرضي', 'landline', { placeholder: '02xxxxxxxx' }),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'landline-renew', name: 'تليفون أرضي', icon: 'receipt', fields: [
          F('target', 'رقم التليفون الأرضي', 'landline', { placeholder: '02xxxxxxxx' }),
          F('amount', 'قيمة الاشتراك', 'amount', { optional: true })
        ]},
        { id: 'internet', name: 'فاتورة إنترنت', icon: 'wifi', img: './icons/svc_mobile.svg?v=1', fields: [
          F('entity', 'الشركة', 'select', { options: ['وي', 'أورنج', 'فودافون', 'اتصالات', 'شركة أخرى'] }),
          F('account', 'رقم الخط أو الحساب', 'text', {}),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'utilities', title: 'مرافق', icon: 'bolt',
      desc: 'كهرباء · مياه · غاز',
      services: [
        { id: 'elec', name: 'كهرباء', icon: 'bolt', img: './icons/svc_elec.svg?v=1', fields: [
          F('account', 'رقم العداد أو الاشتراك', 'text', { placeholder: 'رقم المشترك' }),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'water', name: 'مياه', icon: 'drop', img: './icons/svc_water.svg?v=1', fields: [
          F('account', 'رقم الاشتراك', 'text', {}),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'gas', name: 'غاز طبيعي', icon: 'flame', img: './icons/svc_gas.svg?v=1', fields: [
          F('account', 'رقم الاشتراك', 'text', {}),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'installments', title: 'أقساط وتمويل', icon: 'receipt',
      desc: 'قروض · تمويل أصغر · أقساط تأمين',
      services: [
        { id: 'loans', name: 'قروض وأقساط', icon: 'receipt', img: './icons/svc_bank.svg?v=1', fields: [
          F('entity', 'الجهة أو الشركة', 'text', { placeholder: 'مثال: فاليو / أمان / تمويلي' }),
          F('account', 'رقم العقد أو العميل', 'text', {}),
          F('amount', 'قيمة القسط', 'amount', { optional: true })
        ]},
        { id: 'microfinance', name: 'تمويل أصغر', icon: 'receipt', fields: [
          F('entity', 'الجهة', 'text', { placeholder: 'مثال: ريفي / سندة' }),
          F('account', 'رقم العميل أو العقد', 'text', {}),
          F('amount', 'قيمة القسط', 'amount', { optional: true })
        ]},
        { id: 'insurance', name: 'قسط تأمين', icon: 'shield', img: './icons/svc_bank.svg?v=1', fields: [
          F('entity', 'شركة التأمين', 'text', {}),
          F('account', 'رقم الوثيقة', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'education', title: 'مدارس وجامعات', icon: 'cap',
      desc: 'مصاريف جامعة · مدارس · رسوم امتحانات',
      services: [
        { id: 'university', name: 'مصاريف جامعة', icon: 'cap', img: './icons/svc_univ.svg?v=1', fields: [
          F('entity', 'الجامعة والكلية', 'text', { placeholder: 'مثال: جامعة الزقازيق، تجارة' }),
          F('account', 'كود الطالب أو رقم الجلوس', 'text', {}),
          F('amount', 'المبلغ المطلوب', 'amount', { optional: true })
        ]},
        { id: 'school', name: 'مصاريف مدارس', icon: 'cap', fields: [
          F('entity', 'المدرسة', 'text', {}),
          F('account', 'اسم الطالب أو كود ولي الأمر', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'exam-fees', name: 'رسوم امتحانات', icon: 'doc', fields: [
          F('entity', 'الجهة', 'text', {}),
          F('account', 'رقم الجلوس أو الكود', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'gov', title: 'خدمات حكومية وغرامات', icon: 'shield',
      desc: 'مخالفات · رخصة قيادة · تجنيد · نقابات',
      services: [
        { id: 'traffic', name: 'مخالفات مرورية', icon: 'doc', fields: [
          F('plate', 'رقم اللوحة', 'text', {}),
          F('account', 'رقم المخالفة', 'text', { optional: true }),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'license', name: 'رسوم رخصة قيادة', icon: 'doc', fields: [
          F('account', 'رقم الرخصة أو الطلب', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'military', name: 'رسوم التجنيد', icon: 'shield', fields: [
          F('account', 'الرقم القومي أو رقم الموقف', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'syndicate', name: 'اشتراك نقابة', icon: 'doc', fields: [
          F('entity', 'النقابة', 'text', { placeholder: 'مثال: نقابة المهندسين' }),
          F('account', 'رقم العضوية', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'tickets', title: 'تذاكر وتحويلات', icon: 'ticket',
      desc: 'طيران · قطارات · تحويل فلوس',
      services: [
        { id: 'flight', name: 'تذاكر طيران', icon: 'plane', img: './icons/egyptair.png?v=2', fields: [
          F('entity', 'شركة الطيران', 'text', { optional: true }),
          F('route', 'المسار', 'text', { placeholder: 'من، إلى' }),
          F('date', 'تاريخ السفر', 'date', { optional: true }),
          F('qty', 'عدد التذاكر', 'number', { placeholder: '1' }),
          F('amount', 'الميزانية أو المبلغ', 'amount', { optional: true })
        ]},
        { id: 'train', name: 'تذاكر قطارات', icon: 'plane', img: './icons/enr.png?v=2', fields: [
          F('route', 'المسار', 'text', { placeholder: 'من، إلى' }),
          F('date', 'تاريخ السفر', 'date', { optional: true }),
          F('qty', 'عدد التذاكر', 'number', { placeholder: '1' }),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'vodafone-cash', name: 'فودافون كاش', icon: 'transfer', img: './icons/tel_vodafone.png?v=2', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'orange-cash', name: 'أورنج كاش', icon: 'transfer', img: './icons/tel_orange.png?v=2', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'etisalat-money', name: 'اتصالات موني', icon: 'transfer', img: './icons/tel_etisalat.png?v=4', fields: [
          F('target', 'رقم المحفظة اللي هتحول عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'we-pay', name: 'وي كاش / وي باي', icon: 'transfer', img: './icons/tel_we.png?v=2', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'instapay', name: 'إنستاباي', icon: 'transfer', img: './icons/instapay.png?v=1', fields: [
          F('target', 'رقم الموبايل أو عنوان إنستاباي', 'text', { placeholder: 'name@instapay أو 01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]}
      ]
    },
    {
      id: 'fawrypay', title: 'فوري باي', icon: 'wallet',
      desc: 'دفع خدمات من خلال فوري باي',
      services: [
        { id: 'pay', name: 'فوري باي', icon: 'wallet', fields: [
          F('account', 'كود الخدمة أو رقم الحساب', 'text', { placeholder: 'الكود اللي على الإيصال' }),
          F('amount', 'المبلغ', 'amount', {})
        ]}
      ]
    },
    {
      id: 'products', title: 'منتجات', icon: 'bag',
      desc: 'سماعات، شواحن، بطاريات، اسكرينات',
      services: [
        { id: 'earbuds', name: 'سماعات', icon: 'headphones', kind: 'product' },
        { id: 'charger', name: 'شواحن', icon: 'plug', kind: 'product' },
        { id: 'battery', name: 'بطاريات', icon: 'battery', kind: 'product' },
        { id: 'screen', name: 'اسكرينات', icon: 'screen', kind: 'product' },
        { id: 'keyboard', name: 'كيبورد', icon: 'keyboard', kind: 'product' },
        { id: 'mouse', name: 'ماوس', icon: 'mouse', kind: 'product' }
      ]
    },
    {
      id: 'more', title: 'كروت وتبرعات', icon: 'doc',
      desc: 'ألعاب، كروت، تبرعات',
      services: [
        { id: 'psn', name: 'بلايستيشن', icon: 'gamepad', img: './icons/playstation.png?v=2', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', { placeholder: 'مثال: 10$ / Plus' }),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'xbox', name: 'إكس بوكس', icon: 'gamepad', img: './icons/xbox.png?v=2', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'steam', name: 'ستيم', icon: 'gamepad', img: './icons/steam.png?v=2', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'googleplay', name: 'جوجل بلاي / آيتيونز', icon: 'gamepad', fields: [
          F('item', 'المتجر والفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'games', name: 'ألعاب أونلاين', icon: 'gamepad', fields: [
          F('item', 'اسم اللعبة والباقة', 'text', { placeholder: 'مثال: ببجي ٦٠٠ شدة' }),
          F('account', 'الآيدي أو رقم الحساب', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'donate', name: 'تبرع', icon: 'heart', fields: [
          F('entity', 'الجهة', 'select', { options: ['مصر الخير', 'بنك الطعام المصري', 'جمعية الأورمان', 'تحيا مصر', 'رسالة', 'جهة أخرى'] }),
          F('amount', 'قيمة التبرع', 'amount')
        ]}
      ]
    }
  ];

  var PRODUCT_FIELDS = [
    F('item', 'الموديل أو الوصف', 'text', { placeholder: 'اكتب اسم الجهاز أو الموديل اللي عايزه' }),
    F('qty', 'الكمية', 'number', { placeholder: '1' }),
    F('note', 'ملاحظات', 'textarea', { optional: true, placeholder: 'لون، ضمان، أي تفاصيل تانية' })
  ];

  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  var SERVICE_GROUPS = [
    { title: 'شحن رصيد', keys: ['recharge|orange', 'recharge|vodafone', 'recharge|etisalat', 'recharge|we'] },
    { title: 'فواتير', keys: ['bills|mobile-bundle', 'bills|landline-bill', 'bills|landline-renew', 'bills|internet'] },
    { title: 'مرافق', keys: ['utilities|elec', 'utilities|water', 'utilities|gas'] },
    { title: 'مصاريف الجامعات', keys: ['education|university'] },
    { title: 'الأقساط الشهرية: البنوك والشركات والتأمينات', keys: ['installments|loans', 'installments|microfinance', 'installments|insurance'] },
    { title: 'فوري باي', keys: ['fawrypay|pay'] },
    { title: 'أخرى', keys: [] }
  ];
  function groupsHTML() {
    var seen = {}, out = '';
    SERVICE_GROUPS.forEach(function (g) {
      var items = [];
      g.keys.forEach(function (k) {
        var p2 = k.split('|'), c = catById(p2[0]);
        if (!c) return;
        var sv = null;
        c.services.forEach(function (x) { if (x.id === p2[1]) sv = x; });
        if (!sv || sv.soon) return;
        if (svcHidden().indexOf(k) >= 0) return;
        seen[k] = 1;
        items.push({ cat: c, svc: sv, key: k });
      });
      if (g.title === 'أخرى') {
        CATS.forEach(function (c) {
          c.services.forEach(function (sv) {
            var k = c.id + '|' + sv.id;
            if (sv.soon || seen[k] || svcHidden().indexOf(k) >= 0) return;
            items.push({ cat: c, svc: sv, key: k });
          });
        });
      }
      if (!items.length) return;
      out += '<div class="og-grp"><h2 class="og-grp-h">' + esc(g.title) + '</h2><div class="og-grp-grid">' +
        items.map(function (it) {
          var ed = svcEdits(), nm = (ed[it.key] && ed[it.key].name) || it.svc.name;
          var D3 = window.OG_ICONS3D || {};
          var d3n = D3[it.svc.icon] ? it.svc.icon : (D3[it.cat.icon] ? it.cat.icon : 'doc');
          var brandImg = it.svc.img && it.svc.img.indexOf('tel_') >= 0;
          var vis = brandImg ? '<img src="' + it.svc.img + '" alt="">'
            : ((window.OG_ICONS3D && window.OG_ICONS3D[d3n]) ? ic(d3n)
              : (it.svc.img ? '<img src="' + it.svc.img + '" alt="">' : ic(d3n)));
          var dsc = it.svc.desc || it.cat.desc || '';
          return '<a class="og-svc" href="#/svc/' + it.cat.id + '/' + it.svc.id + '"><span class="og-svc-ic">' + vis + '</span><b>' + esc(nm) + '</b>' + (dsc ? '<span class="og-svc-d">' + esc(dsc) + '</span>' : '') + '</a>';
        }).join('') + '</div></div>';
    });
    return out;
  }
  function svcById(cat, id) {
    if (!cat) return null;
    for (var i = 0; i < cat.services.length; i++) if (cat.services[i].id === id) return cat.services[i];
    return null;
  }
  function fieldsFor(svc) {
    if (!svc) return [];
    if (svc.kind === 'product') return PRODUCT_FIELDS;
    if (svc.kind === 'recharge') {
      return [
        F('chargeType', 'نوع الشحن', 'seg', { options: ['شحن على الهوا', 'شحن فكة'] }),
        F('amount', 'القيمة', 'amount', { presets: settings().rechargePresets }),
        F('target', 'الرقم اللي هيتم الشحن عليه', 'tel', { placeholder: '01xxxxxxxxx' })
      ];
    }
    return svc.fields || [];
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* v104: أي رقم تليفون بيتبعت للشيت كنص، وبيرجّعله الصفر اللي بيتشال لما الرقم يتخزن كرقم */
  function phoneText(v) {
    var s = digits(v);
    if (!s) return '';
    if (/^1[0-9]{9}$/.test(s)) s = '0' + s;          /* 1012345678 ← 01012345678 */
    else if (/^20[0-9]{10}$/.test(s)) s = '+' + s;    /* 201012345678 ← +201012345678 */
    return s;
  }
  function digits(s) { return String(s || '').replace(/[\u0660-\u0669]/g, function (d) { return String(AR_DIGITS.indexOf(d)); }).replace(/[^0-9]/g, ''); }
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function arDigits(v) {
    return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; })
      .replace(/,/g, '٬');
  }
  function latinDigits(v) {
    return String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); })
      .replace(/[٬،]/g, '').replace(/,/g, '');
  }
  function numVal(id) {
    var el = document.getElementById(id);
    if (!el) return 0;
    var raw = latinDigits(el.value).replace(/[^0-9.]/g, '');
    return Number(raw || 0);
  }
  function egp(n) {
    var v = Number(n || 0);
    if (v < 0) return '\u2066−' + arDigits(Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 2 })) + '\u2069 ج.م';
    return arDigits(v.toLocaleString('en-US', { maximumFractionDigits: 2 })) + ' ج.م';
  }
  function localizeDigits(root) {
    if (!root) return;
    var skip = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var p = t.parentNode;
      if (!p || skip[p.nodeName]) return;
      if (p.closest && p.closest('[data-latin]')) return;
      var v = t.nodeValue, c = v;
      c = c.replace(/([0-9]),(?=[0-9]{3}(?![0-9]))/g, '$1\u066C');
      c = c.replace(/([\u0660-\u0669]),(?=[\u0660-\u0669]{3}(?![\u0660-\u0669]))/g, '$1\u066C');
      c = c.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
      if (c !== v) t.nodeValue = c;
    });
    Array.prototype.forEach.call(root.querySelectorAll('input[inputmode="decimal"],input[inputmode="numeric"]'), function (el) {
      if (el.type === 'tel' || el.type === 'date') return;
      if (el.value) el.value = arDigits(el.value);
      if (el.placeholder) el.placeholder = arDigits(el.placeholder);
    });
  }
  function codeHTML(id) { return '<span dir="ltr" data-latin style="unicode-bidi:isolate">' + esc(id) + '</span>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* كل التواريخ بتوقيت القاهرة، مهما كان توقيت الجهاز */
  function cairoParts(d) {
    try {
      var f = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
      });
      var o = {};
      f.formatToParts(d).forEach(function (x) { if (x.type !== 'literal') o[x.type] = x.value; });
      return { d: Number(o.day), m: Number(o.month), y: Number(o.year), h: Number(o.hour) % 24, mi: Number(o.minute) };
    } catch (e) {
      return { d: d.getDate(), m: d.getMonth() + 1, y: d.getFullYear(), h: d.getHours(), mi: d.getMinutes() };
    }
  }
  function fmtDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var c = cairoParts(d);
    var ap = c.h < 12 ? 'ص' : 'م', h12 = c.h % 12 || 12;
    return arDigits(pad(c.d) + '/' + pad(c.m) + '/' + c.y + ' - ' + pad(h12) + ':' + pad(c.mi)) + ' ' + ap;
  }
  function fmtDateOnly(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var c = cairoParts(d);
    return arDigits(pad(c.d) + '/' + pad(c.m) + '/' + c.y);
  }
  function fmtDateHTML(ts) { return '<span dir="ltr">' + esc(fmtDate(ts)) + '</span>'; }
  function toast(msg, ms) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-on'); }, ms || 2600);
  }
  function isMobile(v) { return /^01[0125][0-9]{8}$/.test(digits(v)); }
  function isLandline(v) { return /^0[2-9][0-9]{6,8}$/.test(digits(v)); }
  function nowISO() { return new Date().toISOString(); }

  function commissionFor(amount) {
    var s = settings();
    var pct = Number(s.commissionPercent || 0);
    var fixed = Number(s.commissionFixed || 0);
    if (!amount || amount <= 0) return fixed > 0 ? fixed : 0;
    var c = 0;
    if (pct > 0) c += amount * pct / 100;
    if (fixed > 0) c += fixed;
    return Math.round(c * 100) / 100;
  }

  function orderText(o) {
    var s = settings();
    var lines = [];
    lines.push('طلب جديد من تطبيق ' + s.brand);
    lines.push('رقم الطلب: ' + o.id);
    lines.push('العميل: ' + o.customer.name + '، ' + o.customer.phone);
    lines.push('الخدمة: ' + o.catTitle + '، ' + o.serviceName);
    (o.fields || []).forEach(function (f) { lines.push(f.label + ': ' + f.value); });
    if (o.amount != null) {
      lines.push('المبلغ: ' + egp(o.amount));
      if (o.commission > 0) {
        lines.push('العمولة: ' + egp(o.commission));
        lines.push('الإجمالي: ' + egp(o.total));
      }
    }
    if (o.note) lines.push('ملاحظات: ' + o.note);
    lines.push('التاريخ: ' + fmtDate(o.ts));
    return lines.join('\n');
  }
  /* أي رقم واتساب بيتحول لدولي: 01227372220 ← 201227372220 */
  function waNumber(v) {
    var n = digits(v);
    if (!n) return '';
    while (n.charAt(0) === '0') n = n.slice(1);
    if (!n) return '';
    if (n.indexOf('20') === 0) return n;
    if (n.length === 10 && n.charAt(0) === '1') return '20' + n;
    return n;
  }
  function waValid(n) {
    if (!n) return false;
    if (/^20[1][0125][0-9]{8}$/.test(n)) return true;   // موبايل مصري
    return n.length >= 11 && n.length <= 15;            // دولي
  }
  function waLink(text) {
    var n = waNumber(settings().whatsapp);
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
  }
  /* الرقم المؤقت: مش بنفتح واتساب على رقم مش حقيقي */
  function waReady() {
    var n = waNumber(settings().whatsapp);
    return waValid(n) && n !== '201000000000';
  }

  /* ---------------- chrome ---------------- */
  function topbar(opts) {
    opts = opts || {};
    var s = settings();
    var actions = '';
    if (opts.back) {
      actions += '<button class="og-back" data-act="back">' + ic('back') + 'رجوع</button>';
    }
    var right = '';
    if (opts.right) right = opts.right;
    if (isShop() && opts.bell !== false) right = bellBtn() + right;
    return '<header class="og-top"><div class="og-wrap">' +
      (opts.back ? actions : '') +
      '<a class="og-brand" href="#/">' +
        '<img src="' + esc(CFG.logo || './icons/logo-omar.svg') + '" alt="">' +
        '<div><b>' + esc(s.brand) + '</b><span>' + esc(s.tagline) + '</span></div>' +
      '</a>' +
      '<div class="og-top-actions"><span id="og-quran-bar" class="og-qbar"></span>' + right + '</div>' +
      '</div></header>';
  }
  function ordersBtn() {
    return '<a class="og-iconbtn" href="#/orders" aria-label="طلباتي">' + ic('orders') + '</a>';
  }
  function bellBtn() {
    var n = unreadOrders();
    var href = isManager() ? '#/manager/orders' : '#/staff/orders';
    return '<a class="og-iconbtn og-bell" href="' + href + '" aria-label="طلبات العملاء">' + ic('bell') +
      (n ? '<i class="og-bell-n">' + arDigits(n) + '</i>' : '') + '</a>';
  }
  function footer() {
    return '<footer class="og-foot"><div>نسخة تجريبية · ' + esc(settings().brand) +
      '</div></footer>';
  }

  /* ---------------- home ---------------- */
  var MACHINES = [
    { n: 'فوري', src: './icons/machine_fawry.png' },
    { n: 'سوبر باي', src: './icons/machine_superpay.png' },
    { n: 'بساطة', src: './icons/machine_basata.png' },
    { n: 'طلقة', src: './icons/machine_tal2a.png' }
  ];
  function splash() {
    if (document.querySelector('.og-splash')) return;
    var el = document.createElement('div');
    el.className = 'og-splash';
    el.innerHTML = '<div class="og-splash-mark"><b>عمر جروب</b><span>خدمات الدفع والشحن</span></div>' +
      '<div class="og-splash-row">' + MACHINES.map(function (m) {
        return '<span class="og-sp-tile"><img src="' + m.src + '" alt="' + m.n + '"></span>';
      }).join('') + '</div>' +
      '<div class="og-splash-line"></div>';
    document.body.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400);
    }, 1000);
  }
  var WHEEL = { rot: 0, drag: null, timer: null, idx: 0 };
  function wheelPos(root) {
    var items = root.querySelectorAll('.og-wheel-item');
    var n = items.length;
    if (!n) return;
    var w = root.clientWidth || 360;
    var R = Math.max(112, Math.min(340, w * 0.34));
    var step = 360 / n;
    for (var i = 0; i < n; i++) {
      var a = (i * step + WHEEL.rot) * Math.PI / 180;
      var x = Math.sin(a) * R;
      var c = Math.cos(a);
      var el = items[i];
      var sc = 0.84 + 0.06 * Math.max(0, c);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + sc.toFixed(3) + ')';
      el.style.opacity = c > -0.2 ? (0.72 + 0.28 * Math.max(0, c)) : 0;
      el.style.zIndex = String(100 + Math.round(c * 50));
    }
    var front = ((Math.round(-WHEEL.rot / step) % n) + n) % n;
    WHEEL.idx = front;
    for (var fi = 0; fi < n; fi++) {
      if (fi === front) items[fi].classList.add('is-front');
      else items[fi].classList.remove('is-front');
    }
    var dots = root.parentElement ? root.parentElement.querySelectorAll('.og-wheel-dots i') : [];
    for (var d = 0; d < dots.length; d++) dots[d].className = d === front ? 'on' : '';
  }
  function wheelMove(root, dir) {
    var n = root.querySelectorAll('.og-wheel-item').length || 6;
    WHEEL.rot -= dir * (360 / n);
    wheelPos(root);
  }
  function initWheel() {
    var root = document.querySelector('.og-wheel');
    if (!root) return;
    var n = root.querySelectorAll('.og-wheel-item').length;
    if (!n) return;
    WHEEL.rot = 0; WHEEL.drag = null;
    wheelPos(root);
    clearInterval(WHEEL.timer);
    WHEEL.timer = setInterval(function () {
      if (!document.body.contains(root)) { clearInterval(WHEEL.timer); return; }
      if (WHEEL.drag) return;
      wheelMove(root, 1);
    }, 2800);
    root.addEventListener('pointerdown', function (e) {
      WHEEL.drag = { x: e.clientX, rot: WHEEL.rot, moved: 0 };
      root.classList.add('is-dragging');
    });
    root.addEventListener('pointermove', function (e) {
      if (!WHEEL.drag) return;
      var dx = e.clientX - WHEEL.drag.x;
      WHEEL.drag.moved = Math.abs(dx);
      WHEEL.rot = WHEEL.drag.rot + dx * 0.35;
      wheelPos(root);
    });
    function end() {
      if (!WHEEL.drag) return;
      var moved = WHEEL.drag.moved;
      WHEEL.drag = null;
      root.classList.remove('is-dragging');
      var step = 360 / n;
      WHEEL.rot = Math.round(WHEEL.rot / step) * step;
      wheelPos(root);
      root.setAttribute('data-moved', moved > 8 ? '1' : '0');
    }
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('pointerleave', end);
    root.addEventListener('click', function (e) {
      if (root.getAttribute('data-moved') === '1') {
        e.preventDefault();
        root.setAttribute('data-moved', '0');
      }
    }, true);
    window.addEventListener('resize', function () { wheelPos(root); });
  }
  function wheelIcons(c) {
    var svcs = c.services.filter(function (x) { return !x.soon; }).slice(0, 4);
    return svcs.map(function (sv) {
      return sv.img
        ? '<img src="' + sv.img + '" alt="">'
        : '<span class="og-wi-svg">' + ic(sv.icon || c.icon) + '</span>';
    }).join('');
  }
  function wheelHTML() {
    var cats = CATS.slice(0, 6);
    return '<div class="og-wheel">' + cats.map(function (c) {
      return '<a class="og-wheel-item" href="#/cat/' + c.id + '">' +
        '<span class="og-wi-ic og-wi-ic--multi">' + wheelIcons(c) + '</span><b>' + c.title + '</b><span>' + (c.desc || '') + '</span></a>';
    }).join('') + '</div>' +
      '<div class="og-wheel-dots">' + cats.map(function () { return '<i></i>'; }).join('') + '</div>';
  }

  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var AR_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  function fmtDur(sec) {
    var t = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(t / 60), ss = t % 60;
    return arDigits(m + ':' + (ss < 10 ? '0' + ss : ss));
  }
  function fmtClock(hhmm) {
    var p2 = String(hhmm).split(':'), h = Number(p2[0] || 0), m = Number(p2[1] || 0);
    var ap = h < 12 ? 'ص' : 'م', h12 = h % 12; if (h12 === 0) h12 = 12;
    return arDigits(h12 + ':' + (m < 10 ? '0' + m : m)) + ' ' + ap;
  }
  function fixturesCard() {
    var fx = window.OG_FIXTURES;
    if (!fx || !fx.matches || !fx.matches.length) return '';
    var now = Date.now() - 3 * 3600 * 1000;
    var up = fx.matches.filter(function (m) {
      var t = new Date(m.date + 'T' + (m.time || '00:00') + ':00').getTime();
      return t >= now;
    }).slice(0, 5);
    if (!up.length) return '';
    var html = '<div class="og-fx"><div class="og-fx-head"><b>مباريات الزمالك</b><span>بيتحدث</span></div>';
    up.forEach(function (m) {
      var d = new Date(m.date + 'T00:00:00');
      html += '<div class="og-fx-row">' +
        '<div class="og-fx-date"><b>' + arDigits(d.getDate()) + ' ' + AR_MONTHS[d.getMonth()] + '</b><span>' + AR_DAYS[d.getDay()] + '</span></div>' +
        '<div class="og-fx-mid"><b>' + esc(m.home) + ' × ' + esc(m.away) + '</b><span>' + esc(m.comp) + (m.venue ? ' · ' + esc(m.venue) : '') + '</span></div>' +
        '<div class="og-fx-time">' + (m.time ? fmtClock(m.time) : '—') + '</div></div>';
    });
    html += '<div class="og-fx-foot">آخر تحديث ' + arDigits('15/12/2026') + ' · ' + esc(fx.note || '') + '</div></div>';
    return html;
  }


  function dateCard() {
    var now = new Date();
    var months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    var dnames = ['أحد','اثن','ثلا','أربع','خمي','جمع','سبت'];
    var h = now.getHours(), mi = now.getMinutes();
    var h12 = h % 12; if (!h12) h12 = 12;
    var suf = h < 12 ? 'ص' : 'م';
    var hijri = '';
    try { hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) {}
    var strip = '';
    for (var i = -3; i <= 3; i++) {
      var d = new Date(now.getTime() + i * 86400000);
      strip += '<div class="og-dc-day' + (i === 0 ? ' is-today' : '') + '"><span>' + dnames[d.getDay()] + '</span><b>' + arDigits(d.getDate()) + '</b></div>';
    }
    return '<section class="og-dcard" aria-label="التاريخ والوقت">' +
      '<svg class="og-dc-wave" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92 C 70 62 150 118 300 74" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/></svg>' +
      '<div class="og-dc-top">' +
        '<div class="og-dc-seg"><b>أسبوعي</b><span>شهري</span></div>' +
        '<button class="og-dc-set" type="button" aria-label="إعدادات">' + ic('gear') + '</button>' +
      '</div>' +
      '<div class="og-dc-main">' +
        '<div class="og-dc-month">' + months[now.getMonth()] + '</div>' +
        '<div class="og-dc-day">' + arDigits(now.getDate()) + '</div>' +
      '</div>' +
      '<div class="og-dc-sub">' + arDigits(now.getFullYear()) + ' · ' + (hijri ? hijri + ' هـ' : '') + '</div>' +
      '<div class="og-dc-clock"><b dir="ltr">' + arDigits(h12) + ':' + arDigits(mi < 10 ? '0' + mi : mi) + '</b><span>' + suf + '</span></div>' +
      '<div class="og-dc-week">' + strip + '</div>' +
      '<div class="og-dc-foot">' +
        '<span class="og-dc-note">' + ic('note') + ' أضف ملاحظة…</span>' +
        '<a class="og-dc-new" href="#/new">+ عملية جديدة</a>' +
      '</div>' +
    '</section>';
  }
  function renderHome(query) {
    var s = settings();
    var ses = session();
    var q = (query || '').trim();
    var homeRight = (ses && (!ses.role || ses.role === 'customer'))
      ? ('<a class="og-iconbtn" href="#/customer/account" aria-label="حسابي">' + ic('wallet') + '</a>' + ordersBtn())
      : ordersBtn();
    var html = topbar({ right: homeRight });
    html += '<main class="og-main"><div class="og-wrap">';

    html += '<section class="og-hero">' +
      '<span class="og-eyebrow">' + (ses ? 'أهلاً بيك تاني' : 'خدمات الدفع والشحن') + '</span>' +
      '<h1>' + (ses ? 'أهلاً ' + esc(ses.name) : 'كل خدماتك في مكان واحد') + '</h1>' +
      '<p>اختار الخدمة، اكتب البيانات، وأبعت الطلب على واتساب المحل. مفيش دفع جوه التطبيق، الحساب مع المحل.</p>' +
      '<div class="og-hero-meta">' +
        '<span class="og-chip-meta">شحن كل الشبكات</span>' +
        '<span class="og-chip-meta">فواتير</span>' +
        '<span class="og-chip-meta">مرافق</span>' +
        '<span class="og-chip-meta">تحويل أموال</span>' +
        '<span class="og-chip-meta">منتجات</span>' +
      '</div>' +
      '<div class="og-hero-art" aria-hidden="true"><span>' + ic('phone') + '</span><span>' + ic('receipt') + '</span><span>' + ic('bolt') + '</span></div>' +
      '</section>';

    html += '<div class="og-duo">' + wheelHTML() + dateCard() + '</div>';

    html += '<div class="og-search">' + ic('search') +
      '<input id="q" type="search" placeholder="دوّر على خدمة… مثال: شحن، كهرباء، إيربودز" value="' + esc(q) + '" autocomplete="off">' +
      '</div>';

    if (q) {
      var hits = [];
      CATS.forEach(function (c) {
        c.services.forEach(function (sv) {
          var hay = (c.title + ' ' + sv.name + ' ' + (c.desc || '')).toLowerCase();
          if (hay.indexOf(q.toLowerCase()) !== -1) hits.push({ cat: c, svc: sv });
        });
      });
      html += '<div class="og-section-title"><h2>نتائج البحث</h2><span class="og-small og-muted">' + hits.length + ' خدمة</span></div>';
      if (!hits.length) {
        html += '<div class="og-empty">' + ic('search') + 'مفيش خدمة بالاسم ده. جرّب كلمة تانية أو اختار من الأقسام تحت.</div>';
      } else {
        html += '<div class="og-list">' + hits.map(function (h) {
          return '<a class="og-item" href="#/svc/' + h.cat.id + '/' + h.svc.id + '">' +
            '<span class="og-item-ic">' + ic(h.svc.icon || h.cat.icon) + '</span>' +
            '<span class="og-item-txt"><b>' + esc(h.svc.name) + '</b><span>' + esc(h.cat.title) + '</span></span>' +
            ic('chevron', 'og-chev') + '</a>';
        }).join('') + '</div>';
      }
    } else {
      html += '<div class="og-more-links">' +
        '<a href="#/cat/products">منتجات المحل</a>' +
        '<a href="#/cat/more">كروت وتبرعات</a>' +
        '</div>';
    }

    html += '<section class="og-glass"><span class="og-glass-glint"></span>' + groupsHTML() + '</section>';

    if (!isStandalone()) {
      html += '<button class="og-install" data-act="install" type="button">' + ic('install') +
        '<div><b>ثبّت التطبيق على الجهاز</b><span>' + (deferredPrompt ? 'دوس هنا وهيتثبت على طول، ويفتح في نافذة لوحده.' : 'دوس هنا وهنقولك الخطوة الأخيرة في المتصفح.') + '</span></div></button>';
    }
    html += footer() + '</div></main>';
    return html;
  }

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    try { render(); } catch (err) {}
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    try { toast('اتثبت على الجهاز'); render(); } catch (err) {}
  });

  function doInstall() {
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      if (p.userChoice && p.userChoice.then) p.userChoice.then(function () { try { render(); } catch (e) {} });
      return;
    }
    var ua = navigator.userAgent || '';
    var isEdge = /Edg\//.test(ua);
    var isIOS = /iPad|iPhone|iPod/.test(ua);
    var msg = isIOS
      ? 'من سفاري: زرار المشاركة تحت، بعدين «إضافة إلى الشاشة الرئيسية».'
      : (isEdge
        ? 'من إيدج: زرار «…» فوق على اليمين، بعدين «Apps» وبعدها «Install this site as an app».'
        : 'من كروم: أيقونة التثبيت اللي جنب العنوان فوق (شكل شاشة صغيرة)، أو من القائمة «⋮» اختار «تثبيت التطبيق».');
    toast(msg, 6500);
  }

  function isStandalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  /* ---------------- category ---------------- */
  function renderCat(catId) {
    var c = catById(catId);
    if (!c) return renderMissing();
    var html = topbar({ back: true, right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(c.icon) + '</span>' +
      '<div><h1 class="og-h1">' + esc(c.title) + '</h1><p class="og-sub">' + esc(c.desc) + '</p></div></div>';
    html += '<div class="og-list">' + c.services.map(function (sv) {
      if (sv.soon) {
        return '<div class="og-item" style="opacity:.55;cursor:default">' +
          '<span class="og-item-ic">' + ic(sv.icon || c.icon) + '</span>' +
          '<span class="og-item-txt"><b>' + esc(sv.name) + '</b></span>' +
          '<span class="og-pill og-pill--new">قريبًا</span></div>';
      }
      return '<a class="og-item" href="#/svc/' + c.id + '/' + sv.id + '">' +
        (sv.img ? '<span class="og-item-ic og-item-ic--logo"><img src="' + sv.img + '" alt="' + esc(sv.name) + '"></span>'
                : '<span class="og-item-ic">' + ic(sv.icon || c.icon) + '</span>') +
        '<span class="og-item-txt"><b>' + esc(sv.name) + '</b></span>' +
        ic('chevron', 'og-chev') + '</a>';
    }).join('') + '</div>';
    if (c.id === 'store') {
      html += '<div class="og-banner" style="margin-top:14px">' + ic('info') +
        '<div>' + esc(settings().storeNote) + '</div></div>';
    }
    html += '</div></main>';
    return html;
  }

  /* ---------------- service form ---------------- */
  function renderService(catId, svcId) {
    var c = catById(catId), sv = svcById(c, svcId);
    if (!c || !sv) return renderMissing();
    var flds = fieldsFor(sv);
    var d = draftGet(catId, svcId);
    var html = topbar({ back: true, right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(sv.icon || c.icon) + '</span>' +
      '<div><h1 class="og-h1">' + esc(sv.name) + '</h1><p class="og-sub">' + esc(c.title) + '</p></div></div>';
    html += '<form class="og-form" id="svc-form" novalidate>' + flds.map(function (f) {
      return fieldHTML(f, d.values[f.key]);
    }).join('');
    html += '</form>';
    html += '<div class="og-note">' + ic('info') + '<span>الأسعار والعمولات بتتحدد من المحل، ومفيش أي دفع داخل التطبيق.</span></div>';
    html += '<div class="og-cta-bar"><button class="og-btn og-btn--primary" data-act="to-review" data-cat="' + c.id + '" data-svc="' + sv.id + '">' +
      'مراجعة الطلب' + ic('chevron', 'og-flip') + '</button></div>';
    html += '</div></main>';
    return html;
  }

  function fieldHTML(f, value) {
    var v = value == null ? '' : value;
    var id = 'f_' + f.key;
    var req = f.optional ? '' : ' <span style="color:#C0392B">*</span>';
    var out = '<div class="og-field" data-field="' + f.key + '"><label for="' + id + '">' + esc(f.label) + req + '</label>';
    if (f.type === 'seg') {
      out += '<div class="og-seg" data-seg="' + f.key + '">' + f.options.map(function (o) {
        return '<button type="button" data-val="' + esc(o) + '" class="' + (v === o ? 'is-on' : '') + '">' + esc(o) + '</button>';
      }).join('') + '</div><input type="hidden" id="' + id + '" value="' + esc(v) + '">';
    } else if (f.type === 'amount') {
      var presets = f.presets || settings().rechargePresets || [];
      out += '<div class="og-amount-wrap"><input class="og-input" id="' + id + '" type="text" inputmode="decimal" min="0" step="0.5" ' +
        'placeholder="' + esc(f.placeholder || 'اكتب المبلغ') + '" value="' + esc(v) + '"><span class="og-input" style="flex:none;width:auto;background:#F1F5F0;border-color:#E1E7E0">ج.م</span></div>';
      out += '<div class="og-chips" data-chips="' + f.key + '">' + presets.map(function (p) {
        return '<button type="button" class="og-chip' + (String(v) === String(p) ? ' is-on' : '') + '" data-val="' + p + '">' + p + '</button>';
      }).join('') + '</div>';
      if (f.optional) {
        out += '<label class="og-check"><input type="checkbox" data-unknown="' + f.key + '"' + (v === '?' ? ' checked' : '') + '> المبلغ مش معايا، المحل يحسبها</label>';
      }
    } else if (f.type === 'select') {
      out += '<select class="og-select" id="' + id + '"><option value="">اختار…</option>' + f.options.map(function (o) {
        return '<option value="' + esc(o) + '"' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      out += '<textarea class="og-textarea" id="' + id + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>';
    } else if (f.type === 'date') {
      out += '<input class="og-input" id="' + id + '" type="date" value="' + esc(v) + '">';
    } else if (f.type === 'number') {
      out += '<input class="og-input" id="' + id + '" type="text" inputmode="numeric" placeholder="' + esc(f.placeholder || '') + '" value="' + esc(arDigits(v)) + '">';
    } else {
      var it = f.type === 'tel' || f.type === 'landline' ? 'tel' : 'text';
      out += '<input class="og-input" id="' + id + '" type="' + it + '" inputmode="' + (it === 'tel' ? 'numeric' : 'text') + '" ' +
        'placeholder="' + esc(f.placeholder || '') + '" value="' + esc(v) + '">';
    }
    out += '<div class="og-err" data-err="' + f.key + '" hidden></div></div>';
    return out;
  }

  function draftGet(catId, svcId) {
    var d = read(K.draft, null);
    if (!d || d.catId !== catId || d.svcId !== svcId) d = { catId: catId, svcId: svcId, values: {} };
    return d;
  }
  function draftSave(d) { write(K.draft, d); }
  function renderMissing() {
    return topbar({ back: true }) + '<main class="og-main"><div class="og-wrap og-wrap--narrow">' +
      '<div class="og-empty">الصفحة مش موجودة. <a href="#/">ارجع للرئيسية</a></div></div></main>';
  }

  /* ---------------- collect + validate ---------------- */
  function collectForm(catId, svcId) {
    var c = catById(catId), sv = svcById(c, svcId);
    var flds = fieldsFor(sv);
    var values = {}, errors = {};
    flds.forEach(function (f) {
      var el = document.getElementById('f_' + f.key);
      var rawv = el ? String(el.value || '').trim() : '';
      var val = (f.type === 'amount' || f.type === 'number') ? latinDigits(rawv) : rawv;
      if (f.type === 'amount') {
        var unknown = document.querySelector('[data-unknown="' + f.key + '"]');
        if (unknown && unknown.checked) { values[f.key] = '?'; return; }
        var num = Number(val);
        if (!val) {
          if (!f.optional) errors[f.key] = 'اكتب المبلغ';
        } else if (isNaN(num) || num <= 0) {
          errors[f.key] = 'المبلغ لازم يكون رقم أكبر من صفر';
        } else {
          values[f.key] = num;
        }
        return;
      }
      if (!val) {
        if (!f.optional) errors[f.key] = 'الحقل ده مطلوب';
        return;
      }
      if (f.type === 'tel' && !isMobile(val)) { errors[f.key] = 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015'; return; }
      if (f.type === 'landline' && !isLandline(val)) { errors[f.key] = 'رقم الأرضي مش مظبوط (مثال: 0223456789)'; return; }
      if (f.type === 'number' && Number(val) < 1) { errors[f.key] = 'لازم رقم أكبر من صفر'; return; }
      values[f.key] = val;
    });
    return { values: values, errors: errors, fields: flds, cat: c, svc: sv };
  }

  function buildPreview(catId, svcId, values) {
    var c = catById(catId), sv = svcById(c, svcId);
    var flds = fieldsFor(sv);
    var rows = [], note = '';
    var amount = null;
    flds.forEach(function (f) {
      var v = values[f.key];
      if (v == null || v === '') return;
      if (f.key === 'amount') {
        if (v === '?') { rows.push({ label: f.label, value: 'مش معايا، المحل يحسبها' }); }
        else { amount = Number(v); }
        return;
      }
      if (f.key === 'note') { note = String(v); return; }
      rows.push({ label: f.label, value: String(v) });
    });
    if (amount != null) rows.push({ label: 'المبلغ', value: egp(amount), strong: true });
    var commission = commissionFor(amount);
    var total = amount == null ? null : Math.round((amount + commission) * 100) / 100;
    return {
      catId: c.id, catTitle: c.title, serviceId: sv.id, serviceName: sv.name,
      rows: rows, note: note, amount: amount, commission: commission, total: total,
      icon: sv.icon || c.icon
    };
  }

  /* ---------------- review ---------------- */
  function renderReview() {
    var d = read(K.draft, null);
    if (!d || !d.catId) {
      return topbar({ back: true }) + '<main class="og-main"><div class="og-wrap og-wrap--narrow">' +
        '<div class="og-empty">مفيش طلب في النص. <a href="#/">اختار خدمة</a></div></div></main>';
    }
    var p = buildPreview(d.catId, d.svcId, d.values);
    var s = settings();
    var ses = session() || { name: '', phone: '' };
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">مراجعة الطلب</h1><p class="og-sub">اتأكد من البيانات قبل الإرسال.</p>';
    html += '<div class="og-card og-pad" style="margin-top:16px">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(p.icon) + '</span>' +
      '<div><b style="font-size:15px">' + esc(p.serviceName) + '</b><div class="og-small og-muted">' + esc(p.catTitle) + '</div></div></div>';
    html += '<dl class="og-rows">';
    html += '<div class="og-rowline"><dt>العميل</dt><dd>' + esc(ses.name || '-') + '</dd></div>';
    html += '<div class="og-rowline"><dt>رقم الموبايل</dt><dd dir="ltr" data-latin>' + esc(ses.phone || '-') + '</dd></div>';
    p.rows.forEach(function (r) {
      html += '<div class="og-rowline"><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>';
    });
    html += '</dl>';
    if (p.total != null) {
      if (p.commission > 0) {
        html += '<div class="og-rowline"><dt>العمولة</dt><dd>' + egp(p.commission) + '</dd></div>';
      }
      html += '<div class="og-total"><span>الإجمالي المطلوب</span><b>' + egp(p.total) + '</b></div>';
    } else {
      html += '<div class="og-note">' + ic('info') + '<span>المبلغ هيتحدد من المحل ويتبعتلك على واتساب قبل التنفيذ.</span></div>';
    }
    html += '</div>';
    html += '<div class="og-note">' + ic('bell') + '<span>الطلب بيروح للمحل جوه الأبليكيشن على طول، وكل الموظفين والمدير بيشوفوه في نفس اللحظة. تقدر تتابع حالته من «طلباتي».</span></div>';
    if (settings().waOrders !== false && waReady()) {
      html += '<div class="og-note">' + ic('wa') + '<span>الواتساب شغال كاحتياطي: الرسالة هتفتح كمان في واتساب ' + esc(s.brand) + ' عشان تبعتها.</span></div>';
    }
    html += '<div class="og-cta-bar"><button class="og-btn og-btn--primary" data-act="confirm">' + ic('check') + 'تأكيد الطلب</button>' +
      '<button class="og-btn og-btn--ghost" data-act="edit" style="margin-top:8px">تعديل البيانات</button></div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- done ---------------- */
  function renderDone(orderId) {
    var list = orders();
    var o = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === orderId) o = list[i];
    if (!o) return renderMissing();
    var useWa = settings().waOrders !== false && waReady();
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-card og-done">' +
      '<div class="og-done-ic">' + ic('check') + '</div>' +
      '<h1 class="og-h1">الطلب وصل للمحل</h1>' +
      '<p class="og-sub">الطلب ظهر عند الموظفين والمدير على طول. تقدر تتابع حالته من «طلباتي».</p>' +
      '<div class="og-code">' + codeHTML(o.id) + '</div>' +
      (useWa
        ? '<div style="margin-top:18px"><a class="og-btn og-btn--wa" href="' + esc(waLink(orderText(o))) + '" target="_blank" rel="noopener">' + ic('wa') + 'إرسال نسخة على واتساب</a></div>'
        : '') +
      '<div style="margin-top:8px"><a class="og-btn og-btn--primary" href="#/orders">تابع طلبك في «طلباتي»</a></div>' +
      '<div style="margin-top:8px"><a class="og-btn og-btn--ghost" href="#/">العودة للرئيسية</a></div>' +
      '</div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- customer orders ---------------- */
  function renderOrders() {
    var list = myOrders();
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">طلباتي</h1><p class="og-sub">حالة طلباتك بتتحدّث لحظة بلحظة من المحل.</p>';
    if (!list.length) {
      html += '<div class="og-empty" style="margin-top:24px">' + ic('orders') + 'مفيش طلبات لسه.<br><a href="#/" style="color:#021E18;font-weight:700">اختار خدمة وابدأ</a></div>';
    } else {
      html += '<div class="og-list" style="margin-top:16px">' + list.map(function (o) {
        var st = statusInfo(o.status);
        return '<a class="og-order og-order-link" href="#/orders/' + esc(o.docId || o.id) + '"><div class="og-order-top"><b>' + esc(o.serviceName) + '</b>' +
          '<span class="og-pill og-pill--' + st.cls + '">' + st.label + '</span></div>' +
          '<div class="og-small">' + esc(o.catTitle) + ' · ' + codeHTML(o.id) + '</div>' +
          '<div class="og-spread" style="margin-top:8px"><span class="og-small og-muted">' + fmtDateHTML(o.ts) + '</span>' +
          '<b style="font-size:14px">' + (o.total != null ? egp(o.total) : 'حسب المحل') + '</b></div>' +
          (o.status === 'inprogress' ? '<div class="og-small og-live">' + ic('bolt') + 'المحل بيشتغل على طلبك دلوقتي</div>' : '') +
          '</a>';
      }).join('') + '</div>';
    }
    html += footer() + '</div></main>';
    return html;
  }

  function renderCustomerOrder(docId) {
    var o = null, list = myOrders();
    for (var i = 0; i < list.length; i++) if ((list[i].docId || list[i].id) === docId || list[i].id === docId) o = list[i];
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    if (!o) {
      html += '<div class="og-empty">الطلب مش موجود. <a href="#/orders">ارجع لطلباتي</a></div></div></main>';
      return html;
    }
    var st = statusInfo(o.status);
    html += '<h1 class="og-h1">' + esc(o.serviceName) + '</h1>';
    html += '<p class="og-sub">' + esc(o.catTitle) + ' · ' + codeHTML(o.id) + '</p>';
    html += '<div class="og-card og-pad" style="margin-top:14px"><div class="og-spread"><span class="og-small og-muted">حالة الطلب</span>' +
      '<span class="og-pill og-pill--' + st.cls + '">' + st.label + '</span></div>' +
      (o.status === 'inprogress' ? '<div class="og-small og-live" style="margin-top:10px">' + ic('bolt') + 'الموظف ' + esc(o.takenByName || '') + ' بيشتغل على طلبك دلوقتي.</div>' : '') +
      (o.status === 'done' ? '<div class="og-small og-live" style="margin-top:10px">' + ic('check') + 'الطلب اتسلّم' + (o.doneByName ? ' — ' + esc(o.doneByName) : '') + '.</div>' : '') +
      '<dl class="og-rows" style="margin-top:12px">' +
      (o.fields || []).map(function (f) {
        return '<div class="og-rowline"><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join('') +
      '<div class="og-rowline"><dt>التاريخ</dt><dd>' + fmtDateHTML(o.ts) + '</dd></div>' +
      '</dl>' +
      (o.total != null && o.total > 0 ? '<div class="og-total"><span>الإجمالي</span><b>' + egp(o.total) + '</b></div>' : '') +
      '</div>';
    html += '<a class="og-btn og-btn--ghost" href="#/orders" style="margin-top:12px">رجوع لطلباتي</a>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- v136: لوحة طلبات الموظف والمدير ---------------- */
  var boardFilter = 'active';
  function statusInfo(st) {
    if (st === 'done') return { cls: 'done', label: 'تم التسليم' };
    if (st === 'inprogress') return { cls: 'prog', label: 'قيد التنفيذ' };
    if (st === 'cancel') return { cls: 'cancel', label: 'ملغي' };
    return { cls: 'new', label: 'جديد' };
  }
  function boardList() {
    var all = orders();
    if (boardFilter === 'active') return all.filter(function (o) { return o.status === 'new' || o.status === 'inprogress'; });
    if (boardFilter === 'all') return all;
    return all.filter(function (o) { return o.status === boardFilter; });
  }
  function renderOrdersBoard() {
    var isMgr = isManager();
    var base = isMgr ? '#/manager' : '#/staff';
    var all = orders();
    var counts = {
      new: all.filter(function (o) { return o.status === 'new'; }).length,
      inprogress: all.filter(function (o) { return o.status === 'inprogress'; }).length,
      done: all.filter(function (o) { return o.status === 'done'; }).length,
      cancel: all.filter(function (o) { return o.status === 'cancel'; }).length
    };
    var html = topbar({ right: '<a class="og-iconbtn" href="' + base + '" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">طلبات العملاء</h1><p class="og-sub">الطلبات بتوصل لحظياً على كل الأجهزة. أول واحد يفتح الطلب بيبقى باسمه.</p>';
    if (CLOUD_ORD_ERR) {
      html += '<div class="og-warn">' + ic('info') + '<span>الجهاز ده مش متصل بالسحابة دلوقتي، فالطلبات مش بتتحدّث لحظياً. اقفل التطبيق وافتحه تاني، ولو المشكلة فضلت كلّم المدير.</span></div>';
    }
    html += '<div class="og-stats" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="og-stat"><span>جديد</span><b>' + arDigits(counts.new) + '</b></div>' +
      '<div class="og-stat"><span>قيد التنفيذ</span><b>' + arDigits(counts.inprogress) + '</b></div>' +
      '<div class="og-stat"><span>تم التسليم</span><b>' + arDigits(counts.done) + '</b></div>' +
      '<div class="og-stat"><span>ملغي</span><b>' + arDigits(counts.cancel) + '</b></div>' +
      '</div>';
    html += '<div class="og-filters" style="margin-top:14px">' + [['active', 'المفتوحة'], ['new', 'جديد'], ['inprogress', 'قيد التنفيذ'], ['done', 'تم'], ['cancel', 'ملغي'], ['all', 'الكل']].map(function (f) {
      return '<button class="og-chip' + (boardFilter === f[0] ? ' is-on' : '') + '" data-act="oboard-filter" data-val="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>';
    var list = boardList();
    if (!list.length) {
      html += '<div class="og-empty">' + ic('orders') + 'مفيش طلبات في الفلتر ده.</div>';
    } else {
      html += list.map(function (o) {
        var st = statusInfo(o.status);
        return '<a class="og-ocard og-ocard--' + st.cls + '" href="' + base + '/ord/' + esc(o.docId) + '">' +
          '<div class="og-ocard-top"><b>' + esc(o.serviceName) + '</b><span class="og-pill og-pill--' + st.cls + '">' + st.label + '</span></div>' +
          '<div class="og-ocard-meta">' + codeHTML(o.id) + ' · ' + fmtDateHTML(o.ts) + '</div>' +
          '<div class="og-ocard-line"><span>' + esc(o.customer.name || 'عميل') + '</span><b>' + (o.total ? egp(o.total) : 'حسب المحل') + '</b></div>' +
          (o.status === 'inprogress' && o.takenByName ? '<div class="og-ocard-by">' + ic('user') + 'بيتنفذ بواسطة ' + esc(o.takenByName) + '</div>' : '') +
          '</a>';
      }).join('');
    }
    html += '</div></main>';
    markOrdersSeen();
    document.title = settings().brand;
    return html;
  }

  function renderOrderDetail(docId) {
    var isMgr = isManager();
    var base = isMgr ? '#/manager' : '#/staff';
    var all = orders();
    var o = null;
    for (var i = 0; i < all.length; i++) if (all[i].docId === docId || all[i].id === docId) o = all[i];
    var html = topbar({ right: '<a class="og-iconbtn" href="' + base + '/orders" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    if (!o) {
      html += '<div class="og-empty">الطلب مش موجود أو اتشال. <a href="' + base + '/orders">ارجع للطلبات</a></div></div></main>';
      return html;
    }
    if (o.status === 'new' && !isMgr) claimOrderNow(o.docId);
    var st = statusInfo(o.status);
    var ses = session() || {};
    var mine = String(o.takenByCode || '') === String(ses.code || '') && !!o.takenByCode;
    html += '<h1 class="og-h1">' + esc(o.serviceName) + '</h1>';
    html += '<p class="og-sub">' + esc(o.catTitle) + ' · ' + codeHTML(o.id) + '</p>';
    html += '<div class="og-card og-pad" style="margin-top:14px">';
    html += '<div class="og-spread"><span class="og-small og-muted">حالة الطلب</span><span class="og-pill og-pill--' + st.cls + '">' + st.label + '</span></div>';
    if (o.takenByName) {
      html += '<div class="og-ocard-by" style="margin-top:10px">' + ic('user') + (mine ? 'الطلب باسمك انت' : 'بيتنفذ بواسطة ' + esc(o.takenByName)) + '</div>';
    }
    html += '<dl class="og-rows" style="margin-top:12px">' +
      '<div class="og-rowline"><dt>العميل</dt><dd>' + esc(o.customer.name || '—') + '</dd></div>' +
      '<div class="og-rowline"><dt>الموبايل</dt><dd dir="ltr" data-latin>' + esc(o.customer.phone || '—') + '</dd></div>' +
      (o.fields || []).map(function (f) {
        return '<div class="og-rowline"><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join('') +
      (o.note ? '<div class="og-rowline"><dt>ملاحظات</dt><dd>' + esc(o.note) + '</dd></div>' : '') +
      '<div class="og-rowline"><dt>التاريخ</dt><dd>' + fmtDateHTML(o.ts) + '</dd></div>' +
      '</dl>';
    if (o.total) html += '<div class="og-total"><span>الإجمالي</span><b>' + egp(o.total) + '</b></div>';
    html += '</div>';
    /* v137b: الأزرار حسب الحالة بس — طلب منتهي مفيش فيه أزرار أفعال */
    if (o.status === 'new' || o.status === 'inprogress') {
      html += '<div class="og-status-actions">' +
        (o.status === 'new' ? '<button class="og-btn og-btn--primary" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="inprogress">استلم وابدأ التنفيذ</button>' : '') +
        (o.status === 'inprogress' ? '<button class="og-btn og-btn--dark" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="done">تم التسليم</button>' : '') +
        '<button class="og-btn og-btn--ghost" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="cancel">إلغاء الطلب</button>' +
        (o.status === 'inprogress' ? '<button class="og-btn og-btn--ghost" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="new">رجّع الطلب جديد</button>' : '') +
        '</div>';
    } else {
      html += '<div class="og-note" style="margin-top:14px">' + ic('check') + '<span>الطلب ده اتقفل (' + st.label + ')، مفيش عليه إجراءات.</span></div>';
    }
    if (settings().waOrders !== false && waReady()) {
      html += '<a class="og-btn og-btn--wa" href="' + esc(waLink(orderText(o))) + '" target="_blank" rel="noopener" style="margin-top:10px">' + ic('wa') + 'إرسال نسخة على واتساب</a>';
    }
    html += '<a class="og-btn og-btn--ghost" href="' + base + '/orders" style="margin-top:10px">رجوع للطلبات</a>';
    html += '</div></main>';
    return html;
  }


  /* ---------------- الأذان (للمدير فقط) ---------------- */
  var PRAYER_KEYS = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var PK = 'og_prayer_v1', AK = 'og_adhan_v1', ASK = 'og_adhan_seen_v1';
  var ADHAN_SRC = 'https://www.islamcan.com/audio/adhan/azan1.mp3';
  var DUA_TXT = 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.';
  function prayerCache() { return read(PK, null); }
  function adhanCfg() { return read(AK, null) || { on: true }; }
  function saveAdhanCfg(patch) { write(AK, Object.assign(adhanCfg(), patch)); }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fetchPrayers() {
    var c = prayerCache();
    if (c && c.day === todayKey()) return;
    try {
      fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5')
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var t = j && j.data && j.data.timings;
          if (!t) return;
          write(PK, { day: todayKey(), timings: t });
          try { render(); } catch (e) {}
        }).catch(function () {});
    } catch (e) {}
  }
  function prayerAt(hm) {
    var p2 = String(hm || '').split(':');
    if (p2.length < 2) return null;
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(p2[0]), Number(p2[1]), 0, 0);
  }
  function nextPrayer() {
    var c = prayerCache();
    if (!c || c.day !== todayKey()) return null;
    var now = Date.now(), best = null;
    PRAYER_KEYS.forEach(function (p) {
      var at = prayerAt(c.timings[p[0]]);
      if (!at) return;
      if (at.getTime() > now && (!best || at < best.at)) best = { name: p[1], at: at, hm: c.timings[p[0]] };
    });
    return best;
  }
  function adhanSeen() { return read(ASK, []) || []; }
  function markAdhanSeen(key) {
    var l = adhanSeen();
    l.unshift(key);
    write(ASK, l.slice(0, 12));
  }
  function prayerCard() {
    if (!isManager()) return '';
    fetchPrayers();
    var n = nextPrayer();
    var on = adhanCfg().on !== false;
    return '<div class="og-prayer">' +
      '<div class="og-prayer-main"><span>الصلاة الجاية</span><b>' + (n ? esc(n.name) + ' · ' + fmtClock(n.hm) : 'بنحدّث المواعيد…') + '</b>' +
      '<i>توقيت القاهرة</i></div>' +
      '<div class="og-prayer-side"><label class="og-check"><input type="checkbox" id="st_adhan"' + (on ? ' checked' : '') + '> الأذان</label>' +
      '<button class="og-mini-btn" data-act="adhan-test" type="button">تجربة</button></div></div>';
  }
  function adhanBanner(title, sub, btnLabel, btnAct) {
    var el = document.getElementById('og-adhan-card');
    if (!el) {
      el = document.createElement('div');
      el.id = 'og-adhan-card';
      el.className = 'og-adhan-card';
      document.body.appendChild(el);
    }
    el.innerHTML = '<div class="og-adhan-txt"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></div>' +
      (btnLabel ? '<button class="og-btn og-btn--primary og-btn--sm" data-act="' + btnAct + '" type="button">' + esc(btnLabel) + '</button>' : '') +
      '<button class="og-adhan-x" data-act="adhan-close" aria-label="إغلاق">×</button>';
  }
  function closeAdhanCard() {
    var el = document.getElementById('og-adhan-card');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function playAdhan(name) {
    var a = document.getElementById('og-adhan-audio');
    if (!a) {
      a = document.createElement('audio');
      a.id = 'og-adhan-audio';
      a.preload = 'auto';
      document.body.appendChild(a);
    }
    a.src = ADHAN_SRC;
    a.onended = function () { adhanBanner('دعاء بعد الأذان', DUA_TXT, '', ''); };
    var pr = a.play();
    adhanBanner('الأذان — ' + name, 'توقيت القاهرة', 'إيقاف', 'adhan-stop');
    if (pr && pr.catch) pr.catch(function () { adhanBanner('الأذان — ' + name, 'دوس استماع عشان المتصفح منع التشغيل التلقائي', 'استماع', 'adhan-play'); });
  }
  function adhanTick() {
    if (!isManager() || adhanCfg().on === false) return;
    var c = prayerCache();
    if (!c || c.day !== todayKey()) { fetchPrayers(); return; }
    var now = Date.now();
    PRAYER_KEYS.forEach(function (p) {
      var at = prayerAt(c.timings[p[0]]);
      if (!at) return;
      var diff = now - at.getTime();
      var key = todayKey() + '-' + p[0];
      if (diff >= 0 && diff < 90000 && adhanSeen().indexOf(key) < 0) {
        markAdhanSeen(key);
        playAdhan(p[1]);
      }
    });
  }
  function startAdhanWatch() {
    if (startAdhanWatch._on) return;
    startAdhanWatch._on = true;
    setInterval(function () { try { adhanTick(); } catch (e) {} }, 30000);
  }


  /* ---------------- أرقام السداد وتأكيد التحويل ---------------- */
  var CLAIMK = 'og_payclaims_v1';
  var PAY_DEFAULT = {
    vfcash: [
      { n: '01227372220', label: 'ايهاب', device: 'Oppo', emp: 'ايهاب', on: true },
      { n: '01004022509', label: 'ايهاب', device: 'Oppo', emp: 'ايهاب', on: true },
      { n: '01111644592', label: 'ايهاب', device: 'Oppo A98', emp: 'ايهاب', on: true },
      { n: '01066658005', label: 'حنين', device: 'Oppo F11', emp: 'حنين', on: true },
      { n: '01032285848', label: 'ناصر', device: 'Oppo F11', emp: 'ناصر', on: true },
      { n: '01097570533', label: 'حنين', device: 'Redmi', emp: 'حنين', on: true },
      { n: '01092842860', label: 'حنين', device: 'Redmi', emp: 'حنين', on: true },
      { n: '01033234659', label: 'ناصر', device: 'Homer', emp: 'ناصر', on: true },
      { n: '01028111380', label: 'ميار', device: 'Homer', emp: 'ميار', on: true },
      { n: '01064429940', label: 'طارق', device: 'انفينكس', emp: 'طارق', on: true },
      { n: '01096140716', label: 'محمد ناصر', device: 'انفينكس', emp: 'محمد ناصر', on: true },
      { n: '01030498160', label: 'شريحة المدير الأولى', device: '', emp: '', on: true },
      { n: '01080980278', label: 'شريحة المدير التانية', device: '', emp: '', on: true }
    ],
    instapay: [{ n: '01000000003', label: 'إنستاباي — رقم ١ (رقم مؤقت)', on: true },
               { n: '01000000004', label: 'إنستاباي — رقم ٢ (رقم مؤقت)', on: true }]
  };
  function payNumbers() {
    var p = settings().pay || {};
    /* v108: لو الأرقام المحفوظة لسه المؤقتة القديمة، بنستبدلها بأرقام المحل الحقيقية */
    function fix(list, def) {
      if (!list || !list.length) return def;
      var allFake = list.every(function (x) { return digits(x.n || '').indexOf('010000000') === 0; });
      return allFake ? def : list;
    }
    return { vfcash: fix(p.vfcash, PAY_DEFAULT.vfcash), instapay: fix(p.instapay, PAY_DEFAULT.instapay) };
  }
  function savePayNumbers(p) { saveSettings({ pay: p }); }
  function payActive(kind) { return (payNumbers()[kind] || []).filter(function (x) { return x.on !== false; }); }
  /* v88: أرقام مؤقتة (010000000xx) ممنوع تظهر للعميل، عشان محدش يحوّل فلوس لرقم مش بتاعنا */
  function isPlaceholderPay(n) {
    var d = digits(n || '');
    return d.indexOf('010000000') === 0 || d.length < 11;
  }
  function payReal(kind) { return payActive(kind).filter(function (x) { return !isPlaceholderPay(x.n); }); }
  function claims() { return read(CLAIMK, []) || []; }
  function saveClaims(l) { write(CLAIMK, l); }
  function pendingClaims() { return claims().filter(function (c) { return c.status === 'pending'; }); }
  function myClaims() {
    var p = digits((session() || {}).phone || '');
    return claims().filter(function (c) { return digits(c.phone) === p; });
  }
  function refCode() {
    var a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var t = '';
    for (var i = 0; i < 4; i++) t += a.charAt(Math.floor(Math.random() * a.length));
    return 'OG-' + t;
  }
  function methodLabel(m) { return m === 'instapay' ? 'إنستاباي' : 'فودافون كاش'; }
  var payState = { step: 1, claim: null, method: 'vfcash' };

  function renderCustomerPay() {
    var ses = session() || {};
    var rest = myCreditOrders().reduce(function (a, o) { return a + creditRemaining(o); }, 0);
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">سدّد</h1><p class="og-sub">حوّل المبلغ على أحد الأرقام، وبعدها المحل يأكد الاستلام.</p>';
    html += '<div class="og-debt"><span>المتبقي عليك</span><b>' + egp(rest) + '</b></div>';
    if (payState.step === 2 && payState.claim) {
      var c = payState.claim;
      var list = payReal(c.method);
      html += '<div class="og-card og-pad" style="margin-top:14px">' +
        '<div class="og-pay-ref"><span>الكود المرجعي</span><b data-latin dir="ltr">' + esc(c.ref) + '</b></div>' +
        '<div class="og-pay-amounts">' +
          '<div><span>المتبقي عليك</span><b>' + egp(rest) + '</b></div>' +
          '<div><span>هتحوّل</span><b>' + egp(c.amount) + '</b></div>' +
        '</div>' +
        (list.length
          ? '<div class="og-small og-muted" style="margin:6px 0 12px">اكتب الكود ده في ملاحظات التحويل، وحوّل ' + egp(c.amount) + ' على أحد الأرقام دي:</div>' +
            list.map(function (x) {
              return '<div class="og-oc-line"><span>' + esc(x.label) + '</span><b dir="ltr" data-latin>' + esc(x.n) + '</b></div>';
            }).join('')
          : '<div class="og-banner" style="margin:10px 0;background:#FDECEA;color:#8A1C10">' + ic('info') + '<div><b>التحويل مش متاح دلوقتي.</b> أرقام المحل الحقيقية لسه مستلمناهاش، فالتطبيق مش بيعرض أي رقم. متحوّلش فلوس على أي رقم من بره التطبيق.</div></div>') +
        (list.length ? '<button class="og-btn og-btn--primary" style="margin-top:14px" data-act="pay-sent" type="button">تم التحويل</button>' : '') +
        '<div class="og-small og-muted" style="margin-top:8px">مش بنعلن إنه مدفوع — الحالة هتفضل «بانتظار التأكيد» لحد ما الموظف يشوف التحويل.</div>' +
        '</div>';
    } else {
      html += '<form class="og-settings" id="pay-form" style="margin-top:14px">' +
        '<div class="og-field"><label>الاسم</label><input class="og-input" id="pay_name" type="text" value="' + esc(ses.name || '') + '"></div>' +
        '<div class="og-field"><label>رقم الموبايل</label><input class="og-input" id="pay_phone" type="tel" inputmode="numeric" dir="ltr" value="' + esc(ses.phone || '') + '"></div>' +
        '<div class="og-field"><label>المبلغ اللي هتحوّله (المتبقي عليك ' + egp(rest) + ')</label>' +
        '<input class="og-input" id="pay_amount" type="text" inputmode="decimal" value="' + esc(arDigits(rest || 0)) + '"></div>' +
        '<div class="og-field"><label>طريقة التحويل</label><div class="og-typechips">' +
          '<button type="button" class="og-typechip' + (payState.method === 'vfcash' ? ' is-on' : '') + '" data-act="pay-method" data-m="vfcash">فودافون كاش</button>' +
          '<button type="button" class="og-typechip' + (payState.method === 'instapay' ? ' is-on' : '') + '" data-act="pay-method" data-m="instapay">إنستاباي</button>' +
        '</div></div>' +
        '<div class="og-err" id="pay_err" hidden></div>' +
        '<button class="og-btn og-btn--primary" type="submit">التالي</button></form>';
    }
    var mine = myClaims();
    if (mine.length) {
      html += '<div class="og-section-title"><h2>تحويلاتي</h2></div>';
      html += mine.map(function (c) {
        var st = c.status === 'confirmed'
          ? '<span class="og-pill og-pill--done">متأكد</span>'
          : c.status === 'rejected' ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
          : '<span class="og-pill og-pill--new">بانتظار التأكيد</span>';
        return '<div class="og-oc"><div class="og-oc-row">' +
          '<b class="og-oc-t">' + esc(methodLabel(c.method)) + '</b>' +
          '<span class="og-oc-meta" data-latin dir="ltr">' + esc(c.ref) + ' · ' + fmtDateHTML(c.ts) + '</span>' +
          '<span class="og-oc-pill">' + st + '</span>' +
          '<b class="og-oc-amt">' + egp(c.amount) + '</b><span></span></div></div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  function renderPayClaims() {
    var list = claims().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    var pend = list.filter(function (c) { return c.status === 'pending'; });
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">تحويلات العملاء</h1><p class="og-sub">العميل بيقول إنه حوّل — أكّد الاستلام بعد ما تشوف التحويل.</p>';
    html += '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="og-stat"><span>بانتظار التأكيد</span><b>' + pend.length + '</b></div>' +
      '<div class="og-stat"><span>إجمالي</span><b>' + list.length + '</b></div></div>';
    if (!list.length) html += '<div class="og-empty" style="margin-top:18px">' + ic('check') + 'مفيش تحويلات لسه.</div>';
    else {
      html += list.map(function (c) {
        var st = c.status === 'confirmed'
          ? '<span class="og-pill og-pill--done">متأكد</span>'
          : c.status === 'rejected' ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
          : '<span class="og-pill og-pill--new">بانتظار التأكيد</span>';
        return '<div class="og-order-admin"><div class="og-order-top"><div><b>' + esc(c.name || '') + '</b>' +
          '<div class="og-small og-muted">' + esc(methodLabel(c.method)) + ' · <span data-latin dir="ltr">' + esc(c.ref) + '</span> · ' + fmtDateHTML(c.ts) + '</div></div>' + st + '</div>' +
          '<div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' + esc(c.phone) + '</b></div>' +
          '<div class="og-oc-line"><span>المبلغ</span><b>' + egp(c.amount) + '</b></div>' +
          (c.status === 'pending' ? '<div class="og-status-btns">' +
            '<button class="og-chip" data-act="claim-ok" data-id="' + esc(c.id) + '">تأكيد الاستلام</button>' +
            '<button class="og-chip" data-act="claim-no" data-id="' + esc(c.id) + '">مش وصلك</button></div>' : '') +
          '</div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  function renderPayNumbers() {
    var p = payNumbers();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">أرقام السداد</h1><p class="og-sub">الأرقام اللي العميل بيحوّل عليها. أي تعديل بيتسجل باسمك ووقته.</p>';
    var vfN = (p.vfcash || []).length, ipN = (p.instapay || []).length;
    html += '<div class="og-banner" style="margin:12px 0">' + ic('info') + '<div>عندك <b>' + arDigits(vfN) + '</b> رقم فودافون كاش و<b>' + arDigits(ipN) + '</b> رقم إنستاباي. أي تعديل بيتسجل باسمك ووقته، وبيتزامن مع أجهزة المدير.</div></div>';
    ['vfcash', 'instapay'].forEach(function (kind) {
      html += '<div class="og-sec"><h2 class="og-h2">' + methodLabel(kind) + '</h2>';
      html += '<form class="og-settings" id="paynum_' + kind + '" data-kind="' + kind + '">';
      (p[kind] || []).forEach(function (x, i) {
        html += '<div class="og-payrow">' +
          '<input class="og-input" data-pn="' + kind + '|' + i + '" dir="ltr" inputmode="numeric" type="tel" value="' + esc(x.n) + '" aria-label="الرقم">' +
          '<input class="og-input" data-pl="' + kind + '|' + i + '" type="text" value="' + esc(x.label || '') + '" placeholder="الاسم اللي يظهر">' +
          '<input class="og-input" data-pd="' + kind + '|' + i + '" type="text" value="' + esc(x.device || '') + '" placeholder="الجهاز">' +
          '<input class="og-input" data-pe="' + kind + '|' + i + '" type="text" value="' + esc(x.emp || '') + '" placeholder="الموظف المخصص">' +
          '<label class="og-check"><input type="checkbox" data-pon="' + kind + '|' + i + '"' + (x.on !== false ? ' checked' : '') + '> شغال</label>' +
          '<button class="og-mini-btn og-mini-btn--del" type="button" data-act="paynum-del" data-kind="' + kind + '" data-i="' + i + '" aria-label="حذف">حذف</button>' +
          '</div>';
      });
      html += '<div class="og-payrow og-payrow--new">' +
        '<input class="og-input" id="pn_new_' + kind + '" dir="ltr" inputmode="numeric" type="tel" placeholder="رقم جديد">' +
        '<input class="og-input" id="pl_new_' + kind + '" type="text" placeholder="الاسم اللي يظهر">' +
        '<input class="og-input" id="pd_new_' + kind + '" type="text" placeholder="الجهاز">' +
        '<input class="og-input" id="pe_new_' + kind + '" type="text" placeholder="الموظف المخصص">' +
        '<button class="og-mini-btn" type="button" data-act="paynum-add" data-kind="' + kind + '">إضافة</button></div>';
      html += '<button class="og-btn og-btn--primary" type="submit">حفظ ' + methodLabel(kind) + '</button></form></div>';
    });
    var logs = audit().filter(function (a) { return a.action === 'أرقام السداد'; }).slice(0, 12);
    if (logs.length) {
      html += '<div class="og-sec"><h2 class="og-h2">سجل التعديلات</h2>' +
        logs.map(function (l) {
          return '<div class="og-small og-muted" style="padding:7px 0;border-bottom:1px dashed #EDF1EC">' +
            esc(l.by || '') + ' · ' + fmtDateHTML(l.ts) + '<br>' + esc(l.before || '') + ' ← ' + esc(l.after || '') + '</div>';
        }).join('') + '</div>';
    }
    html += '</div></main>';
    return html;
  }

  /* ---------------- حساب العميل ---------------- */
  function renderCustomerAccount() {
    var ses = session() || {};
    var list = myCreditOrders().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    var total = list.reduce(function (a, o) { return a + Number(o.amount || 0); }, 0);
    var paid = list.reduce(function (a, o) { return a + paidOnCredit(o); }, 0);
    var rest = list.reduce(function (a, o) { return a + creditRemaining(o); }, 0);
    /* v139: مديونيات العميل بالكود أو الموبايل — قبل الهيدر عشان الإجمالي يبان صح */
    var myPhone = digits(ses.phone || '');
    var myRec = findCustomer(myPhone) || { phone: myPhone, name: ses.name || '' };
    var myCode = customerCode(myRec);
    var myCodes = codeAliases(myCode);
    var myDebts = debts().filter(function (d) {
      if (myPhone && digits(d.phone || '') === myPhone) return true;
      return myCodes.length > 0 && myCodes.indexOf(canonCode(d.code)) >= 0;
    });
    var debtsRest = myDebts.reduce(function (t, d) { return t + debtRemainingOf(d); }, 0);
    var totalRest = Math.round((rest + debtsRest) * 100) / 100;
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">حسابي</h1><p class="og-sub">آجل المحل عليك، وكل عملية، وتقدر تعترض على أي عملية.</p>';
    if (myCode) {
      html += '<div class="og-code" style="margin-bottom:12px">كودك في المحل: <b>' + esc(myCode) + '</b></div>';
    }
    html += '<div class="og-debt"><span>المتبقي عليك</span><b>' + egp(totalRest) + '</b></div>';
    if (totalRest > 0.01) html += '<a class="og-btn og-btn--primary" href="#/customer/pay" style="margin-bottom:14px">سدّد ' + egp(totalRest) + '</a>';
    if (myDebts.length) {
      var dTot = myDebts.reduce(function (t, d) { return t + Number(d.amount || 0); }, 0);
      var dPaid = myDebts.reduce(function (t, d) { return t + debtPaid(d); }, 0);
      html += '<div class="og-section-title"><h2>مديونياتك</h2></div>';
      html += '<div class="og-card og-pad">' +
        '<div class="og-spread"><span class="og-small og-muted">الإجمالي</span><b>' + egp(dTot) + '</b></div>' +
        '<div class="og-spread"><span class="og-small og-muted">المسدد</span><b>' + egp(dPaid) + '</b></div>' +
        '<div class="og-spread"><span class="og-small og-muted">المتبقي</span><b style="color:#C42439">' + egp(dTot - dPaid) + '</b></div>' +
        myDebts.map(function (d) {
          var rem = debtRemainingOf(d);
          return '<div class="og-small" style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(20,28,110,.15)">' +
            'كود <span dir="ltr" data-latin>' + esc(d.code || '') + '</span> · ' + esc(d.note || 'مديونية') +
            ' · اتدفع ' + egp(debtPaid(d)) + ' · ' +
            (rem <= 0.01 ? '<b>متسدد بالكامل</b>' : 'متبقي <b>' + egp(rem) + '</b>') + '</div>';
        }).join('') +
        '</div>';
    }
    html += '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="og-stat"><span>إجمالي الآجل</span><b style="font-size:17px">' + egp(total) + '</b></div>' +
      '<div class="og-stat"><span>دفعت منّه</span><b style="font-size:17px">' + egp(paid) + '</b></div>' +
      '</div>';
    if (!list.length) {
      html += '<div class="og-empty" style="margin-top:20px">' + ic('receipt') + 'مفيش آجل مسجل عليك.<br>أي عملية آجل هتظهر هنا.</div>';
    } else {
      html += '<div class="og-section-title"><h2>كشف الحساب</h2></div>';
      html += list.map(function (o) {
        var d = disputeOf(o.id);
        var rem = creditRemaining(o);
        var pill = d ? '<span class="og-pill og-pill--' + (d.status === 'done' ? 'done' : d.status === 'reject' ? 'cancel' : 'new') + '">' + disputeLabel(d) + '</span>'
          : (rem <= 0.01 ? '<span class="og-pill og-pill--done">مسدّد</span>' : '<span class="og-pill og-pill--credit">متبقي ' + egp(rem) + '</span>');
        var canDispute = !d && rem > 0.01;
        return '<div class="og-oc">' +
          '<div class="og-oc-row">' +
            '<b class="og-oc-t">' + esc(o.serviceName) + '</b>' +
            '<span class="og-oc-meta">' + codeHTML(o.id) + ' · ' + fmtDateHTML(o.ts) + '</span>' +
            '<span class="og-oc-pill">' + pill + '</span>' +
            '<b class="og-oc-amt">' + egp(o.amount != null ? o.amount : o.total) + '</b>' +
            (canDispute ? '<button class="og-oc-btn" data-act="dispute-new" data-id="' + esc(o.id) + '">اعتراض</button>' : '<span></span>') +
          '</div>' +
          (canDispute ? '<form class="og-oc-more" id="df_' + esc(o.id) + '" data-order="' + esc(o.id) + '" hidden>' +
            '<div class="og-field"><label>اكتب اعتراضك</label>' +
            '<input class="og-input" name="note" type="text" placeholder="مثال: المبلغ مش صح، أو الخدمة ما اتنفذتش"></div>' +
            '<button class="og-btn og-btn--primary og-btn--sm" type="submit">ابعت الاعتراض</button></form>' : '') +
          '</div>';
      }).join('');
    }
    html += footer() + '</div></main>';
    return html;
  }

  /* ---------------- اعتراضات العملاء (مدير) ---------------- */
  function renderDisputes() {
    var list = disputes().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    var open = list.filter(function (d) { return d.status === 'open'; });
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">اعتراضات العملاء</h1><p class="og-sub">كل اعتراض على عملية آجل، ومين اتحل ومين لسه.</p>';
    html += '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="og-stat"><span>مستني رد</span><b>' + open.length + '</b></div>' +
      '<div class="og-stat"><span>إجمالي الاعتراضات</span><b>' + list.length + '</b></div></div>';
    if (!list.length) html += '<div class="og-empty" style="margin-top:20px">' + ic('check') + 'مفيش اعتراضات.</div>';
    else {
      html += list.map(function (d) {
        var st = d.status === 'done' ? '<span class="og-pill og-pill--done">اتحل</span>'
          : d.status === 'reject' ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
          : '<span class="og-pill og-pill--new">مستني رد</span>';
        return '<div class="og-order-admin"><div class="og-order-top"><div><b>' + esc(d.name || '') + '</b>' +
          '<div class="og-small og-muted">' + codeHTML(d.orderId) + ' · ' + fmtDateHTML(d.ts) + '</div></div>' + st + '</div>' +
          '<div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' + esc(d.phone || '-') + '</b></div>' +
          '<div class="og-oc-line"><span>المبلغ</span><b>' + egp(d.amount || 0) + '</b></div>' +
          (d.note ? '<div class="og-oc-line"><span>الاعتراض</span><b>' + esc(d.note) + '</b></div>' : '') +
          (d.status === 'open' ? '<div class="og-status-btns">' +
            '<button class="og-chip" data-act="dispute-done" data-id="' + esc(d.id) + '">تم الحل</button>' +
            '<button class="og-chip" data-act="dispute-reject" data-id="' + esc(d.id) + '">رفض</button></div>' : '') +
          '</div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  /* ---------------- logins ---------------- */
  /* ---------------- شاشة الدخول: تلات أبواب ---------------- */
  function customers() { return read('og_customers_v1', []) || []; }
  function saveCustomers(l) { write('og_customers_v1', l); }
  function findCustomer(phone) {
    var l = customers(), p = digits(phone);
    for (var i = 0; i < l.length; i++) if (digits(l[i].phone) === p) return l[i];
    return null;
  }

  /* ================= v139: كود واحد لكل عميل ================= */
  var MERGEK = 'og_code_merges_v1';
  var custPrefill = '';
  function merges() { return read(MERGEK, {}) || {}; }
  function saveMerges(m) { write(MERGEK, m || {}); }
  function normCode(c) {
    var t = String(c || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!t) return '';
    return t.replace(/^OG[-_]?/, 'OG_');
  }
  /* الكود الأساسي: لو الكود اتدمج في كود تاني بنمشي لآخر كود */
  function canonCode(code) {
    var c = normCode(code), m = merges(), guard = 0;
    while (m[c] && guard++ < 20) c = normCode(m[c]);
    return c;
  }
  function codeAliases(code) {
    var c = canonCode(code), m = merges(), out = c ? [c] : [];
    Object.keys(m).forEach(function (k) {
      if (canonCode(k) === c && out.indexOf(normCode(k)) < 0) out.push(normCode(k));
    });
    return out;
  }
  function normName(v) {
    return String(v || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(AR_DIGITS.indexOf(d)); })
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* كل الأكواد اللي في الدفتر (المحلي + اللي جاي من الشيت) */
  function ledgerCodes() {
    var seen = {};
    debts().forEach(function (d) { if (d.code) seen[canonCode(d.code)] = 1; });
    (read('og_sheet_debts_v1', []) || []).forEach(function (g) { if (g && g.code) seen[canonCode(g.code)] = 1; });
    return Object.keys(seen).filter(Boolean).sort();
  }
  function ledgerByPhone(phone) {
    var p = digits(phone || '');
    if (!p) return '';
    var hit = '';
    debts().forEach(function (d) { if (!hit && digits(d.phone || '') === p) hit = canonCode(d.code); });
    if (!hit) {
      ops().forEach(function (o) { if (!hit && digits(o.phone || '') === p && o.customerCode) hit = canonCode(o.customerCode); });
    }
    return hit;
  }
  function ledgerByName(name) {
    var n = normName(name);
    if (!n) return '';
    var hit = '';
    debts().forEach(function (d) { if (!hit && normName(d.name) === n) hit = canonCode(d.code); });
    return hit;
  }
  /* كود العميل الجديد: OG_0101 وبعدها OG_0102 … */
  function nextCustomerCode() {
    var max = 100;
    ledgerCodes().concat(customers().map(function (c) { return c.code || ''; })).forEach(function (c) {
      var n = parseInt(normCode(c).replace(/[^0-9]/g, ''), 10);
      if (!isNaN(n) && n >= 101 && n <= 199) max = Math.max(max, n);
    });
    return 'OG_0' + (max + 1);
  }
  function customerCode(c) {
    if (!c) return '';
    if (c.code) return canonCode(c.code);
    return ledgerByPhone(c.phone) || ledgerByName(c.name) || '';
  }
  /* نقل مديونيات كود لكود، وتسجيل القديم كمرجع */
  function moveDebts(fromCode, toCode) {
    var from = canonCode(fromCode), to = canonCode(toCode);
    if (!from || !to || from === to) return 0;
    var list = debts(), n = 0;
    list.forEach(function (d) {
      if (canonCode(d.code) === from) { d.code = to; d.movedFrom = from; n++; }
    });
    saveDebts(list);
    var m = merges(); m[from] = to; saveMerges(m);
    return n;
  }
  function repointCustomers(fromCode, toCode) {
    var from = canonCode(fromCode), to = canonCode(toCode), list = customers(), n = 0;
    if (!from || !to || from === to) return 0;
    list.forEach(function (c) { if (c.code && canonCode(c.code) === from) { c.code = to; n++; } });
    if (n) saveCustomers(list);
    return n;
  }

  function renderLogin() {
    var html = topbar({});
    html += '<main class="og-main og-main--gate"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-gate">';
    html += '<img class="og-gate-logo" src="' + esc(CFG.logo || './icons/logo-icon.png') + '" alt="' + esc(settings().brand) + '">';
    html += '<div class="og-doors">' +
      '<a class="og-door" href="#/staff"><span class="og-door-ic">' + ic('staff') + '</span><b>موظف</b></a>' +
      '<a class="og-door" href="#/customer"><span class="og-door-ic">' + ic('customer') + '</span><b>عميل</b></a>' +
      '<a class="og-door" href="#/manager"><span class="og-door-ic">' + ic('manager') + '</span><b>المدير</b></a>' +
      '</div>';
    if (!isStandalone()) {
      html += '<button class="og-install" data-act="install" type="button">' + ic('install') +
        '<div><b>ثبّت التطبيق على الجهاز</b><span>' + (deferredPrompt ? 'دوس هنا وهيتثبت على طول، ويفتح في نافذة لوحده من غير شريط عنوان.' : 'دوس هنا وهنقولك الخطوة الأخيرة في المتصفح.') + '</span></div></button>';
    }
    html += '</div></div></main>';
    return html;
  }

  function renderCustomerAuth(mode) {
    var isNew = mode === 'new';
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic('bag') + '</span>' +
      '<div><h1 class="og-h1">' + (isNew ? 'تسجيل جديد' : 'تسجيل الدخول') + '</h1>' +
      '<p class="og-sub">' + (isNew ? 'اسمك ورقمك وباسورد، وخلاص.' : 'رقم موبايلك والباسورد بتاعك.') + '</p></div></div>';
    html += '<div class="og-tabs2">' +
      '<a class="' + (!isNew ? 'is-on' : '') + '" href="#/customer">تسجيل الدخول</a>' +
      '<a class="' + (isNew ? 'is-on' : '') + '" href="#/customer/new">تسجيل جديد</a></div>';
    html += '<form class="og-form" id="cust-form" data-mode="' + (isNew ? 'new' : 'login') + '" novalidate>';
    if (isNew) {
      html += '<div class="og-field"><label for="cu_name">الاسم</label>' +
        '<input class="og-input" id="cu_name" type="text" autocomplete="name"></div>';
    }
    html += '<div class="og-field"><label for="cu_phone">رقم الموبايل</label>' +
      '<input class="og-input" id="cu_phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="tel" value="' + esc(isNew ? '' : custPrefill) + '"></div>' +
      '<div class="og-field"><label for="cu_pass">الباسورد</label>' +
      '<input class="og-input" id="cu_pass" type="password" autocomplete="' + (isNew ? 'new-password' : 'current-password') + '" dir="ltr"></div>';
    if (isNew) {
      html += '<div class="og-field"><label for="cu_pass2">اكتب الباسورد تاني</label>' +
        '<input class="og-input" id="cu_pass2" type="password" autocomplete="new-password" dir="ltr"></div>';
    }
    html += '<div class="og-err" id="err_cust" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">' + (isNew ? 'تسجيل ودخول' : 'دخول') + '</button></form>';
    html += '<div class="og-roles"><a href="#/">' + ic('back') + 'رجوع</a></div>';
    html += '</div></main>';
    return html;
  }

  function renderRoleLogin(role) {
    var meta = {
      staff: ['الموظف', 'تنفيذ طلبات العملاء والآجل.', 'staff'],
      supervisor: ['المسؤول', 'العهد النقدية وأرصدة الماكينات.', 'supervisor'],
      manager: ['المدير', 'كل الطلبات والحسابات.', 'manager']
    }[role] || ['المدير', '', 'manager'];
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(role === 'manager' ? 'gear' : role === 'supervisor' ? 'receipt' : 'user') + '</span>' +
      '<div><h1 class="og-h1">دخول ' + meta[0] + '</h1><p class="og-sub">' + meta[1] + '</p></div></div>';
    html += '<form class="og-form" id="role-form" data-role="' + role + '" novalidate>' +
      '<div class="og-field"><label for="rl_user">اسم المستخدم</label>' +
      '<input class="og-input" id="rl_user" type="text" autocomplete="username" dir="ltr"></div>' +
      '<div class="og-field"><label for="rl_pass">كلمة السر</label>' +
      '<input class="og-input" id="rl_pass" type="password" autocomplete="current-password" dir="ltr"></div>' +
      '<div class="og-err" id="err_role" hidden></div>' +
      '<button class="og-btn og-btn--dark" type="submit">دخول</button></form>';
    html += '<div class="og-note">' + ic('info') + '<span>افتراضي للتجربة: <b>' + meta[2] + ' / 1234</b>، يتغيّر من إعدادات المدير.</span></div>';
    html += '<div class="og-roles"><a href="#/">' + ic('back') + 'رجوع لدخول العملاء</a></div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- الدخول بالأكواد ---------------- */
  var pendingManagerCode = null;
  var KA = 'og_auth_v1';
  function authStore() {
    var a = read(KA, null);
    if (!a) a = {};
    if (!a.managerCode) a.managerCode = '085246';
    if (!a.managerHash) a.managerHash = '';
    if (!a.managerSalt) a.managerSalt = '';
    if (!a.employees) a.employees = [{
      code: '655660', name: 'محمد', role: 'staff', salt: 'og2026x',
      hash: '8012a7e5ece3160fe8b72271b412adc454c7ab48d390e2f21e9513dfd25f8bd3', active: true, temp: true
    }];
    /* v111: مفيش موظفين تجريبيين — المدير + الموظف محمد بس */
    a.employees = a.employees.filter(function (e) { return !(e.temp && e.name === 'موظف تجريبي'); });
    return a;
  }
  function saveAuth(patch) {
    var a = Object.assign(authStore(), patch || {});
    write(KA, a);
    return a;
  }

  function sha256(str) {
    var data = new TextEncoder().encode(str);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      var a = new Uint8Array(buf), out = '';
      for (var i = 0; i < a.length; i++) out += ('0' + a[i].toString(16)).slice(-2);
      return out;
    });
  }
  function newSalt() {
    var a = new Uint8Array(8);
    crypto.getRandomValues(a);
    var out = '';
    for (var i = 0; i < a.length; i++) out += ('0' + a[i].toString(16)).slice(-2);
    return out;
  }
  function hashPass(pass, salt) { return sha256(salt + ':' + pass); }
  function codeDigits(v) { return String(v || '').replace(/[\u0660-\u0669]/g, function (d) { return String(AR_DIGITS.indexOf(d)); }).replace(/[^0-9]/g, ''); }
  function employees() { return authStore().employees || []; }
  function saveEmployees(list) {
    saveAuth({ employees: list });
    if (window.OGCloud && window.OGCloud.pushStaff) {
      try { window.OGCloud.pushStaff(list); } catch (e) {}
    }
  }
  function mergeStaff(remote) {
    if (!remote || !remote.length) return false;
    var local = employees().slice();
    var byCode = {};
    local.forEach(function (e) { byCode[String(e.code)] = e; });
    var changed = false;
    remote.forEach(function (r) {
      if (!r || !r.code || !r.hash) return;
      var c = String(r.code);
      var cur = byCode[c];
      if (!cur || cur.hash !== r.hash || cur.name !== r.name || (cur.active !== false) !== (r.active !== false)) {
        byCode[c] = { code: c, name: r.name || cur && cur.name || '', role: r.role || 'staff',
                      salt: r.salt || '', hash: r.hash, active: r.active !== false };
        changed = true;
      }
    });
    if (changed) saveAuth({ employees: Object.keys(byCode).map(function (k) { return byCode[k]; }) });
    return changed;
  }
  function syncStaff() {
    if (!window.OGCloud || !window.OGCloud.pullStaff) return;
    window.OGCloud.pullStaff().then(function (remote) {
      var had = mergeStaff(remote);
      if (had) { try { render(); } catch (e) {} }
      // المدير هو مصدر الحقيقة: لو عنده موظفين مش موجودين في السحابة يرفعهم
      var r = (session() || {}).role;
      if (r === 'manager') {
        var local = employees();
        var remoteCodes = {};
        (remote || []).forEach(function (x) { remoteCodes[String(x.code)] = 1; });
        var extra = local.filter(function (e) { return !remoteCodes[String(e.code)]; });
        if (extra.length) { try { window.OGCloud.pushStaff(local); } catch (e) {} }
      }
    }).catch(function () {});
  }
  function findEmp(code) {
    var l = employees(), c = codeDigits(code);
    for (var i = 0; i < l.length; i++) if (String(l[i].code) === c) return l[i];
    return null;
  }
  function newEmpCode() {
    var used = {}, l = employees();
    for (var i = 0; i < l.length; i++) used[String(l[i].code)] = 1;
    for (var t = 0; t < 50; t++) {
      var n = String(Math.floor(100000 + Math.random() * 900000));
      if (!used[n] && n !== String(authStore().managerCode)) return n;
    }
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function renderManagerLogin() {
    var cfg = authStore();
    var first = !cfg.managerHash;
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic('gear') + '</span>' +
      '<div><h1 class="og-h1">دخول المدير</h1><p class="og-sub">' +
      (first ? 'أول دخول: اكتب الكود، وبعدها هتعمل الباسورد بتاعك.' : 'الكود والباسورد بتوعك.') +
      '</p></div></div>';
    html += '<form class="og-form" id="mgr-form" novalidate>' +
      '<div class="og-field"><label for="mgr_code">كود المدير</label>' +
      '<input class="og-input" id="mgr_code" type="tel" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="••••••"></div>';
    if (!first) {
      html += '<div class="og-field"><label for="mgr_pass">الباسورد</label>' +
        '<input class="og-input" id="mgr_pass" type="password" autocomplete="current-password" dir="ltr"></div>';
    }
    html += '<div class="og-err" id="err_mgr" hidden></div>' +
      '<button class="og-btn og-btn--dark" type="submit">' + (first ? 'تأكيد الكود' : 'دخول') + '</button></form>';
    html += '<div class="og-roles"><a href="#/">' + ic('back') + 'رجوع لدخول العملاء</a></div>';
    html += '</div></main>';
    return html;
  }

  function renderManagerSetPass() {
    var html = topbar({});
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic('lock') + '</span>' +
      '<div><h1 class="og-h1">اعمل الباسورد بتاعك</h1><p class="og-sub">مرة واحدة بس. مفيش باسورد افتراضي، ومحدش هيعرفه غيرك.</p></div></div>';
    html += '<form class="og-form" id="sp-form" novalidate>' +
      '<div class="og-field"><label for="sp_1">الباسورد الجديد</label>' +
      '<input class="og-input" id="sp_1" type="password" autocomplete="new-password" dir="ltr"></div>' +
      '<div class="og-field"><label for="sp_2">اكتبه تاني للتأكيد</label>' +
      '<input class="og-input" id="sp_2" type="password" autocomplete="new-password" dir="ltr"></div>' +
      '<div class="og-hint">٦ حروف أو أرقام على الأقل.</div>' +
      '<div class="og-err" id="err_sp" hidden></div>' +
      '<button class="og-btn og-btn--dark" type="submit">حفظ الباسورد والدخول</button></form>';
    html += '</div></main>';
    return html;
  }

  function renderEmpLogin(role) {
    var isSup = role === 'supervisor';
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(isSup ? 'receipt' : 'user') + '</span>' +
      '<div><h1 class="og-h1">دخول ' + (isSup ? 'المسؤول' : 'الموظف') + '</h1>' +
      '<p class="og-sub">الكود والباسورد اللي المدير عملك.</p></div></div>';
    html += '<form class="og-form" id="emp-form" data-role="' + role + '" novalidate>' +
      '<div class="og-field"><label for="emp_code">الكود</label>' +
      '<input class="og-input" id="emp_code" type="tel" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="••••••"></div>' +
      '<div class="og-field"><label for="emp_pass">الباسورد</label>' +
      '<input class="og-input" id="emp_pass" type="password" autocomplete="current-password" dir="ltr"></div>' +
      '<div class="og-err" id="err_emp" hidden></div>' +
      '<button class="og-btn og-btn--dark" type="submit">دخول</button></form>';
    html += '<div class="og-note">' + ic('info') + '<span>مش عندك كود؟ المدير هو اللي بيعمل الأكواد من حسابه.</span></div>';
    html += '<div class="og-roles"><a href="#/">' + ic('back') + 'رجوع لدخول العملاء</a></div>';
    html += '</div></main>';
    return html;
  }

  function renderEmployees() {
    var list = employees();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">الموظفين والأكواد</h1><p class="og-sub">إنت الوحيد اللي بتضيف موظف أو تغيّر باسورده.</p>';
    html += '<div class="og-card og-pad" style="margin-top:14px">';
    if (!list.length) html += '<div class="og-small og-muted">مفيش موظفين لسه.</div>';
    list.forEach(function (e, i) {
      html += '<div class="og-order-admin" style="margin-bottom:10px">' +
        '<div class="og-spread"><div><b>' + esc(e.name || 'بدون اسم') + '</b>' +
        '<div class="og-small og-muted">كود <span dir="ltr" data-latin>' + esc(e.code) + '</span> · ' + (e.role === 'supervisor' ? 'مسؤول' : 'موظف') +
        (e.active === false ? ' · موقوف' : '') + (e.temp ? ' · تجريبي' : '') + '</div></div>' +
        '<button class="og-btn og-btn--ghost og-btn--sm" data-act="emp-toggle" data-code="' + esc(e.code) + '">' +
        (e.active === false ? 'تشغيل' : 'إيقاف') + '</button></div>' +
        '<div class="og-emprow"><input class="og-input" id="en_' + i + '" type="text" value="' + esc(e.name || '') + '" placeholder="اسم الموظف">' +
        '<button type="button" class="og-mini-btn" data-act="emp-rename" data-code="' + esc(e.code) + '" data-idx="' + i + '">حفظ الاسم</button></div>' +
        '<form class="og-form" data-emp="' + esc(e.code) + '" style="margin-top:10px">' +
        '<div class="og-field"><label for="np_' + i + '">باسورد جديد للكود ده</label>' +
        '<input class="og-input" id="np_' + i + '" type="text" autocomplete="off" dir="ltr" placeholder="اكتب باسورد جديد"></div>' +
        '<button class="og-btn og-btn--ghost og-btn--sm" type="submit">حفظ الباسورد</button></form></div>';
    });
    html += '</div>';
    html += '<div class="og-card og-pad" style="margin-top:14px">' +
      '<h2 class="og-h2" style="font-size:15px">إضافة موظف</h2>' +
      '<form class="og-form" id="emp-add" novalidate>' +
      '<div class="og-field"><label for="na_name">اسم الموظف</label>' +
      '<input class="og-input" id="na_name" type="text" autocomplete="off"></div>' +
      '<div class="og-field"><label for="na_role">الصلاحية</label>' +
      '<select class="og-input" id="na_role"><option value="staff">موظف</option><option value="supervisor">مسؤول</option></select></div>' +
      '<div class="og-field"><label for="na_code">الكود (فاضي = كود تلقائي)</label>' +
      '<input class="og-input" id="na_code" type="tel" inputmode="numeric" dir="ltr" placeholder="' + esc(newEmpCode()) + '"></div>' +
      '<div class="og-field"><label for="na_pass">الباسورد</label>' +
      '<input class="og-input" id="na_pass" type="text" autocomplete="off" dir="ltr"></div>' +
      '<div class="og-err" id="err_emp_add" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">إضافة الموظف</button></form></div>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager" style="margin-top:12px">رجوع للوحة المدير</a>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- staff ---------------- */
  function tile(href, icon, title, sub, primary) {
    return '<a class="og-tile' + (primary ? ' og-tile--primary' : '') + '" href="' + href + '">' +
      '<span class="og-tile-ic">' + ic(icon) + '</span><span><b>' + esc(title) + '</b><span>' + sub + '</span></span></a>';
  }
  function sect(title, tiles) {
    return '<div class="og-sect"><h2 class="og-sect-h">' + esc(title) + '</h2>' +
      '<div class="og-navtiles">' + tiles + '</div></div>';
  }

  function renderStaffHome() {
    var ses = session() || {};
    var all = orders().slice().sort(function (x, y) { return new Date(y.ts) - new Date(x.ts); });
    var news = all.filter(function (o) { return o.status === 'new'; });
    var done = all.filter(function (o) { return o.status === 'done'; });
    var html = topbar({ right: '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' + ic('user') + '</button>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<div class="og-spread"><div><h1 class="og-h1">طلبات العملاء</h1>' +
      '<p class="og-sub">أهلاً ' + esc(ses.name || '') + '، نفّذ الطلب وعلّمه «تم».</p></div>' +
      '<span style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/reset">' + ic('refresh') + 'إعادة تهيئة</a>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager">' + ic('gear') + 'المدير</a></span></div>';
    html += '<a class="og-newbar' + (news.length ? ' is-on' : '') + '" href="#/staff/orders">' +
      '<span class="og-newbar-ic">' + ic('bell') + '</span>' +
      '<span class="og-newbar-tx"><b>' + (news.length ? arDigits(news.length) + ' طلب جديد مستني' : 'مفيش طلبات جديدة') + '</b>' +
      '<small>' + (news.length ? 'افتح الطلبات، أول واحد يفتح الطلب بيبقى باسمه' : 'كل الطلبات المفتوحة على شاشة الطلبات') + '</small></span>' +
      '<span class="og-newbar-cta">كل الطلبات</span></a>';
    html += '<div class="og-stats" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="og-stat"><span>طلبات جديدة</span><b>' + news.length + '</b></div>' +
      '<div class="og-stat"><span>قيد التنفيذ</span><b>' + all.filter(function (o) { return o.status === 'inprogress'; }).length + '</b></div>' +
      '<div class="og-stat"><span>تم تسليمها</span><b>' + done.length + '</b></div></div>';
    var todayT = opsTotals(opsOfDay(new Date()));
    var sh = currentShift();
    if (!sh) {
      html += '<a class="og-shift-start" href="#/staff/shift">' +
        '<b>ابدأ ورديتك</b><span>اكتب كاش الدرج ورصيد فودافون كاش قبل ما تبدأ.</span>' +
        '<span class="og-shift-cta">تسجيل الافتتاحي</span></a>';
    } else {
      var dCash = channelBalance('drawer');
      html += '<div class="og-shift-box">' +
        '<div class="og-shift-line"><span>كاش الدرج دلوقتي <small>(افتتاحي ' + egp(dCash.open) + ')</small></span><b>' + egp(dCash.now) + '</b></div>' +
        channels().filter(function (c) { return c.kind === 'wallet'; }).map(function (c) {
          var wb = channelBalance(c.id);
          var sim = c.id === 'vf1' ? (sh.sims && sh.sims[0]) : (c.id === 'vf2' ? (sh.sims && sh.sims[1]) : '');
          return '<div class="og-shift-line"><span>' + esc(c.name) + (sim ? ' · <span dir="ltr" data-latin>' + esc(sim) + '</span>' : '') + '</span><b>' + egp(wb.now) + '</b></div>';
        }).join('') +
        '<a class="og-shift-edit" href="#/staff/shift">تعديل</a></div>';
    }
    html += sect('البيع والطلبات',
      tile('#/staff/op-new','fix','عملية جديدة','كل العمليات من شاشة واحدة', true) +
      tile('#/staff/service','doc','خدمات عامة','فاتورة أو خدمة حكومية') +
      tile('#/staff/vf','sim','فودافون كاش','شراء وبيع · فودافون كاش وإنستاباي') +
      tile('#/staff/credit','book','شحن آجل','طلب آجل باسم اللي خده'));
    html += sect('الكاش والوردية',
      tile('#/staff/cashout','wallet','مصروفات يومية','كاش خرج من الدرج') +
      tile('#/staff/advance','coins','تحصيل سلفة','فلوس رجعت من سلفة') +
      tile('#/staff/settle','receipt','تسجيل سداد', openCredits().length + ' آجل مفتوح') +
      tile('#/staff/payments','shield','تحويلات العملاء', pendingClaims().length + ' بانتظار التأكيد'));
    html += sect('الخدمات والأرصدة',
      tile('#/staff/balances','chart','أرصدة الخدمات','رصيد كل خدمة بعد الحركة'));
    html += '<a class="og-cash-tile" href="#/staff/ops">' +
      '<span class="og-cash-tile-top"><b>عمليات الكاش النهاردة</b><span>' + opsOfDay(new Date()).length + ' عملية</span></span>' +
      '<span class="og-cash-tile-nums"><span>داخل <b>' + egp(todayT.in) + '</b></span><span>خارج <b>' + egp(todayT.out) + '</b></span><span>الصافي <b>' + egp(todayT.net) + '</b></span></span>' +
      '</a>';
    if (!all.length) {
      html += '<div class="og-empty">' + ic('orders') + 'مفيش طلبات لسه.<br>أول ما عميل يعمل طلب هتلاقي إشعار فوق على طول.</div>';
    } else {
      html += '<div class="og-section-title" style="margin-top:18px"><h2>آخر الطلبات</h2>' +
        '<a class="og-mini-btn" href="#/staff/orders">كل الطلبات</a></div>';
      html += all.slice(0, 5).map(orderCard).join('');
    }
    html += '</div></main>';
    return html;
  }

  function statusLabel(st) {
    return st === 'done' ? 'تم التسليم' : (st === 'inprogress' ? 'قيد التنفيذ' : (st === 'cancel' ? 'ملغي' : (st === 'new' ? 'جديد' : (st || ''))));
  }
  function orderCard(o) {
    var pill = pillFor(o);
    var cls = pill.cls, label = pill.label;
    var base = isManager() ? '#/manager' : '#/staff';
    var details = '<div class="og-oc-more" hidden>' +
      '<div class="og-oc-line"><span>العميل</span><b>' + esc(o.customer.name) + '</b></div>' +
      '<div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' + esc(o.customer.phone || '-') + '</b></div>' +
      (o.takenByName ? '<div class="og-oc-line"><span>بيتنفذ بواسطة</span><b>' + esc(o.takenByName) + '</b></div>' : '') +
      ((o.fields || []).length ? '<dl class="og-rows">' + (o.fields || []).map(function (f) {
          return '<div class="og-rowline"><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
        }).join('') + '</dl>' : '') +
      (o.amount != null ? '<div class="og-oc-line"><span>المبلغ</span><b>' + egp(o.amount) + '</b></div>' : '') +
      (o.commission > 0 ? '<div class="og-oc-line"><span>العمولة</span><b>' + egp(o.commission) + '</b></div>' : '') +
      '<div class="og-oc-acts">' +
        '<a class="og-mini-btn" href="' + base + '/ord/' + esc(o.docId) + '">فتح الطلب</a>' +
        (settings().waOrders !== false && waReady()
          ? '<a class="og-mini-btn" href="' + esc(waLink(orderText(o))) + '" target="_blank" rel="noopener">إرسال على واتساب</a>'
          : '') +
        (isManager() && o.docId ? '<a class="og-mini-btn" href="#/manager/order/' + esc(o.id) + '">تعديل الطلب</a>' : '') +
      '</div>' +
      '<div class="og-status-btns">' +
        '<button class="og-chip' + (o.status === 'inprogress' ? ' is-on' : '') + '" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="inprogress">قيد التنفيذ</button>' +
        '<button class="og-chip' + (o.status === 'done' ? ' is-on' : '') + '" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="done">تم التسليم</button>' +
        '<button class="og-chip' + (o.status === 'cancel' ? ' is-on' : '') + '" data-act="ostatus" data-doc="' + esc(o.docId) + '" data-val="cancel">ملغي</button>' +
      '</div></div>';
    return '<div class="og-oc">' +
      '<div class="og-oc-row">' +
        '<b class="og-oc-t">' + esc(o.serviceName) + '</b>' +
        '<span class="og-oc-meta">' + codeHTML(o.id) + ' · ' + fmtDateHTML(o.ts) + '</span>' +
        '<span class="og-pill og-pill--' + cls + ' og-oc-pill">' + label + '</span>' +
        '<b class="og-oc-amt">' + (o.total != null ? egp(o.total) : 'حسب المحل') + '</b>' +
        '<button class="og-oc-btn" data-act="oc-more">التفاصيل</button>' +
      '</div>' + details + '</div>';
  }

  /* ---------------- manager ---------------- */
  var adminState = { filter: 'all', q: '' };

  function adminOrders() {
    var list = orders().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    return list.filter(function (o) {
      if (adminState.filter !== 'all' && o.status !== adminState.filter) return false;
      if (!adminState.q) return true;
      var hay = (o.id + ' ' + o.customer.name + ' ' + o.customer.phone + ' ' + o.serviceName + ' ' + o.catTitle + ' ' + (o.executedBy || '')).toLowerCase();
      return hay.indexOf(adminState.q.toLowerCase()) !== -1;
    });
  }


  /* v100: تصدير Excel (CSV بترميز UTF-8 مع BOM عشان العربي يفتح صح) */
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function exportExcel() {
    var rows = [];
    rows.push(['النوع', 'المعرف', 'التاريخ', 'العميل', 'الموبايل', 'الخدمة', 'المبلغ', 'العمولة', 'الإجمالي', 'الحالة', 'الموظف', 'ملاحظات']);
    orders().forEach(function (o) {
      rows.push(['طلب', o.id, fmtDate(o.ts), (o.customer || {}).name || '', (o.customer || {}).phone || '',
        o.serviceName || '', o.amount || 0, o.commission || 0, o.total || 0,
        o.status === 'done' ? 'منفذ' : (o.status === 'cancel' ? 'ملغي' : 'جديد'),
        o.executedBy || '', o.note || '']);
    });
    ops().forEach(function (x) {
      rows.push(['عملية كاش', x.id, fmtDate(x.ts), x.customer || '', x.phone || '', x.service || '',
        x.amount || 0, x.commission || 0, x.amount || 0,
        (OP_TYPES[x.type] || {}).label || x.type, x.employee || '', x.note || '']);
    });
    var csv = '\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var d = new Date();
    var name = 'omar-group-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.csv';
    if (window.navigator && window.navigator.msSaveBlob) { window.navigator.msSaveBlob(blob, name); }
    else {
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url; link.download = name;
      document.body.appendChild(link); link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    toast('تم تصدير ' + (rows.length - 1) + ' سطر لملف Excel');
  }

  function renderManagerHome() {
    var all = orders();
    var news = all.filter(function (o) { return o.status === 'new'; }).length;
    var done = all.filter(function (o) { return o.status === 'done'; });
    var comm = done.reduce(function (a, o) { return a + Number(o.commission || 0); }, 0);
    var list = adminOrders();
    var s = settings();
    var html = topbar({ right: '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' + ic('user') + '</button>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<div class="og-spread"><div><h1 class="og-h1">لوحة المدير</h1>' +
      '<p class="og-sub">كل الطلبات اللي جت واتنفذت، ومين نفّذها.</p></div>' +
      '<span style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/orders">' + ic('orders') + 'طلبات العملاء' +
        (unreadOrders() ? '<i class="og-bell-n">' + arDigits(unreadOrders()) + '</i>' : '') + '</a>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/notifs">' + ic('info') + 'تنبيهات الإدارة</a>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/reset">' + ic('refresh') + 'إعادة تهيئة</a>' +
      '<button class="og-btn og-btn--ghost og-btn--sm" data-act="export-excel" type="button">' + ic('chart') + 'تصدير Excel</button>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/settings">' + ic('gear') + 'الإعدادات</a></span></div>';
    html += '<div class="og-banner" style="margin-top:14px">' + ic('info') +
      '<div>الطلبات بتوصل جوه الأبليكيشن لكل الموظفين والمدير لحظياً. الواتساب احتياطي' + (s.waOrders !== false ? ' (شغال)' : ' (مقفول)') + ': <code data-latin>+' + esc(digits(s.whatsapp)) + '</code>' +
      (digits(s.whatsapp) === digits(CFG.whatsapp || '') ? '، الرقم مؤقت (من إعدادات التطبيق).' : '، متغيّر على الجهاز ده.') +
      '</div></div>';
    html += '<div class="og-stats">' +
      '<div class="og-stat"><span>إجمالي الطلبات</span><b>' + all.length + '</b></div>' +
      '<div class="og-stat"><span>طلبات جديدة</span><b>' + news + '</b></div>' +
      '<div class="og-stat"><span>قيد التنفيذ</span><b>' + all.filter(function (o) { return o.status === 'inprogress'; }).length + '</b></div>' +
      '<div class="og-stat"><span>تم تسليمها</span><b>' + done.length + '</b></div>' +
      '<div class="og-stat"><span>عمولات محصّلة</span><b style="font-size:17px">' + egp(comm) + '</b></div>' +
      '</div>';
    html += fixturesCard();
    html += prayerCard();
    html += sect('الإدارة',
      tile('#/manager/employees','staff','الموظفين والأكواد','إضافة موظف وباسورداته') +
      tile('#/manager/accounts','orders','الحسابات','بند بند: كاش وآجل') +
      tile('#/manager/audit','lock','سجل التعديلات','كل تعديل ومين عمله') +
      tile('#/manager/disputes','bell','اعتراضات العملاء', openDisputes().length + ' مستني رد') +
      tile('#/manager/payments','transfer','تحويلات العملاء', pendingClaims().length + ' بانتظار التأكيد') +
      tile('#/manager/paynumbers','phone','أرقام السداد','تعديل أرقام فودافون كاش وإنستاباي') +
      tile('#/manager/debts','receipt','المديونيات', debtsRemaining() > 0 ? 'متبقي ' + egp(debtsRemaining()) : 'مفيش مديونيات') +
      tile('#/manager/link','user','ربط عميل بكود','كود واحد للعميل') +
      tile('#/manager/merge','transfer','دمج كودين','لو العميل ظهر بكودين'));
    html += sect('الكاش والعهد',
      tile('#/manager/handover','coins','تسليم نقد','عهدة للمحل') +
      tile('#/handovers','clipboard','العهد','تأكيد الاستلام'));
    html += sect('الخدمات والأرصدة',
      tile('#/machines','bolt','أرصدة الماكينات','تحديث الأرصدة'));
    html += '<div class="og-search" style="margin:6px 0 12px">' + ic('search') +
      '<input id="aq" type="search" placeholder="دوّر برقم الطلب أو اسم العميل أو الموظف" value="' + esc(adminState.q) + '"></div>';
    html += '<div class="og-filters">' + [['all', 'الكل'], ['new', 'جديد'], ['inprogress', 'قيد التنفيذ'], ['done', 'تم'], ['cancel', 'ملغي']].map(function (f) {
      return '<button class="og-chip' + (adminState.filter === f[0] ? ' is-on' : '') + '" data-act="filter" data-val="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>';
    if (!list.length) html += '<div class="og-empty">' + ic('orders') + 'مفيش طلبات في الفلتر ده.</div>';
    else html += list.map(orderCard).join('');
    html += '</div></main>';
    return html;
  }

  function renderManagerSettings() {
    var s = settings();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">إعدادات المدير</h1><p class="og-sub">كل الأرقام والنسب هنا، مفيش أي حاجة متحسبة من التطبيق لوحده.</p>';
    html += '<form class="og-settings" id="set-form">';
    html += '<div class="og-field"><label>رقم واتساب استقبال الطلبات</label>' +
      '<input class="og-input" id="st_wa" type="tel" inputmode="numeric" dir="ltr" value="' + esc(s.whatsapp) + '">' +
      '<div class="og-err" id="err_wa" hidden></div>' +
      '<div class="og-hint">اكتبه محلي <span dir="ltr" data-latin>01227372220</span> أو دولي <span dir="ltr" data-latin>201227372220</span> — التطبيق بيحوّله لوحده للصيغة الدولية. افتح نفس الرقم على واتساب الويب في المحل عشان الإشعار ييجي على الكمبيوتر. الرقم الافتراضي لكل الأجهزة في <b>config.js</b>.</div></div>';
    html += '<div class="og-field"><label>رسالة واتساب مع كل طلب (احتياطي)</label>' +
      '<label class="og-check"><input type="checkbox" id="st_waorders"' + (s.waOrders !== false ? ' checked' : '') + '> شغّل الواتساب كمان كنسخة احتياطية</label>' +
      '<div class="og-hint">الطلبات بتوصل للموظفين والمدير جوه الأبليكيشن لحظياً على كل الأجهزة. لو الخيار ده مقفول، مفيش رسالة واتساب هتفتح للعميل.</div></div>';
    html += '<div class="og-field"><label>نسبة العمولة على المدفوعات (٪)</label>' +
      '<input class="og-input" id="st_pct" type="text" inputmode="decimal" value="' + esc(arDigits(s.commissionPercent)) + '">' +
      '<div class="og-hint">٠ = مفيش عمولة. لو كتبت نسبة، بتتحسب على مبلغ الطلب وتظهر في المراجعة.</div></div>';
    html += '<div class="og-field"><label>عمولة ثابتة لكل طلب (ج.م)</label>' +
      '<input class="og-input" id="st_fixed" type="text" inputmode="decimal" value="' + esc(arDigits(s.commissionFixed)) + '"></div>';
    html += '<div class="og-field"><label>فئات الشحن السريع (بالجنيه، مفصولة بفاصلة)</label>' +
      '<input class="og-input" id="st_presets" type="text" value="' + esc(arDigits((s.rechargePresets || []).join(','))) + '"></div>';
    html += '<div class="og-field"><label>ملاحظة المنتجات</label>' +
      '<textarea class="og-textarea" id="st_store">' + esc(s.storeNote) + '</textarea></div>';
    html += '<div class="og-sec"><h2 class="og-h2">الخدمات والأرصدة</h2>' +
      '<p class="og-small og-muted">الأسماء والنسب هنا هي اللي بتظهر للموظف في العمليات والوردية.</p>';
    channels().forEach(function (c) {
      html += '<div class="og-chcard">' +
        '<input class="og-input" id="ch_name_' + esc(c.id) + '" type="text" value="' + esc(c.name) + '">' +
        '<div class="og-chcard-b"><span class="og-small og-muted">عمولة %</span>' +
        '<input class="og-input og-chpct" id="ch_pct_' + esc(c.id) + '" type="text" inputmode="decimal" value="' + esc(arDigits(c.pct || 0)) + '">' +
        '<span class="og-small og-muted">عمولة ثابتة (ج.م)</span>' +
        '<input class="og-input og-chpct" id="ch_fee_' + esc(c.id) + '" type="text" inputmode="decimal" value="' + esc(arDigits(c.fee || 0)) + '">' +
        '<button type="button" class="og-mini-btn og-mini-btn--del" data-act="ch-del" data-id="' + esc(c.id) + '">حذف</button></div>' +
        '</div>';
    });
    html += '<div class="og-chrow og-chrow--new">' +
      '<input class="og-input" id="ch_new" type="text" placeholder="اسم خدمة جديدة">' +
      '<select class="og-select og-chpct" id="ch_new_kind"><option value="machine">ماكينة</option><option value="wallet">محفظة/شريحة</option></select>' +
      '<button type="button" class="og-mini-btn" data-act="ch-add">إضافة</button></div>';
    html += '<div class="og-hint">نسبة العمولة (٪) بتتحسب لوحدها على عمليات فودافون كاش لهذه الخدمة. ٠ = مفيش عمولة.</div></div>';
    html += '<div class="og-sec"><h2 class="og-h2">خدمات الكتالوج</h2>' +
      '<p class="og-small og-muted">غيّر اسم أي خدمة أو اخفيها من الكتالوج. الأسعار مش ثابتة في التطبيق، السعر بيتحدد وقت الطلب.</p>';
    CATS.forEach(function (c) {
      var svcs = c.services.filter(function (sv) { return !sv.soon; });
      if (!svcs.length) return;
      html += '<div class="og-catblock"><div class="og-catblock-t">' + esc(c.title) + '</div>';
      svcs.forEach(function (sv) {
        var key = c.id + '|' + sv.id;
        var nm = (svcEdits()[key] && svcEdits()[key].name) || sv.name;
        var hid = svcHidden().indexOf(key) >= 0;
        html += '<div class="og-svcrow"><input class="og-input" id="svn_' + esc(key.replace('|', '__')) + '" data-sv="' + esc(key) + '" type="text" value="' + esc(nm) + '">' +
          '<label class="og-check og-svchide"><input type="checkbox" data-svhide="' + esc(key) + '"' + (hid ? ' checked' : '') + '> مخفي</label></div>';
      });
      html += '</div>';
    });
    html += '</div>';
    html += '<div class="og-field"><label>تشغيل القرآن مع فتح التطبيق</label>' +
      '<label class="og-check"><input type="checkbox" id="st_quran"' + (quranCfg().on !== false ? ' checked' : '') + '> شغّل التلاوة أول ما التطبيق يفتح</label>' +
      '<div class="og-hint">المتصفحات والأندرويد بتمنع الصوت من غير لمسة من المستخدم، فالتلاوة بتبدأ مع أول لمسة لو المتصفح رفض التشغيل التلقائي.</div></div>';
    html += '<div class="og-field"><label>كلمة سر الموظف الجديدة</label>' +
      '<input class="og-input" id="st_staff" type="password" dir="ltr" placeholder="سيبها فاضية لو مش عايز تغيّرها"></div>';
    html += '<div class="og-field"><label>كلمة سر المدير الجديدة</label>' +
      '<input class="og-input" id="st_pass" type="password" dir="ltr" placeholder="سيبها فاضية لو مش عايز تغيّرها">' +
      '<div class="og-hint">بتتحفظ على الجهاز ده، للتجربة بس، مش حماية حقيقية.</div></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">حفظ الإعدادات</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager">رجوع للوحة المدير</a>';
    html += '</form></div></main>';
    return html;
  }

  /* ---------------- finance: آجل / سداد / عهدة / ماكينات / حسابات ---------------- */
  var HK = { handovers: 'og_handovers_v1', machines: 'og_machines_v1', mlog: 'og_mlog_v1' };

  var DEFAULT_MACHINES = [
    { id: 'vf1', name: 'فودافون كاش، شريحة ١', balance: 0 },
    { id: 'vf2', name: 'فودافون كاش، شريحة ٢', balance: 0 },
    { id: 'saib', name: 'سايب باي', balance: 0 },
    { id: 'talqa', name: 'طلقة', balance: 0 },
    { id: 'fawry', name: 'فوري', balance: 0 },
    { id: 'basata', name: 'بساطة', balance: 0 }
  ];

  function handovers() { return read(HK.handovers, []) || []; }
  function saveHandovers(l) { write(HK.handovers, l); }
  function machines() {
    var m = read(HK.machines, null);
    if (!m || !m.length) { m = DEFAULT_MACHINES.map(function (x) { return Object.assign({}, x, { updatedAt: '', updatedBy: '' }); }); write(HK.machines, m); }
    return m;
  }
  function saveMachines(l) { write(HK.machines, l); }
  function mlog() { return read(HK.mlog, []) || []; }
  function saveMlog(l) { write(HK.mlog, l); }

  function nextOrderId() { return 'OG-' + (1001 + orders().length); }
  function paidOrders() { return orders().filter(function (o) { return o.paid !== false; }); }
  function creditOrders() { return orders().filter(function (o) { return o.paid === false; }); }
  function openCredits() { return creditOrders().filter(function (o) { return !o.settledAt; }); }
  function paidOnCredit(o) {
    return (o.payments || []).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0);
  }
  function creditRemaining(o) { return Math.round((Number(o.amount || 0) - paidOnCredit(o)) * 100) / 100; }
  var DISK = 'og_disputes_v1';
  function disputes() { return read(DISK, []) || []; }
  function saveDisputes(l) { write(DISK, l); }
  function disputeOf(orderId) {
    var l = disputes();
    for (var i = 0; i < l.length; i++) if (l[i].orderId === orderId) return l[i];
    return null;
  }
  function openDisputes() { return disputes().filter(function (d) { return d.status === 'open'; }); }
  function myCreditOrders() {
    var ses = session() || {}, p = digits(ses.phone || '');
    if (!p) return [];
    return creditOrders().filter(function (o) { return digits((o.customer || {}).phone || '') === p; });
  }
  function disputeLabel(d) {
    if (!d) return '';
    if (d.status === 'done') return 'الاعتراض اتحل';
    if (d.status === 'reject') return 'الاعتراض اترفض';
    return 'اعتراضك وصل، مستني رد المحل';
  }
  function svcEdits() { return settings().svcEdits || {}; }
  function svcHidden() { return settings().svcHidden || []; }
  function allServices(includeHidden) {
    var out = [], ed = svcEdits(), hid = svcHidden();
    CATS.forEach(function (c) {
      c.services.forEach(function (sv) {
        if (sv.soon) return;
        var key = c.id + '|' + sv.id;
        if (!includeHidden && hid.indexOf(key) >= 0) return;
        var nm = (ed[key] && ed[key].name) || sv.name;
        out.push({ cat: c, svc: sv, key: key, label: c.title + '، ' + nm });
      });
    });
    return out;
  }
  function findService(key) {
    var all = allServices();
    for (var i = 0; i < all.length; i++) if (all[i].key === key) return all[i];
    return null;
  }

  function pillFor(o) {
    if (o.paid === false && !o.settledAt) return { cls: 'credit', label: 'آجل' };
    if (o.paid === false && o.settledAt) return { cls: 'done', label: 'آجل، مسدد' };
    return statusInfo(o.status);
  }

  /* ---- عمليات الكاش ---- */
  /* ---- الخدمات/الماكينات وأرصدتها ---- */
  var DEFAULT_CHANNELS = [
    { id: 'drawer',   name: 'كاش الدرج',              kind: 'cash',    pct: 0 },
    { id: 'vf1',      name: 'فودافون كاش شريحة ١',    kind: 'wallet',  pct: 0 },
    { id: 'vf2',      name: 'فودافون كاش شريحة ٢',    kind: 'wallet',  pct: 0 },
    { id: 'ip1',      name: 'إنستاباي',               kind: 'wallet',  pct: 0 },
    { id: 'superpay', name: 'سوبر باي',               kind: 'machine', pct: 0 },
    { id: 'talqa',    name: 'طلقة',                   kind: 'machine', pct: 0 },
    { id: 'basata',   name: 'بساطة',                  kind: 'machine', pct: 0 },
    { id: 'fawry',    name: 'فوري',                   kind: 'machine', pct: 0 }
  ];
  function channels() {
    var c = settings().channels;
    var list = (!c || !c.length) ? DEFAULT_CHANNELS.map(function (x) { return Object.assign({}, x); }) : c.slice();
    /* v88: خانة إنستاباي لازم تكون موجودة كخانة محفظة */
    var hasIp = list.some(function (x) { return x.id === 'ip1'; });
    if (!hasIp) {
      list.push({ id: 'ip1', name: 'إنستاباي', kind: 'wallet', pct: 0 });
      saveSettings({ channels: list });
    }
    return list;
  }
  function saveChannels(list) { saveSettings({ channels: list }); }
  function channelById(id) {
    var l = channels();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function channelName(id) { var c = channelById(id); return c ? c.name : ''; }
  function channelOptions(sel, kind) {
    return channels().filter(function (c) { return !kind || c.kind === kind; }).map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
  }
  function channelField(id, label, sel, kind) {
    return '<div class="og-field"><label>' + (label || 'الخدمة / الماكينة') + ' <span style="color:#C0392B">*</span></label>' +
      '<select class="og-select" id="' + id + '">' + channelOptions(sel, kind) + '</select></div>';
  }
  function shiftBalances(sh) {
    var b = (sh && sh.bal) ? Object.assign({}, sh.bal) : {};
    if (sh && !sh.bal) {
      if (sh.opening != null) b.drawer = Number(sh.opening) || 0;
      if (sh.vf1 != null) b.vf1 = Number(sh.vf1) || 0;
      if (sh.vf2 != null) b.vf2 = Number(sh.vf2) || 0;
    }
    return b;
  }
  function opDeltaFor(o, chId) {
    var amt = Number(o.amount || 0);
    if (chId === 'drawer') {
      if (o.cashDelta != null) return Number(o.cashDelta);
      if (o.channel === 'drawer') return Number(o.channelDelta || 0);
      if (o.dir === 'in') return amt;
      if (o.dir === 'out') return -amt;
      return 0;
    }
    return o.channel === chId ? Number(o.channelDelta || 0) : 0;
  }
  function channelBalance(id, code) {
    var sh = code ? (shifts()[shiftKey(code)] || null) : currentShift();
    var open = Number(shiftBalances(sh)[id] || 0);
    var delta = 0;
    var list = opsOfDay(new Date()).filter(function (o) { return (!code || o.employeeCode === code); });
    list.forEach(function (o) { delta += opDeltaFor(o, id); });
    return { open: open, delta: delta, now: Math.round((open + delta) * 100) / 100 };
  }
  function channelDeltas(list) {
    var out = {};
    channels().forEach(function (c) {
      var d = 0;
      list.forEach(function (o) { d += opDeltaFor(o, c.id); });
      if (d) out[c.id] = Math.round(d * 100) / 100;
    });
    return out;
  }

  function drawerNow() { return channelBalance('drawer').now; }
  function cashToast(msg) { toast(msg + ' · كاش الدرج بقى ' + egp(drawerNow())); }

  var OPK = 'og_ops_v1';
  var OP_TYPES = {
    credit:  { label: 'شحن آجل',   dir: 'none' },
    settle:  { label: 'تسجيل سداد', dir: 'in' },
    service: { label: 'خدمات عامة', dir: 'in' },
    advance: { label: 'تحصيل سلفة', dir: 'in' },
    cashout: { label: 'مصروفات يومية', dir: 'out' },
    vf:      { label: 'فودافون كاش', dir: 'in' },
    vfbuy:   { label: 'فودافون كاش (شراء)', dir: 'out' },
    vfsell:  { label: 'فودافون كاش (بيع)', dir: 'in' },
    ipbuy:   { label: 'إنستاباي (شراء)', dir: 'out' },
    ipsell:  { label: 'إنستاباي (بيع)', dir: 'in' }
  };
  var CASHOUT_REASONS = ['تحويل كاش لعميل (فودافون كاش/محفظة)', 'مصروف محل', 'رد مبلغ لعميل', 'سلفة لموظف', 'أخرى'];
  function ops() { return read(OPK, []) || []; }
  function saveOps(l) { write(OPK, l); }
  function addOp(o) {
    var ses = session() || {};
    var rec = Object.assign({
      id: 'OP-' + Date.now(),
      ts: nowISO(),
      employee: ses.name || '',
      employeeCode: ses.code || '',
      dir: (OP_TYPES[o.type] || {}).dir || 'in'
    }, o);
    if (rec.channel == null && rec.type !== 'credit') rec.channel = 'drawer';
    var amt0 = Number(rec.amount || 0);
    var ch0 = channelById(rec.channel);
    var onCash = (!ch0 || ch0.kind === 'cash');
    /* v93: الخزنة اللي العملية بتمر عليها هي اللي بتتحرك بس.
       الدرج مبيتحركش لو العملية على محفظة، والمحفظة بتزيد بالداخل وتنقص بالخارج. */
    if (rec.cashDelta == null) {
      rec.cashDelta = onCash ? (rec.dir === 'out' ? -amt0 : (rec.dir === 'in' ? amt0 : 0)) : 0;
    }
    if (rec.channelDelta == null) {
      rec.channelDelta = onCash ? 0 : (rec.dir === 'out' ? -amt0 : (rec.dir === 'in' ? amt0 : 0));
    }
    var l = ops(); l.unshift(rec); saveOps(l);
    /* v93: ترحيل للشيت بعد الحفظ (لو الرابط متظبط) */
    try {
      if (window.OG_SHEET) {
        var deferred = 0;
        if (rec.type === 'credit') deferred = amt0;
        else if (rec.type === 'settle') deferred = -amt0;
        window.OG_SHEET.op({
          id: rec.id, ts: rec.ts, opType: rec.type,
          customerName: rec.customer || '', customerPhone: phoneText(rec.phone),
          payNumber: phoneText(rec.payNumber || ''),
          amount: amt0, fee: Number(rec.commission || 0),
          drawerDelta: Number(rec.cashDelta || 0),
          walletDelta: Number(rec.channelDelta || 0),
          deferredDelta: deferred,
          staffName: rec.employee || '', note: rec.note || ''
        });
        window.OG_SHEET.balance({
          drawer: channelBalance('drawer').now,
          wallet: channels().filter(function (c) { return c.kind !== 'cash'; })
            .reduce(function (t, c) { return t + channelBalance(c.id).now; }, 0),
          deferred: orders().reduce(function (t2, o2) { return t2 + (o2.paid === false ? creditRemaining(o2) : 0); }, 0)
        });
      }
    } catch (e) {}
    return rec;
  }
  function sameDay(iso, d) {
    var a = new Date(iso), b = d || new Date();
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function opsOfDay(day) { return ops().filter(function (o) { return sameDay(o.ts, day); }); }
  function opsTotals(list) {
    var t = { in: 0, out: 0, credit: 0, commission: 0 };
    list.forEach(function (o) {
      var v = Number(o.amount || 0);
      if (o.type === 'vf' || o.type === 'vfbuy' || o.type === 'vfsell' || o.type === 'ipbuy' || o.type === 'ipsell') t.commission += Number(o.commission || 0);
      if (o.dir === 'none') { t.credit += v; return; }
      if (o.dir === 'out') t.out += v; else t.in += v;
    });
    t.net = t.in - t.out;
    return t;
  }
  function opTypeLabel(t) { return (OP_TYPES[t] || {}).label || t; }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (!iso || isNaN(d.getTime())) return '—';
    var c = cairoParts(d), ap = c.h < 12 ? 'ص' : 'م';
    var h12 = c.h % 12; if (h12 === 0) h12 = 12;
    return arDigits(h12 + ':' + (c.mi < 10 ? '0' + c.mi : c.mi)) + ' ' + ap;
  }

  /* ---- staff: طلب آجل ---- */
  function renderCreditForm() {
    var ses = session() || {};
    var opts = allServices().map(function (x) {
      return '<option value="' + esc(x.key) + '">' + esc(x.label) + '</option>';
    }).join('');
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">شحن / طلب آجل</h1><p class="og-sub">العميل ميستلمش فلوس دلوقتي، الطلب بيتسجل آجل باسم اللي خده.</p>';
    html += '<form class="og-settings" id="credit-form">';
    html += '<div class="og-field"><label>اسم العميل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_name" type="text" placeholder="اسم العميل"></div>';
    html += '<div class="og-field"><label>رقم الموبايل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_phone" type="tel" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx"></div>';
    html += '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="cr_svc">' + opts + '</select></div>';
    html += '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>';
    html += '<div class="og-field"><label>مين خد الآجل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_who" type="text" placeholder="اسم اللي خد الآجل" value="' + esc(ses.name || '') + '"></div>';
    html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="cr_note" placeholder="أي تفاصيل"></textarea></div>';
    html += '<div class="og-err" id="cr_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل الطلب آجل</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- الوردية: الرصيد الافتتاحي ---- */
  var SHK = 'og_shifts_v1';
  function shifts() { return read(SHK, {}) || {}; }
  function saveShifts(o) { write(SHK, o); }
  function shiftKey(code) {
    var d = new Date();
    var day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return (code || (session() || {}).code || 'x') + '|' + day;
  }
  function currentShift() { return shifts()[shiftKey()] || null; }
  function saveShift(rec) {
    var all = shifts();
    all[shiftKey()] = rec;
    saveShifts(all);
    return rec;
  }
  function shiftCounts(code) {
    var day = new Date();
    return opsOfDay(day).filter(function (o) { return !code || o.employeeCode === code; });
  }
  function shiftSummary(code) {
    var sh = code ? (shifts()[shiftKey(code)] || null) : currentShift();
    var list = shiftCounts(code);
    var t = opsTotals(list);
    var opening = sh ? Number(sh.opening || 0) : 0;
    return {
      shift: sh, totals: t, opening: opening,
      expected: Math.round((opening + t.in - t.out) * 100) / 100,
      counted: sh && sh.counted != null ? Number(sh.counted) : null,
      diff: sh && sh.counted != null ? Math.round((Number(sh.counted) - (opening + t.in - t.out)) * 100) / 100 : null
    };
  }

  var AUDK = 'og_audit_v1', CORRK = 'og_corr_v1';
  function audit() { return read(AUDK, []) || []; }
  function saveAudit(l) { write(AUDK, l); }
  function logAudit(rec) {
    var l = audit();
    l.unshift(Object.assign({ ts: nowISO(), by: (session() || {}).name || '' }, rec));
    saveAudit(l.slice(0, 300));
  }
  function corrections() { return read(CORRK, []) || []; }
  function saveCorrections(l) { write(CORRK, l); }
  function findOp(id) {
    var l = ops();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function isManager() { return ((session() || {}).role) === 'manager'; }
  function opLabelOf(rec) {
    return [opTypeLabel(rec.type), rec.customer || '', egp(rec.amount)].filter(function (x) { return x; }).join(' · ');
  }

  function simBalance(sim, code) {
    var sh = code ? (shifts()[shiftKey(code)] || null) : currentShift();
    var open = sh ? Number(sim === 1 ? sh.vf1 : sh.vf2) || 0 : 0;
    var delta = 0;
    var list = opsOfDay(new Date()).filter(function (o) { return o.type === 'vf' && Number(o.sim) === Number(sim) && (!code || o.employeeCode === code); });
    list.forEach(function (o) { delta += Number(o.simDelta || 0); });
    return { open: open, delta: delta, now: Math.round((open + delta) * 100) / 100 };
  }

  /* ---- عمليات الكاش: الشاشة ---- */
  function renderCashOps(scope) {
    var isMgr = scope === 'manager';
    var list = opsOfDay(new Date());
    if (isMgr) list = ops(); // المدير يشوف الكل، بس المجاميع لليوم
    var today = opsOfDay(new Date());
    var t = opsTotals(today);
    var back = isMgr ? '#/manager' : '#/staff';
    var html = topbar({ right: '<a class="og-iconbtn" href="' + back + '" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">عمليات الكاش</h1><p class="og-sub">' + (isMgr ? 'كل الموظفين' : 'حركتك النهاردة') + ' · ' + fmtDate(nowISO()) + '</p>';
    if (!isMgr) html += '<a class="og-btn og-btn--primary" href="#/staff/op-new" style="margin-bottom:14px">عملية جديدة</a>';
    html += '<div class="og-cash">' +
      '<div class="og-cash-cell"><span>داخل</span><b>' + egp(t.in) + '</b></div>' +
      '<div class="og-cash-cell"><span>خارج</span><b>' + egp(t.out) + '</b></div>' +
      '<div class="og-cash-cell og-cash-cell--net"><span>صافي الحركة</span><b>' + egp(t.net) + '</b></div>' +
      '</div>' +
      '<div class="og-cash-credit">شحن آجل النهاردة: <b>' + egp(t.credit) + '</b> <span>(دين على العملاء، مش حركة كاش ومش داخل في الصافي)</span></div>' +
      '<div class="og-cash-credit">عمولات فودافون كاش النهاردة: <b>' + egp(t.commission) + '</b> <span>(ربح، مش حركة درج)</span></div>';
    var dlt = channelDeltas(today);
    var chLines = channels().filter(function (c) { return dlt[c.id]; }).map(function (c) {
      return '<div class="og-cash-credit">حركة ' + esc(c.name) + ': <b>' + egp(dlt[c.id]) + '</b></div>';
    }).join('');
    if (chLines) html += chLines;
    var sum = shiftSummary();
    html += '<div class="og-expect">' +
      '<div class="og-expect-line"><span>الافتتاحي</span><b>' + egp(sum.opening) + '</b></div>' +
      '<div class="og-expect-line"><span>المتوقع في الدرج</span><b>' + egp(sum.expected) + '</b></div>' +
      '<div class="og-expect-hint">الافتتاحي + داخل − خارج</div>';
    if (!isMgr) {
      html += '<form class="og-expect-form" id="count-form">' +
        '<div class="og-field"><label>عدّ الدرج آخر اليوم</label>' +
        '<input class="og-input" id="ct_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ اللي عدّيته" value="' + (sum.counted != null ? arDigits(sum.counted) : '') + '"></div>' +
        '<button class="og-btn og-btn--ghost og-btn--sm" type="submit">حساب الفرق</button></form>';
    }
    if (sum.counted != null) {
      var dcls = sum.diff === 0 ? 'ok' : (sum.diff > 0 ? 'plus' : 'minus');
      html += '<div class="og-diff og-diff--' + dcls + '"><span>' + (sum.diff === 0 ? 'مطابق' : (sum.diff > 0 ? 'زيادة' : 'عجز')) + '</span><b>' + egp(Math.abs(sum.diff)) + '</b></div>';
    }
    html += '</div>';
    if (!isMgr) {
      html += '<div class="og-ops-actions">' +
        '<a class="og-op-btn" href="#/staff/service"><b>خدمات عامة</b><span>فاتورة كهربا/مياه/غاز أو خدمة حكومية</span></a>' +
        '<a class="og-op-btn" href="#/staff/advance"><b>تحصيل سلفة</b><span>فلوس رجعت من سلفة</span></a>' +
        '<a class="og-op-btn" href="#/staff/cashout"><b>الخارج</b><span>كاش خرج من الدرج بسبب</span></a>' +
        '<a class="og-op-btn" href="#/staff/credit"><b>شحن آجل</b><span>بضاعة بفلوس لسه</span></a>' +
        '<a class="og-op-btn" href="#/staff/settle"><b>تسجيل سداد</b><span>عميل بيدفع اللي عليه</span></a>' +
        '</div>';
    }
    if (!list.length) {
      html += '<div class="og-empty">' + ic('receipt') + 'مفيش عمليات لسه.</div>';
    } else {
      if (isMgr) {
        var byEmp = {};
        today.forEach(function (o) {
          var k = o.employee || 'غير معروف';
          if (!byEmp[k]) byEmp[k] = { in: 0, out: 0, n: 0, code: o.employeeCode || '' };
          if (o.dir === 'out') byEmp[k].out += Number(o.amount || 0);
          else if (o.dir === 'in') byEmp[k].in += Number(o.amount || 0);
          byEmp[k].n++;
        });
        html += '<div class="og-section-title"><h2>كل الموظفين النهاردة</h2></div>';
        Object.keys(byEmp).forEach(function (k) {
          var v = byEmp[k];
          var s2 = shiftSummary(v.code);
          var exp = Math.round((s2.opening + v.in - v.out) * 100) / 100;
          html += '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' + esc(k) + '</b>' +
            '<span class="og-pill og-pill--done">' + v.n + ' عملية</span></div>' +
            '<div class="og-mini"><span>افتتاحي<b>' + egp(s2.opening) + '</b></span>' +
            '<span>داخل<b>' + egp(v.in) + '</b></span>' +
            '<span>خارج<b>' + egp(v.out) + '</b></span></div>' +
            '<div class="og-mini"><span>المتوقع<b>' + egp(exp) + '</b></span>' +
            '<span>الفرق<b>' + (s2.counted != null ? egp(Math.round((s2.counted - exp) * 100) / 100) : '—') + '</b></span></div></div>';
        });
        html += '<div class="og-section-title"><h2>آخر العمليات</h2></div>';
      }
      html += list.slice(0, 60).map(function (o) {
        return '<div class="og-op-row">' +
          '<span class="og-op-badge og-op-badge--' + (o.dir === 'out' ? 'out' : 'in') + '">' + esc(opTypeLabel(o.type)) + '</span>' +
          '<span class="og-op-main"><b>' + esc(o.customer || '') + '</b>' +
          '<span class="og-small og-muted">' + esc(o.service || '') + (isMgr && o.employee ? ' · ' + esc(o.employee) : '') + '</span></span>' +
          '<span class="og-op-amt ' + (o.dir === 'out' ? 'is-out' : o.dir === 'none' ? 'is-credit' : 'is-in') + '">' +
          (o.dir === 'out' ? '-' : o.dir === 'none' ? '' : '+') + egp(o.amount) + '</span>' +
          (o.channel ? '<span class="og-op-ch">' + esc(channelName(o.channel)) + '</span>' : '') +
          '<span class="og-op-time">' + fmtTime(o.ts) + '</span>' +
          '</div>' +
          (isMgr
            ? '<div class="og-op-tools"><button class="og-mini-btn" data-act="op-edit" data-id="' + esc(o.id) + '">تعديل</button>' +
              '<button class="og-mini-btn og-mini-btn--del" data-act="op-del" data-id="' + esc(o.id) + '">حذف</button></div>'
            : '<div class="og-op-tools"><button class="og-mini-btn" data-act="op-fix" data-id="' + esc(o.id) + '">طلب تصحيح</button></div>');
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  /* ---- خدمة عامة ---- */
  function renderServiceOp() {
    var opts = allServices().map(function (x) {
      return '<option value="' + esc(x.key) + '">' + esc(x.label) + '</option>';
    }).join('');
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">خدمات عامة</h1><p class="og-sub">فاتورة أو خدمة حكومية خلصها المحل للعميل.</p>';
    html += '<form class="og-settings" id="service-op-form">';
    html += '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="so_svc">' + opts + '</select></div>';
    html += channelField('so_ch', 'اتعملت من', 'fawry');
    html += '<div class="og-field"><label>اسم العميل (اختياري)</label><input class="og-input" id="so_name" type="text" placeholder="لو حبيت تكتبه"></div>';
    html += '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="so_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>';
    html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="so_note" placeholder="رقم العداد أو أي تفاصيل"></textarea></div>';
    html += '<div class="og-err" id="so_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل العملية</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- بداية الوردية ---- */
  function renderShiftStart() {
    var sh = currentShift();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">بداية الوردية</h1><p class="og-sub">اكتب اللي بتستلمه النهاردة، وده اللي الحركة هتتحسب عليه.</p>';
    html += '<form class="og-settings" id="shift-form">';
    var bal = shiftBalances(sh);
    channels().forEach(function (ch) {
      var v = bal[ch.id];
      html += '<div class="og-field"><label>' + esc(ch.name) + (ch.kind === 'cash' ? ' <span style="color:#C0392B">*</span>' : '') + '</label>' +
        '<input class="og-input" id="shb_' + esc(ch.id) + '" data-ch="' + esc(ch.id) + '" type="text" inputmode="decimal" placeholder="المبلغ بالجنيه" value="' + (v != null ? esc(arDigits(v)) : '') + '"></div>';
    });
    var simsList = payActive('vfcash');
    var cur1 = (sh && sh.sims && sh.sims[0]) || (simsList[0] && simsList[0].n) || '';
    var cur2 = (sh && sh.sims && sh.sims[1]) || (simsList[1] && simsList[1].n) || cur1;
    html += '<div class="og-field"><label>الشريحة الأولى اللي شغال بيها</label><select class="og-select" id="sh_sim1" dir="ltr">' +
      simsList.map(function (x) { return '<option value="' + esc(x.n) + '"' + (x.n === cur1 ? ' selected' : '') + '>' + esc(x.n) + ' — ' + esc(x.label) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="og-field"><label>الشريحة التانية</label><select class="og-select" id="sh_sim2" dir="ltr">' +
      simsList.map(function (x) { return '<option value="' + esc(x.n) + '"' + (x.n === cur2 ? ' selected' : '') + '>' + esc(x.n) + ' — ' + esc(x.label) + '</option>'; }).join('') +
      '</select></div>';
    html += '<div class="og-err" id="sh_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">' + (sh ? 'تحديث الافتتاحي' : 'تسجيل وبدء الوردية') + '</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff">رجوع</a></form>';
    if (sh) {
      var sAt = sh && sh.startedAt ? new Date(sh.startedAt) : null;
      if (sAt && !isNaN(sAt.getTime())) {
        html += '<div class="og-note">' + ic('info') + '<span>الوردية بدأت ' + esc(fmtDateOnly(sh.startedAt)) + ' على ' + esc(fmtTime(sh.startedAt)) + '.</span></div>';
      }
    }
    html += '</div></main>';
    return html;
  }

  /* ---- عملية جديدة: فورم واحد لكل الأنواع ---- */
  var opTypeSel = 'settle';
  var OP_NEW_TYPES = [
    { id: 'settle', label: 'تسجيل سداد' },
    { id: 'service', label: 'خدمات عامة' },
    { id: 'credit', label: 'شحن آجل' },
    { id: 'advance', label: 'تحصيل سلفة' },
    { id: 'cashout', label: 'مصروفات يومية' }
  ];
  function renderUnifiedOp() {
    var t = opTypeSel;
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">عملية جديدة</h1><p class="og-sub">اختار النوع، والباقي بيتغيّر لوحده.</p>';
    html += '<div class="og-typechips">' + OP_NEW_TYPES.map(function (x) {
      return '<button type="button" class="og-typechip' + (x.id === t ? ' is-on' : '') + '" data-act="op-type" data-t="' + x.id + '">' + esc(x.label) + '</button>';
    }).join('') + '</div>';
    html += '<div class="og-note">' + ic('info') + '<span>تحويلات فودافون كاش وإنستاباي (شراء وبيع) بقت في <a href="#/staff/vf">خانة فودافون كاش</a>.</span></div>';
    html += '<form class="og-settings" id="op-new-form" data-type="' + t + '">';
    var noCredit = false;
    if (t === 'settle') {
      var open = openCredits();
      if (!open.length) { noCredit = true; html += '<div class="og-empty">' + ic('check') + 'مفيش آجل مفتوح، مفيش حاجة تتسدد.</div>'; }
      else html += '<div class="og-field"><label>الآجل <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_credit">' +
        open.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.id + '، ' + o.customer.name + '، متبقي ' + egp(creditRemaining(o))) + '</option>'; }).join('') + '</select></div>';
    }
    if (noCredit) {
      html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
      return html;
    }
    if (t === 'credit' || t === 'service') {
      var opts = allServices().map(function (x) { return '<option value="' + esc(x.key) + '">' + esc(x.label) + '</option>'; }).join('');
      html += '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_svc">' + opts + '</select></div>';
    }
    html += channelField('nu_ch', t === 'service' ? 'اتعملت من' : (t === 'cashout' ? 'اتصرف من' : 'اتحصل على إيه'), 'drawer');
    if (t === 'credit') {
      html += '<div class="og-field"><label>اسم العميل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_name" type="text" placeholder="اسم العميل"></div>';
      html += '<div class="og-field"><label>رقم الموبايل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx"></div>';
      html += '<div class="og-field"><label>مين خد الآجل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_who" type="text" value="' + esc((session() || {}).name || '') + '"></div>';
    } else if (t !== 'cashout') {
      html += '<div class="og-field"><label>اسم العميل (اختياري)</label><input class="og-input" id="nu_name" type="text" placeholder="لو حبيت تكتبه"></div>';
    }
    if (t === 'cashout') {
      html += '<div class="og-field"><label>خرج في إيه <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_reason">' +
        CASHOUT_REASONS.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join('') + '</select></div>';
      html += '<div class="og-field"><label>البيان <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_note" type="text" placeholder="مثال: مصروف محل"></div>';
    } else {
      html += '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_amount" type="text" inputmode="decimal" placeholder="المبلغ بالجنيه"></div>';
      if (t === 'service' || t === 'advance') html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="nu_note" placeholder="تفاصيل إضافية"></textarea></div>';
    }
    html += '<div class="og-err" id="nu_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل العملية</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form>';
    html += '</div></main>';
    return html;
  }

  /* ---- تعديل طلب (المدير) ---- */
  function renderOrderEdit(id) {
    var list = orders(), o = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) o = list[i];
    if (!o) return renderMissing();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">تعديل طلب</h1><p class="og-sub">' + codeHTML(o.id) + ' · ' + esc(o.serviceName || '') + '</p>';
    html += '<form class="og-settings" id="order-edit-form" data-id="' + esc(o.id) + '">';
    html += '<div class="og-field"><label>المبلغ</label><input class="og-input" id="or_amount" type="text" inputmode="decimal" value="' + esc(o.amount != null ? arDigits(o.amount) : '') + '"></div>';
    html += '<div class="og-field"><label>اسم العميل</label><input class="og-input" id="or_name" type="text" value="' + esc(o.customer && o.customer.name || '') + '"></div>';
    html += '<div class="og-field"><label>رقم الموبايل</label><input class="og-input" id="or_phone" type="tel" inputmode="numeric" value="' + esc(o.customer && o.customer.phone || '') + '"></div>';
    html += '<div class="og-field"><label>الحالة</label><select class="og-select" id="or_status">' +
      [['new', 'جديد'], ['done', 'تم التنفيذ'], ['cancel', 'ملغي']].map(function (x) {
        return '<option value="' + x[0] + '"' + (o.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
      }).join('') + '</select></div>';
    html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="or_note">' + esc(o.note || '') + '</textarea></div>';
    html += '<div class="og-err" id="or_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">حفظ التعديل</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- أرصدة الخدمات ---- */
  function renderBalances() {
    var isMgr = isManager();
    var html = topbar({ right: '<a class="og-iconbtn" href="' + (isMgr ? '#/manager' : '#/staff') + '" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">أرصدة الخدمات</h1><p class="og-sub">الرصيد الحالي لكل خدمة بعد حركة النهاردة.</p>';
    channels().forEach(function (ch) {
      var b = channelBalance(ch.id, isMgr ? null : (session() || {}).code);
      html += '<div class="og-balrow"><div class="og-balrow-t"><b>' + esc(ch.name) + '</b>' +
        '<span class="og-small og-muted">افتتاحي ' + egp(b.open) + ' · حركة ' + egp(b.delta) + '</span></div>' +
        '<div class="og-balrow-v">' + egp(b.now) + '</div></div>';
    });
    html += '<a class="og-btn og-btn--ghost" href="' + (isMgr ? '#/manager' : '#/staff') + '">رجوع</a>';
    html += '</div></main>';
    return html;
  }

  /* ---- تعديل عملية (المدير) ---- */
  function renderOpEdit(id) {
    var o = findOp(id);
    if (!o) { return renderMissing(); }
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">تعديل عملية</h1><p class="og-sub">' + esc(opTypeLabel(o.type)) + ' · ' + esc(o.customer || '') + '</p>';
    html += '<form class="og-settings" id="op-edit-form" data-id="' + esc(o.id) + '">';
    html += '<div class="og-field"><label>المبلغ</label><input class="og-input" id="oe_amount" type="text" inputmode="decimal" value="' + esc(arDigits(o.amount)) + '"></div>';
    html += '<div class="og-field"><label>الاسم</label><input class="og-input" id="oe_who" type="text" value="' + esc(o.customer || '') + '"></div>';
    html += '<div class="og-field"><label>البيان / الملاحظات</label><textarea class="og-textarea" id="oe_note">' + esc(o.note || '') + '</textarea></div>';
    html += '<div class="og-err" id="oe_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">حفظ التعديل</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- سجل التعديلات وطلبات التصحيح (المدير) ---- */
  function renderAudit() {
    var log = audit(), corr = corrections();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">سجل التعديلات</h1><p class="og-sub">كل تعديل أو حذف على عمليات الكاش.</p>';
    html += '<div class="og-section-title"><h2>طلبات تصحيح من الموظفين</h2></div>';
    if (!corr.length) html += '<div class="og-empty">' + ic('check') + 'مفيش طلبات.</div>';
    corr.slice(0, 30).forEach(function (c) {
      html += '<div class="og-op-row"><span class="og-op-badge">' + (c.status === 'done' ? 'تم' : 'مفتوح') + '</span>' +
        '<span class="og-op-main"><b>' + esc(c.opLabel || c.opId) + '</b><span class="og-small og-muted">' + esc(c.text || '') + ' · ' + esc(c.by || '') + '</span></span>' +
        (c.status === 'done' ? '' : '<button class="og-mini-btn" data-act="corr-done" data-id="' + esc(c.id) + '">تم</button>') + '</div>';
    });
    html += '<div class="og-section-title"><h2>السجل</h2></div>';
    if (!log.length) html += '<div class="og-empty">' + ic('receipt') + 'مفيش تعديلات.</div>';
    log.slice(0, 60).forEach(function (a) {
      html += '<div class="og-op-row"><span class="og-op-badge">' + (a.action === 'delete' ? 'حذف' : 'تعديل') + '</span>' +
        '<span class="og-op-main"><b>' + esc(a.label || a.opId) + '</b><span class="og-small og-muted">' + esc(a.by || '') + ' · ' + esc(fmtDate(a.ts)) + '</span></span></div>';
      if (a.before !== undefined) {
        html += '<div class="og-small og-muted" style="margin:-4px 0 10px 12px">قبل: ' + esc(a.before) + ' ← بعد: ' + esc(a.after) + '</div>';
      }
    });
    html += '</div></main>';
    return html;
  }

  /* ---- طلب تصحيح (الموظف) ---- */
  function renderFixRequest(id) {
    var o = findOp(id);
    if (!o) return renderMissing();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">طلب تصحيح</h1><p class="og-sub">' + esc(opTypeLabel(o.type)) + ' · ' + esc(o.customer || '') + ' · ' + egp(o.amount) + '</p>';
    html += '<form class="og-settings" id="fix-form" data-id="' + esc(o.id) + '">';
    html += '<div class="og-field"><label>التصحيح المطلوب</label><textarea class="og-textarea" id="fx_text" placeholder="مثال: المبلغ الصح ٣٠٠ مش ٣٥٠"></textarea></div>';
    html += '<div class="og-err" id="fx_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">إرسال الطلب للمدير</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- فودافون كاش / إنستاباي: شراء وبيع ---- */
  var vfState = { method: 'vfcash', dir: 'buy' };
  function walletChannels(method) {
    return channels().filter(function (c) {
      if (c.kind !== 'wallet') return false;
      return method === 'instapay' ? c.id === 'ip1' : c.id !== 'ip1';
    });
  }
  function renderVf() {
    var vfM = vfState.method, vfBuy = vfState.dir === 'buy';
    var wallets = walletChannels(vfM);
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">فودافون كاش وإنستاباي</h1><p class="og-sub">شراء وبيع. المحفظة بتتحرك على خانتها، والكاش اللي بيتحرك بيتسجل على الدرج في نفس العملية.</p>';
    html += '<div class="og-sim-bal">' + wallets.map(function (c) {
      return '<span>' + esc(c.name) + '<b>' + egp(channelBalance(c.id).now) + '</b></span>';
    }).join('') + '</div>';
    html += '<div class="og-field"><label>المحفظة <span style="color:#C0392B">*</span></label><div class="og-typechips">' +
      '<button type="button" class="og-typechip' + (vfM === 'vfcash' ? ' is-on' : '') + '" data-act="vf-method" data-m="vfcash">فودافون كاش</button>' +
      '<button type="button" class="og-typechip' + (vfM === 'instapay' ? ' is-on' : '') + '" data-act="vf-method" data-m="instapay">إنستاباي</button>' +
      '</div></div>';
    html += '<div class="og-field"><label>نوع العملية <span style="color:#C0392B">*</span></label><div class="og-typechips">' +
      '<button type="button" class="og-typechip' + (vfBuy ? ' is-on' : '') + '" data-act="vf-dir" data-d="buy">شراء</button>' +
      '<button type="button" class="og-typechip' + (!vfBuy ? ' is-on' : '') + '" data-act="vf-dir" data-d="sell">بيع</button>' +
      '</div>' +
      '<div class="og-hint">' + (vfBuy
        ? 'شراء: العميل يحوّل لنا الرصيد، وإحنا بنديله كاش. المحفظة تزيد، والدرج ينقص بالمبلغ ناقص العمولة.'
        : 'بيع: العميل يدينا كاش، وإحنا بنحوّل له رصيد. المحفظة تنقص، والدرج يزيد بالمبلغ زائد العمولة.') + '</div></div>';
    html += '<form class="og-settings" id="vf-form" data-m="' + vfM + '" data-d="' + vfState.dir + '">';
    if (wallets.length > 1) {
      html += '<div class="og-field"><label>الشريحة <span style="color:#C0392B">*</span></label><select class="og-select" id="vf_sim">' +
        wallets.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select></div>';
    } else {
      html += '<input type="hidden" id="vf_sim" value="' + esc(wallets[0] ? wallets[0].id : 'ip1') + '">';
    }
    html += '<div class="og-field"><label>اسم العميل</label><input class="og-input" id="vf_who" type="text" placeholder="اسم العميل"></div>';
    html += '<div class="og-field"><label>مبلغ التحويل <span style="color:#C0392B">*</span></label><input class="og-input" id="vf_amount" type="text" inputmode="decimal" placeholder="مثال: ١٠٠٠"></div>';
    html += '<div class="og-field"><label>العمولة</label><input class="og-input" id="vf_fee" type="text" inputmode="decimal" placeholder="مثال: ١٠"></div>';
    html += '<div class="og-calc" id="vf_calc">المحفظة: — · الدرج: —</div>';
    html += '<div class="og-err" id="vf_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل التحويل</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- الخارج من الدرج ---- */
  function renderCashOut() {
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">الخارج</h1><p class="og-sub">كاش خرج من الدرج. لازم تكتب خرج في إيه.</p>';
    html += '<form class="og-settings" id="cashout-form">';
    html += '<div class="og-field"><label>خرج في إيه <span style="color:#C0392B">*</span></label>' +
      '<select class="og-select" id="co_reason">' + CASHOUT_REASONS.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join('') + '</select></div>';
    html += '<div class="og-field"><label>البيان <span style="color:#C0392B">*</span></label><input class="og-input" id="co_note" type="text" placeholder="مثال: عميل بعت ٥٠٠ فودافون كاش واديت له كاش"></div>';
    html += '<div class="og-field"><label>اسم العميل أو الشخص</label><input class="og-input" id="co_who" type="text" placeholder="اختياري"></div>';
    html += channelField('co_ch', 'اتصرف من', 'drawer');
    html += '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="co_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>';
    html += '<div class="og-err" id="co_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل الخارج</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- تحصيل سلفة ---- */
  function renderAdvanceOp() {
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">تحصيل سلفة</h1><p class="og-sub">فلوس كانت طلعت سلفة ورجعت تاني.</p>';
    html += '<form class="og-settings" id="advance-op-form">';
    html += '<div class="og-field"><label>اسم الشخص (اختياري)</label><input class="og-input" id="ad_name" type="text" placeholder="اسم اللي رجّع السلفة"></div>';
    html += channelField('ad_ch', 'اتحصلت على إيه', 'drawer');
    html += '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="ad_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>';
    html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="ad_note" placeholder="أي تفاصيل"></textarea></div>';
    html += '<div class="og-err" id="ad_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل التحصيل</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>';
    return html;
  }

  /* ---- staff/manager: سداد ---- */
  function renderSettle() {
    var open = openCredits();
    var closed = creditOrders().filter(function (o) { return !!o.settledAt; }).slice(0, 8);
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">تسجيل سداد</h1><p class="og-sub">عميل جه يدفع اللي عليه، سجّل المبلغ ويتقفل الآجل.</p>';
    if (!open.length) {
      html += '<div class="og-empty">' + ic('check') + 'مفيش آجل مفتوح.</div>';
    } else {
      html += '<form class="og-settings" id="settle-form">';
      html += '<div class="og-field"><label>الآجل <span style="color:#C0392B">*</span></label><select class="og-select" id="st_credit">' +
        open.map(function (o) {
          return '<option value="' + esc(o.id) + '">' + esc(o.id + '، ' + o.customer.name + '، متبقي ' + egp(creditRemaining(o))) + '</option>';
        }).join('') + '</select></div>';
      html += channelField('se_ch', 'اتحصل على إيه', 'drawer');
      var allNums = payNumbers().vfcash.concat(payNumbers().instapay).filter(function (x) { return x.on !== false; });
      html += '<div class="og-field"><label>الرقم اللي استلم عليه (اختياري)</label><select class="og-select" id="se_num">' +
        '<option value="">بدون تحديد</option>' +
        allNums.map(function (x) {
          return '<option value="' + esc(x.n) + '">' + esc(x.n + (x.emp ? ' — ' + x.emp : '') + (x.device ? ' · ' + x.device : '')) + '</option>';
        }).join('') + '</select></div>';
    html += '<div class="og-field"><label>المبلغ المدفوع <span style="color:#C0392B">*</span></label><input class="og-input" id="st_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ"></div>';
      html += '<div class="og-field"><label>اسم اللي سدّد (اختياري)</label><input class="og-input" id="st_by" type="text" placeholder="سيبه فاضي وهيتحسب باسم العميل"></div>';
      html += '<div class="og-err" id="st_err" hidden></div>';
      html += '<button class="og-btn og-btn--primary" type="submit">تسجيل السداد</button></form>';
    }
    if (closed.length) {
      html += '<div class="og-section-title"><h2>آجل اتقفل</h2></div>';
      html += closed.map(function (o) {
        return '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' + esc(o.customer.name) + '</b>' +
          '<span class="og-pill og-pill--done">مسدد</span></div>' +
          '<div class="og-small og-muted">' + codeHTML(o.id) + ' · ' + egp(o.amount) + ' · ' + fmtDateHTML(o.settledAt) + '</div></div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  /* ---- manager: عهدة ---- */
  function renderHandoverForm() {
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">تسليم نقد للمحل</h1><p class="og-sub">اكتب المبلغ اللي سايبه والتفصيل، المسؤول يأكد الاستلام.</p>';
    html += '<form class="og-settings" id="handover-form">';
    html += '<div class="og-field"><label>المبلغ الإجمالي <span style="color:#C0392B">*</span></label><input class="og-input" id="hv_total" type="text" inputmode="decimal" min="0" step="0.5" placeholder="مثال: 5000"></div>';
    html += '<div class="og-field"><label>التفصيل (عدد الأوراق)</label><div class="og-hv-grid">' +
      [['n200', '200'], ['n100', '100'], ['n50', '50'], ['n20', '20'], ['n10', '10'], ['n5', '5']].map(function (d) {
        return '<label class="og-hv-cell"><span>فئة ' + d[1] + '</span><input class="og-input" id="hv_' + d[0] + '" type="number" inputmode="numeric" min="0" step="1" data-hv="' + d[0] + '" placeholder="0"></label>';
      }).join('') + '</div></div>';
    html += '<div class="og-field"><label>الفضة (جنيه)</label><input class="og-input" id="hv_coins" type="text" inputmode="decimal" min="0" step="0.5" data-hv="coins" placeholder="مثال: 30"></div>';
    html += '<div class="og-total" style="background:#F1F5F0;color:#021E18"><span style="color:#5C6B64">مجموع التفصيل</span><b id="hv_sum">0 ج.م</b></div>';
    html += '<div class="og-small og-muted" id="hv_diff" style="margin-top:6px"></div>';
    html += '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="hv_note" placeholder="أي تفاصيل"></textarea></div>';
    html += '<div class="og-err" id="hv_err" hidden></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تسجيل التسليم</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager">رجوع</a></form></div></main>';
    return html;
  }

  function hvTotals() {
    function v(id) { var e = document.getElementById(id); return e ? Number(e.value || 0) : 0; }
    var notes = v('hv_n200') * 200 + v('hv_n100') * 100 + v('hv_n50') * 50 + v('hv_n20') * 20 + v('hv_n10') * 10 + v('hv_n5') * 5;
    var coins = v('hv_coins');
    return { notes: notes, coins: coins, sum: Math.round((notes + coins) * 100) / 100, total: v('hv_total') };
  }
  function updateHvSum() {
    var t = hvTotals();
    var sumEl = document.getElementById('hv_sum');
    if (sumEl) sumEl.textContent = egp(t.sum);
    var d = document.getElementById('hv_diff');
    if (d) {
      if (!t.total) d.textContent = '';
      else {
        var diff = Math.round((t.total - t.sum) * 100) / 100;
        d.textContent = diff === 0 ? 'التفصيل مطابق للإجمالي ✓' : 'الفرق بين الإجمالي والتفصيل: ' + egp(diff);
        d.style.color = diff === 0 ? '#0F7A46' : '#C0392B';
      }
    }
  }

  /* ---- supervisor + manager: العهد ---- */
  function renderHandovers() {
    var list = handovers().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    var role = (session() || {}).role;
    var confirmed = list.filter(function (h) { return h.status === 'confirmed'; });
    var total = confirmed.reduce(function (a, h) { return a + Number(h.total || 0); }, 0);
    var html = topbar({ right: '<a class="og-iconbtn" href="#/' + (role === 'manager' ? 'manager' : 'supervisor') + '" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">العهد النقدية</h1><p class="og-sub">المبالغ اللي المدير سلّمها للمحل.</p>';
    html += '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="og-stat"><span>مستلم ومؤكد</span><b style="font-size:17px">' + egp(total) + '</b></div>' +
      '<div class="og-stat"><span>في انتظار التأكيد</span><b>' + list.filter(function (h) { return h.status !== 'confirmed'; }).length + '</b></div></div>';
    if (!list.length) html += '<div class="og-empty">' + ic('orders') + 'مفيش تسليمات نقد لسه.</div>';
    else html += list.map(function (h) {
      var b = h.breakdown || {};
      var parts = [];
      if (b.n200) parts.push('٢٠٠×' + b.n200);
      if (b.n100) parts.push('١٠٠×' + b.n100);
      if (b.n50) parts.push('٥٠×' + b.n50);
      if (b.n20) parts.push('٢٠×' + b.n20);
      if (b.n10) parts.push('١٠×' + b.n10);
      if (b.n5) parts.push('٥×' + b.n5);
      if (b.coins) parts.push('فضة ' + egp(b.coins));
      var ok = h.status === 'confirmed';
      return '<div class="og-order-admin">' +
        '<div class="og-order-top"><div><b>' + egp(h.total) + '</b>' +
        '<div class="og-small og-muted">' + esc(h.id) + ' · ' + fmtDateHTML(h.ts) + '</div></div>' +
        '<span class="og-pill ' + (ok ? 'og-pill--done' : 'og-pill--new') + '">' + (ok ? 'مستلم' : 'مستني تأكيد') + '</span></div>' +
        (parts.length ? '<div class="og-small" style="margin-top:6px">التفصيل: ' + esc(parts.join(' · ')) + '</div>' : '') +
        (h.note ? '<div class="og-small og-muted" style="margin-top:4px">' + esc(h.note) + '</div>' : '') +
        (ok ? '<div class="og-small og-muted" style="margin-top:6px">أكّد الاستلام: ' + esc(h.confirmedBy || '') + ' · ' + fmtDateHTML(h.confirmedAt) + '</div>'
            : '<div class="og-status-btns"><button class="og-chip" data-act="confirm-handover" data-id="' + esc(h.id) + '">تأكيد الاستلام</button></div>') +
        '</div>';
    }).join('');
    html += '</div></main>';
    return html;
  }

  /* ---- supervisor + manager: أرصدة الماكينات ---- */
  function renderMachines() {
    var role = (session() || {}).role;
    var list = machines();
    var logs = mlog().slice(0, 8);
    var html = topbar({ right: '<a class="og-iconbtn" href="#/' + (role === 'manager' ? 'manager' : 'supervisor') + '" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">أرصدة الماكينات</h1><p class="og-sub">سجّل الرصيد الحالي لكل ماكينة، بيتحفظ في السجل.</p>';
    html += list.map(function (m) {
      return '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' + esc(m.name) + '</b>' +
        '<b style="font-size:16px">' + egp(m.balance) + '</b></div>' +
        '<div class="og-small og-muted">' + (m.updatedAt ? 'آخر تحديث ' + fmtDateHTML(m.updatedAt) + '، ' + esc(m.updatedBy || '') : 'لسه ما اتسجلش') + '</div></div>';
    }).join('');
    html += '<form class="og-settings" id="machine-form" style="margin-top:16px">';
    html += '<div class="og-field"><label>الماكينة</label><select class="og-select" id="mc_id">' +
      list.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('') + '</select></div>';
    html += '<div class="og-field"><label>الرصيد الحالي (ج.م)</label><input class="og-input" id="mc_bal" type="text" inputmode="decimal" min="0" step="0.5" placeholder="الرصيد"></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">تحديث الرصيد</button></form>';
    if (logs.length) {
      html += '<div class="og-section-title"><h2>آخر التحديثات</h2></div>' +
        logs.map(function (l) {
          return '<div class="og-small og-muted" style="padding:6px 0;border-bottom:1px dashed #EDF1EC">' +
            esc(l.name) + ' → ' + egp(l.balance) + ' · ' + fmtDateHTML(l.ts) + ' · ' + esc(l.by || '') + '</div>';
        }).join('');
    }
    html += '</div></main>';
    return html;
  }

  /* ---- manager: الحسابات بند بند ---- */
  function renderAccounts() {
    var list = orders();
    var buckets = {};
    function bucket(name) {
      if (!buckets[name]) buckets[name] = { name: name, cash: 0, credit: 0, settled: 0, open: 0 };
      return buckets[name];
    }
    list.forEach(function (o) {
      if (o.status === 'cancel') return;
      var b = bucket(o.catTitle || 'أخرى');
      if (o.paid === false) {
        b.credit += Number(o.amount || 0);
        var paid = paidOnCredit(o);
        b.settled += paid;
        b.open += creditRemaining(o);
        b.cash += paid;
      } else {
        b.cash += Number(o.total != null ? o.total : (o.amount || 0));
      }
    });
    var rows = Object.keys(buckets).map(function (k) { return buckets[k]; });
    var tCash = rows.reduce(function (a, b) { return a + b.cash; }, 0);
    var tOpen = rows.reduce(function (a, b) { return a + b.open; }, 0);
    var tCredit = rows.reduce(function (a, b) { return a + b.credit; }, 0);
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">الحسابات</h1><p class="og-sub">كل مبلغ داخل متصنّف ببنده، كاش، آجل، والمتبقي على العملاء.</p>';
    html += '<div class="og-stats">' +
      '<div class="og-stat"><span>كاش داخل</span><b style="font-size:17px">' + egp(tCash) + '</b></div>' +
      '<div class="og-stat"><span>آجل اتسجل</span><b style="font-size:17px">' + egp(tCredit) + '</b></div>' +
      '<div class="og-stat"><span>آجل مفتوح</span><b style="font-size:17px">' + egp(tOpen) + '</b></div>' +
      '<div class="og-stat"><span>عدد الطلبات</span><b>' + list.filter(function (o) { return o.status !== 'cancel'; }).length + '</b></div>' +
      '</div>';
    if (!rows.length) html += '<div class="og-empty">' + ic('orders') + 'مفيش حركة لسه.</div>';
    else {
      html += '<div class="og-card og-pad" style="overflow-x:auto"><table class="og-table"><thead><tr>' +
        '<th>البند</th><th>كاش</th><th>آجل</th><th>متبقي على العميل</th></tr></thead><tbody>' +
        rows.map(function (b) {
          return '<tr><td>' + esc(b.name) + '</td><td>' + egp(b.cash) + '</td><td>' + egp(b.credit) + '</td><td>' + egp(b.open) + '</td></tr>';
        }).join('') +
        '</tbody><tfoot><tr><td><b>الإجمالي</b></td><td><b>' + egp(tCash) + '</b></td><td><b>' + egp(tCredit) + '</b></td><td><b>' + egp(tOpen) + '</b></td></tr></tfoot></table></div>';
    }
    html += '<div class="og-note">' + ic('info') + '<span>العمولة مش محسوبة هنا، دي هامش المحل. الأرقام دي للمبالغ اللي دخلت أو اتسجلت آجل.</span></div>';
    html += '</div></main>';
    return html;
  }

  /* ---- supervisor home ---- */
  function renderSupervisorHome() {
    var ses = session() || {};
    var hs = handovers();
    var pending = hs.filter(function (h) { return h.status !== 'confirmed'; });
    var confirmed = hs.filter(function (h) { return h.status === 'confirmed'; });
    var total = confirmed.reduce(function (a, h) { return a + Number(h.total || 0); }, 0);
    var open = openCredits();
    var openTotal = open.reduce(function (a, o) { return a + creditRemaining(o); }, 0);
    var html = topbar({ right: '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' + ic('user') + '</button>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">المسؤول</h1><p class="og-sub">أهلاً ' + esc(ses.name || '') + '، العهد والماكينات تحت إيدك.</p>';
    html += '<div class="og-stats">' +
      '<div class="og-stat"><span>عهد مستلمة</span><b style="font-size:17px">' + egp(total) + '</b></div>' +
      '<div class="og-stat"><span>مستني تأكيد</span><b>' + pending.length + '</b></div>' +
      '<div class="og-stat"><span>آجل مفتوح</span><b style="font-size:17px">' + egp(openTotal) + '</b></div>' +
      '<div class="og-stat"><span>طلبات جديدة</span><b>' + orders().filter(function (o) { return o.status === 'new'; }).length + '</b></div></div>';
    html += '<div class="og-navtiles">' +
      '<a class="og-tile" href="#/handovers"><span class="og-tile-ic">' + ic('receipt') + '</span><span><b>العهد النقدية</b><span>' + (pending.length ? pending.length + ' مستني تأكيد' : 'كلها مؤكدة') + '</span></span></a>' +
      '<a class="og-tile" href="#/machines"><span class="og-tile-ic">' + ic('bolt') + '</span><span><b>أرصدة الماكينات</b><span>' + machines().length + ' ماكينة</span></span></a>' +
      '<a class="og-tile" href="#/staff"><span class="og-tile-ic">' + ic('orders') + '</span><span><b>طلبات العملاء</b><span>متابعة التنفيذ</span></span></a>' +
      '</div>';
    if (pending.length) {
      html += '<div class="og-section-title"><h2>تسليمات مستنية تأكيدك</h2></div>';
      html += pending.map(function (h) {
        return '<div class="og-order-admin"><div class="og-order-top"><b>' + egp(h.total) + '</b>' +
          '<span class="og-pill og-pill--new">مستني تأكيد</span></div>' +
          '<div class="og-small og-muted">' + fmtDateHTML(h.ts) + '</div>' +
          '<div class="og-status-btns"><button class="og-chip" data-act="confirm-handover" data-id="' + esc(h.id) + '">تأكيد الاستلام</button></div></div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  /* ---------------- router ---------------- */
  /* ---------------- المصحف: تلاوة الشيخ مشاري راشد العفاسي ---------------- */
  var QK = 'og_quran_v1';
  var Q = { audio: null, pre: null, playing: false, blocked: false, err: false, alt: false, armed: false, buffering: false, autoResumes: 0 };
  function quranCfg() { return read(QK, null) || { surah: 1, on: true }; }
  function quranSave(patch) { write(QK, Object.assign(quranCfg(), patch)); }
  function surahs() { return (window.OG_SURAHS || []); }
  function surahName(n) {
    var l = surahs();
    for (var i = 0; i < l.length; i++) if (l[i].n === Number(n)) return l[i].name;
    return '';
  }
  function surahMeta(n) {
    var l = surahs();
    for (var i = 0; i < l.length; i++) if (Number(l[i].n) === Number(n)) return l[i];
    return l[0] || { n: 1, name: 'الفاتحة', ayat: 7 };
  }
  function ayahCount(n) { return Number(surahMeta(n).ayat) || 7; }
  function quranGlobal(s, a) {
    var l = surahs(), t = 0;
    for (var i = 0; i < l.length; i++) { if (Number(l[i].n) === Number(s)) break; t += Number(l[i].ayat || 0); }
    return t + Number(a);
  }
  function ayahUrl(s, a, alt) {
    if (alt) return 'https://everyayah.com/data/Alafasy_128kbps/' + ('00' + Number(s)).slice(-3) + ('00' + Number(a)).slice(-3) + '.mp3';
    return 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + quranGlobal(s, a) + '.mp3';
  }
  function nextPos(s, a) {
    s = Number(s) || 1; a = Number(a) + 1;
    if (a > ayahCount(s)) { s = s + 1; a = 1; }
    if (s > 114) { s = 1; a = 1; }
    return { s: s, a: a };
  }
  function quranNewAudio(id) {
    var a = document.createElement('audio');
    a.id = id;
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.addEventListener('ended', function () { if (a === Q.audio) onAyahEnd(); });
    a.addEventListener('play', function () { if (a !== Q.audio) return; Q.playing = true; Q.blocked = false; Q.err = false; Q.buffering = false; quranPaint(); });
    a.addEventListener('playing', function () { if (a !== Q.audio) return; Q.buffering = false; quranPaint(); });
    a.addEventListener('waiting', function () { if (a !== Q.audio) return; Q.buffering = true; quranPaint(); });
    a.addEventListener('stalled', function () { if (a !== Q.audio) return; Q.buffering = true; quranPaint(); });
    a.addEventListener('pause', function () {
      if (a !== Q.audio) return;
      Q.playing = false;
      var sinceUser = Date.now() - (Q.userToggleAt || 0);
      if (!a.ended && a.currentTime > 0.3 && sinceUser > 1500 && (Q.autoResumes || 0) < 2) {
        Q.autoResumes = (Q.autoResumes || 0) + 1;
        setTimeout(function () { if (a.paused && !a.ended && a === Q.audio) { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } }, 250);
      }
      quranPaint();
    });
    a.addEventListener('timeupdate', function () { if (a === Q.audio) quranTick(); });
    a.addEventListener('error', function () { if (a === Q.audio) quranFail(); });
    document.body.appendChild(a);
    return a;
  }
  function quranEnsure() {
    if (!Q.audio) Q.audio = quranNewAudio('og-quran-audio');
    if (!Q.pre) { Q.pre = quranNewAudio('og-quran-pre'); Q.pre.volume = 0; }
    return Q.audio;
  }
  function quranPreload(s, a) {
    if (!Q.pre) return;
    var n = nextPos(s, a);
    Q.pre.src = ayahUrl(n.s, n.a, false);
    try { Q.pre.load(); } catch (e) {}
  }
  function quranLoadAyah(s, a, autoplay) {
    quranEnsure();
    s = Number(s) || 1; a = Number(a) || 1;
    if (a > ayahCount(s)) { s = s + 1; a = 1; }
    if (s > 114) { s = 1; a = 1; }
    Q.alt = false; Q.err = false; Q.buffering = false;
    Q.audio.src = ayahUrl(s, a, false);
    quranSave({ surah: s, ayah: a });
    quranPreload(s, a);
    if (autoplay) quranPlay();
    quranPaint();
  }
  function quranLoad(n, autoplay) { quranLoadAyah(n, 1, autoplay); }
  function onAyahEnd() {
    var c = quranCfg();
    var n = nextPos(Number(c.surah) || 1, Number(c.ayah) || 1);
    quranLoadAyah(n.s, n.a, true);
  }
  function quranPlay() {
    quranEnsure();
    var c = quranCfg();
    var s = Number(c.surah) || 1, a = Number(c.ayah) || 1;
    var want = ayahUrl(s, a, false);
    if (Q.audio.getAttribute('src') !== want) Q.audio.src = want;
    Q.startedAt = Date.now();
    var pr = Q.audio.play();
    if (pr && pr.catch) pr.catch(function () { Q.blocked = true; quranPaint(); });
    quranPreload(s, a);
  }
  function quranPause() { if (Q.audio) Q.audio.pause(); if (Q.pre) Q.pre.pause(); }
  function quranNext() {
    var c = quranCfg();
    var n = (Number(c.surah) || 1) + 1;
    if (n > 114) n = 1;
    quranLoadAyah(n, 1, true);
  }
  function quranFail() {
    var c = quranCfg();
    var s = Number(c.surah) || 1, a = Number(c.ayah) || 1;
    if (!Q.alt) {
      Q.alt = true;
      var pos = Q.audio.currentTime || 0;
      Q.audio.src = ayahUrl(s, a, true);
      try { if (pos > 0.3) Q.audio.currentTime = pos; } catch (e) {}
      var pr = Q.audio.play();
      if (pr && pr.catch) pr.catch(function () { Q.blocked = true; });
      quranPaint();
    } else {
      Q.err = true; Q.playing = false; Q.buffering = false; quranPaint();
    }
  }
  function quranToggle() {
    Q.userToggleAt = Date.now();
    Q.autoResumes = 0;
    var a = Q.audio;
    var startedRecently = Q.startedAt && (Date.now() - Q.startedAt < 900);
    var reallyPlaying = a && !a.paused && !a.ended;
    if (reallyPlaying || startedRecently) { if (reallyPlaying) quranPause(); return; }
    quranPlay();
  }
  function quranArm() {
    if (Q.armed) return;
    Q.armed = true;
    var disarm = function () {
      document.removeEventListener('pointerdown', once, true);
      document.removeEventListener('keydown', once, true);
      document.removeEventListener('touchstart', once, true);
      Q.armed = false;
    };
    var once = function (ev) {
      var t = ev && ev.target;
      var onToggle = t && t.closest && t.closest('[data-act="q-toggle"]');
      disarm();
      if (onToggle) return;
      if (quranCfg().on !== false) quranPlay();
    };
    document.addEventListener('pointerdown', once, true);
    document.addEventListener('keydown', once, true);
    document.addEventListener('touchstart', once, true);
  }
  function quranBar() {
    if (document.getElementById('og-quran-bar')) { quranPaint(); return; }
    var bar = document.createElement('span');
    bar.id = 'og-quran-bar';
    bar.className = 'og-qbar';
    document.body.appendChild(bar);
    quranPaint();
  }
  function quranPaint() {
    var bar = document.getElementById('og-quran-bar');
    if (!bar) return;
    var c = quranCfg();
    var n = Number(c.surah) || 1, ay = Number(c.ayah) || 1;
    var txt;
    if (Q.err) txt = 'تعذّر التشغيل';
    else if (Q.blocked) txt = 'دوس تشغيل';
    else if (Q.buffering) txt = 'بيحمّل… ' + surahName(n);
    else txt = surahName(n) + ' · آية ' + arDigits(ay);
    var a = Q.audio;
    var cur = a ? (a.currentTime || 0) : 0, dur = a ? (a.duration || 0) : 0;
    var pct = dur ? Math.min(100, Math.round(cur / dur * 100)) : 0;
    var timeTxt = (Q.playing || cur > 0) ? (fmtDur(cur) + ' / ' + fmtDur(dur)) : '';
    bar.innerHTML =
      '<button class="og-qbar-btn' + (Q.playing ? ' is-on' : '') + '" data-act="q-toggle" aria-label="تشغيل/إيقاف">' +
        (Q.playing ? ic('pause') : ic('play')) + '</button>' +
      '<a class="og-qbar-mid" href="#/quran"><span class="og-qbar-t">' + esc(txt) + '</span>' +
      '<span class="og-qbar-s">' + (timeTxt ? timeTxt : 'القرآن') + '</span>' +
      '<span class="og-qbar-prog"><i style="width:' + pct + '%"></i></span></a>';
  }
  function quranTick() {
    var bar = document.getElementById('og-quran-bar');
    if (!bar) return;
    var a = Q.audio;
    if (!a) return;
    var cur = a.currentTime || 0, dur = a.duration || 0;
    var i = bar.querySelector('.og-qbar-prog i');
    if (i && dur) i.style.width = Math.min(100, (cur / dur * 100)) + '%';
    var sm = bar.querySelector('.og-qbar-s');
    if (sm && dur) sm.textContent = fmtDur(cur) + ' / ' + fmtDur(dur);
  }
  function renderQuran() {
    var cur = Number(quranCfg().surah) || 1;
    var list = surahs();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">المصحف</h1><p class="og-sub">تلاوة كاملة بصوت الشيخ مشاري راشد العفاسي.</p>';
    html += '<div class="og-qnow">' +
      '<div class="og-qnow-t">سورة ' + esc(surahName(cur)) + ' <span class="og-qnow-n">(' + arDigits(cur) + ')</span></div>' +
      '<div class="og-qnow-a">' + (Q.playing ? 'شغّال' : 'واقف') + ' · آية ' + arDigits(Number(quranCfg().ayah) || 1) + ' من ' + arDigits(ayahCount(cur)) + '</div>' +
      '<div class="og-qnow-btns">' +
      '<button class="og-btn og-btn--primary og-btn--sm" data-act="q-toggle">' + (Q.playing ? 'إيقاف' : 'تشغيل') + '</button>' +
      '<button class="og-btn og-btn--ghost og-btn--sm" data-act="q-next">السورة اللي بعدها</button>' +
      '</div></div>';
    html += '<div class="og-field"><input class="og-input" id="qs" type="search" placeholder="دوّر على سورة…" autocomplete="off"></div>';
    html += '<div class="og-qlist" id="og-qlist">';
    list.forEach(function (s) {
      html += '<button class="og-qrow' + (s.n === cur ? ' is-on' : '') + '" data-act="q-pick" data-n="' + s.n + '">' +
        '<span class="og-qrow-n">' + arDigits(s.n) + '</span><span class="og-qrow-t">' + esc(s.name) + '</span></button>';
    });
    html += '</div></div></main>';
    return html;
  }

  var appEl = document.getElementById('app');
  var homeQuery = '';

  function currentParts() {
    return (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  }

  function render() {
    var parts = currentParts();
    var view = parts[0] || 'home';
    var ses = session();
    var role = ses ? (ses.role || 'customer') : null;
    var html;
    if (view === 'reset') {
      html = (role === 'manager' || role === 'staff' || role === 'supervisor') ? renderReset() : renderGate();
    } else if (view === 'quran') {
      html = renderQuran();
    } else if (view === 'manager' || view === 'admin') {
      if (role !== 'manager') {
        html = (parts[1] === 'setpass' && pendingManagerCode) ? renderManagerSetPass() : renderManagerLogin();
      } else if (parts[1] === 'employees') html = renderEmployees();
      else if (parts[1] === 'ops') html = renderCashOps('manager');
      else if (parts[1] === 'op') html = renderOpEdit(parts[2]);
      else if (parts[1] === 'audit') html = renderAudit();
      else if (parts[1] === 'disputes') html = renderDisputes();
      else if (parts[1] === 'paynumbers') html = renderPayNumbers();
      else if (parts[1] === 'payments') html = renderPayClaims();
      else if (parts[1] === 'order') html = renderOrderEdit(parts[2]);
      else if (parts[1] === 'balances') html = renderBalances();
      else if (parts[1] === 'settings') html = renderManagerSettings();
      else if (parts[1] === 'accounts') html = renderAccounts();
      else if (parts[1] === 'notifs') html = renderManagerNotifs();
      else if (parts[1] === 'orders') html = renderOrdersBoard();
      else if (parts[1] === 'ord') html = renderOrderDetail(parts[2]);
      else if (parts[1] === 'debts') html = renderManagerDebts();
      else if (parts[1] === 'link') html = renderLinkCustomer();
      else if (parts[1] === 'merge') html = renderMergeCodes();
      else if (parts[1] === 'handover') html = renderHandoverForm();
      else html = renderManagerHome();
    } else if (view === 'supervisor') {
      if (role !== 'supervisor' && role !== 'manager') html = renderEmpLogin('supervisor');
      else html = renderSupervisorHome();
    } else if (view === 'handovers') {
      if (role !== 'supervisor' && role !== 'manager') html = renderEmpLogin('supervisor');
      else html = renderHandovers();
    } else if (view === 'machines') {
      if (role !== 'supervisor' && role !== 'manager') html = renderEmpLogin('supervisor');
      else html = renderMachines();
    } else if (view === 'staff') {
      if (role !== 'staff' && role !== 'manager' && role !== 'supervisor') html = renderEmpLogin('staff');
      else if (parts[1] === 'credit') html = renderCreditForm();
      else if (parts[1] === 'settle') html = renderSettle();
      else if (parts[1] === 'ops') html = renderCashOps('staff');
      else if (parts[1] === 'service') html = renderServiceOp();
      else if (parts[1] === 'advance') html = renderAdvanceOp();
      else if (parts[1] === 'cashout') html = renderCashOut();
      else if (parts[1] === 'vf') html = renderVf();
      else if (parts[1] === 'fix') html = renderFixRequest(parts[2]);
      else if (parts[1] === 'balances') html = renderBalances();
      else if (parts[1] === 'op-new') html = renderUnifiedOp();
      else if (parts[1] === 'shift') html = renderShiftStart();
      else if (parts[1] === 'payments') html = renderPayClaims();
      else if (parts[1] === 'orders') html = renderOrdersBoard();
      else if (parts[1] === 'ord') html = renderOrderDetail(parts[2]);
      else html = renderStaffHome();
    } else if (view === 'customer' && parts[1] === 'pay') {
      if (role !== 'customer') html = renderCustomerAuth('login');
      else html = renderCustomerPay();
    } else if (view === 'customer' && parts[1] === 'account') {
      if (role !== 'customer') html = renderCustomerAuth('login');
      else html = renderCustomerAccount();
    } else if (view === 'customer') {
      if (role === 'customer') { location.hash = '#/'; return; }
      html = renderCustomerAuth(parts[1] === 'new' ? 'new' : 'login');
    } else if (!ses || role !== 'customer') {
      if (role === 'staff') { location.hash = '#/staff'; return; }
      if (role === 'manager') { location.hash = '#/manager'; return; }
      html = renderLogin();
    } else if (view === 'home' || view === 'login') {
      html = renderHome(homeQuery);
    } else if (view === 'cat') {
      html = renderCat(parts[1]);
    } else if (view === 'svc') {
      html = renderService(parts[1], parts[2]);
    } else if (view === 'review') {
      html = renderReview();
    } else if (view === 'done') {
      html = renderDone(parts[1]);
    } else if (view === 'orders') {
      html = parts[1] ? renderCustomerOrder(parts[1]) : renderOrders();
    } else {
      html = renderMissing();
    }
    appEl.innerHTML = html;
    try { localizeDigits(appEl); } catch (e) {}
    try {
      quranBar(); quranPaint();
      var qb = document.getElementById('og-quran-bar');
      if (qb) document.documentElement.style.setProperty('--qbar-h', qb.offsetHeight + 'px');
    } catch (e) {}
    try {
      var ac = appEl.querySelector('.og-typechip.is-on');
      if (ac && ac.scrollIntoView) ac.scrollIntoView({ block: 'nearest', inline: 'center' });
    } catch (e) {}
    try { if (isManager()) startAdhanWatch(); } catch (e) {}
    if (document.querySelector('.og-wheel')) initWheel();
    var q = document.getElementById('q');
    if (q && homeQuery) { q.focus(); try { q.setSelectionRange(homeQuery.length, homeQuery.length); } catch (e) {} }
    var aq = document.getElementById('aq');
    if (aq && adminState.q) { aq.focus(); try { aq.setSelectionRange(adminState.q.length, adminState.q.length); } catch (e) {} }
  }

  function showFieldErrors(errors) {
    var nodes = document.querySelectorAll('[data-err]');
    for (var i = 0; i < nodes.length; i++) { nodes[i].hidden = true; nodes[i].textContent = ''; }
    var inputs = document.querySelectorAll('.og-input, .og-select, .og-textarea');
    for (var j = 0; j < inputs.length; j++) inputs[j].classList.remove('is-err');
    var first = null;
    Object.keys(errors).forEach(function (k) {
      var e = document.querySelector('[data-err="' + k + '"]');
      if (e) { e.textContent = errors[k]; e.hidden = false; }
      var inp = document.getElementById('f_' + k);
      if (inp) { inp.classList.add('is-err'); if (!first) first = inp; }
    });
    if (first && first.focus) first.focus();
  }

  function goReview(catId, svcId) {
    var r = collectForm(catId, svcId);
    if (Object.keys(r.errors).length) { showFieldErrors(r.errors); toast('فيه بيانات ناقصة'); return; }
    draftSave({ catId: catId, svcId: svcId, values: r.values });
    location.hash = '#/review';
  }

  /* v136: كود الطلب = تاريخ + وقت، فريد ومقروء */
  function orderCode() {
    var d = new Date();
    return 'OG-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }
  function confirmOrder() {
    var d = read(K.draft, null);
    if (!d || !d.catId) { toast('مفيش طلب'); return; }
    var p = buildPreview(d.catId, d.svcId, d.values);
    var ses = session();
    var list = orders();
    var useWa = settings().waOrders !== false && waReady();
    var o = {
      id: orderCode(),
      ts: nowISO(),
      customer: { name: ses.name, phone: ses.phone },
      catId: p.catId, catTitle: p.catTitle, serviceId: p.serviceId, serviceName: p.serviceName,
      fields: p.rows.filter(function (r) { return !r.strong; }).map(function (r) { return { label: r.label, value: r.value }; }),
      note: p.note || '', amount: p.amount, commission: p.commission, total: p.total,
      status: 'new', waMode: useWa ? 'whatsapp' : 'app'
    };
    list.unshift(o);
    saveOrders(list);
    cloudAddOrder(o);
    write(K.draft, null);
    if (useWa) {
      var url = waLink(orderText(o));
      try { window.open(url, '_blank'); } catch (e) {}
    }
    location.hash = '#/done/' + o.id;
  }

  /* ---------------- events ---------------- */
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'qs') {
      var q = (e.target.value || '').trim();
      var ql = q.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
      Array.prototype.forEach.call(document.querySelectorAll('.og-qrow'), function (row) {
        var t = row.innerText;
        row.style.display = (!q || t.indexOf(q) >= 0 || t.indexOf(ql) >= 0) ? '' : 'none';
      });
      return;
    }
    var el = e.target;
    if (!el || !el.matches) return;
    if (!el.matches('input[inputmode="decimal"], input[inputmode="numeric"].og-input')) return;
    if (el.type === 'tel') return;
    var pos = el.selectionStart;
    var before = el.value;
    var converted = before.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
    if (converted !== before) {
      el.value = converted;
      try { el.setSelectionRange(pos, pos); } catch (err) {}
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'nu_amount') {
      var wSel = document.getElementById('nu_wallet');
      var wc = wSel ? channelById(wSel.value) : null;
      var wp = wc ? Number(wc.pct || 0) : 0;
      var feeU = document.getElementById('nu_fee');
      if (wp > 0 && feeU && !feeU.dataset.touched) feeU.value = arDigits(Math.round(numVal('nu_amount') * wp) / 100);
    }
    if (e.target && (e.target.id === 'nu_amount' || e.target.id === 'nu_fee')) {
      var amtU = numVal('nu_amount'), feeU2 = numVal('nu_fee');
      var outU = document.getElementById('nu_calc');
      var f2 = document.getElementById('op-new-form');
      if (outU && f2) {
        var isBuy = f2.getAttribute('data-type') === 'vfbuy';
        var cashU = Math.max(0, isBuy ? (amtU - feeU2) : (amtU + feeU2));
        outU.textContent = 'النقدي: ' + egp(cashU) + (feeU2 ? (isBuy ? ' (تحويل ' + egp(amtU) + ' − عمولة ' + egp(feeU2) + ')' : ' (تحويل ' + egp(amtU) + ' + عمولة ' + egp(feeU2) + ')') : '');
      }
    }
    if (e.target && e.target.id === 'vf_amount') {
      var chSel = document.getElementById('vf_sim');
      var chc = chSel ? channelById(chSel.value) : null;
      var pctv = chc ? Number(chc.pct || 0) : 0;
      var fixv = chc ? Number(chc.fee || 0) : 0;
      var feeEl = document.getElementById('vf_fee');
      if (feeEl && !feeEl.dataset.touched) {
        if (fixv > 0) feeEl.value = arDigits(fixv);
        else if (pctv > 0) feeEl.value = arDigits(Math.round(numVal('vf_amount') * pctv) / 100);
      }
    }
    if (e.target && (e.target.id === 'vf_amount' || e.target.id === 'vf_fee')) {
      var amt = numVal('vf_amount'), fee = numVal('vf_fee');
      var out = document.getElementById('vf_calc');
      var vfF = document.getElementById('vf-form');
      var isRecv = !vfF || vfF.getAttribute('data-d') === 'buy';
      var wD = isRecv ? amt : -amt;
      var dD = isRecv ? -(amt - fee) : (amt + fee);
      if (out) out.textContent = 'المحفظة ' + (wD >= 0 ? '+' : '−') + egp(Math.abs(wD)) + ' · الدرج ' + (dD >= 0 ? '+' : '−') + egp(Math.abs(dD)) +
        (fee ? ' (العمولة ' + egp(fee) + ' بتفضل في الدرج)' : '');
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'st_adhan') { saveAdhanCfg({ on: !!e.target.checked }); toast(e.target.checked ? 'الأذان شغال' : 'الأذان مقفول'); return; }
    if (e.target && e.target.id === 'vf_fee') { e.target.dataset.touched = '1'; }
    if (e.target && e.target.id === 'nu_fee') { e.target.dataset.touched = '1'; }
    if (e.target && e.target.id === 'vf_dir') {
      var amt = numVal('vf_amount'), fee = numVal('vf_fee');
      var out = document.getElementById('vf_calc');
      var isRecv = e.target.value === 'recv';
      if (out) out.textContent = 'النقدي: ' + egp(Math.max(0, isRecv ? (amt - fee) : (amt + fee))) +
        (fee ? (isRecv ? ' (تحويل ' + egp(amt) + ' − عمولة ' + egp(fee) + ')' : ' (تحويل ' + egp(amt) + ' + عمولة ' + egp(fee) + ')') : '');
    }
  });
  document.addEventListener('click', function (e) {
    var seg = e.target.closest('[data-seg] button');
    if (seg) {
      var wrap = seg.parentElement;
      var hidden = wrap.parentElement.querySelector('input[type="hidden"]');
      Array.prototype.forEach.call(wrap.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
      seg.classList.add('is-on');
      if (hidden) hidden.value = seg.getAttribute('data-val');
      return;
    }
    var adAct = e.target.closest('[data-act="adhan-test"],[data-act="adhan-play"],[data-act="adhan-stop"],[data-act="adhan-close"]');
    if (adAct) {
      var what = adAct.getAttribute('data-act');
      if (what === 'adhan-test' || what === 'adhan-play') playAdhan(nextPrayer() ? nextPrayer().name : 'تجربة');
      else if (what === 'adhan-stop') { var au = document.getElementById('og-adhan-audio'); if (au) au.pause(); closeAdhanCard(); }
      else closeAdhanCard();
      return;
    }
    var pm2 = e.target.closest('[data-act="pay-method"]');
    if (pm2) { payState.method = pm2.getAttribute('data-m'); render(); return; }
    var psent = e.target.closest('[data-act="pay-sent"]');
    if (psent) {
      var cl = claims(), cid = payState.claim && payState.claim.id;
      cl.forEach(function (x) { if (x.id === cid) x.sentAt = nowISO(); });
      saveClaims(cl);
      toast('وصل للمحل، الحالة: بانتظار التأكيد');
      payState.step = 1; payState.claim = null;
      location.hash = '#/customer/account'; render();
      return;
    }
    var cAct = e.target.closest('[data-act="claim-ok"],[data-act="claim-no"]');
    if (cAct) {
      var cList = claims(), cId = cAct.getAttribute('data-id'), hitC = null;
      cList.forEach(function (x) { if (x.id === cId) hitC = x; });
      if (!hitC) return;
      var beforeC = hitC.status;
      hitC.status = cAct.getAttribute('data-act') === 'claim-ok' ? 'confirmed' : 'rejected';
      hitC.confirmedAt = nowISO();
      hitC.confirmedBy = (session() || {}).name || '';
      saveClaims(cList);
      if (hitC.status === 'confirmed') {
        var ph = digits(hitC.phone || '');
        var left = Number(hitC.amount || 0);
        var ords = orders();
        var open = ords.filter(function (o) {
          return o.paid === false && !o.settledAt && digits((o.customer || {}).phone || '') === ph && creditRemaining(o) > 0.01;
        }).sort(function (a, b) { return new Date(a.ts) - new Date(b.ts); });
        open.forEach(function (o) {
          if (left <= 0.01) return;
          var rem = creditRemaining(o);
          var take = Math.min(rem, left);
          o.payments = (o.payments || []).concat([{ amount: take, ts: nowISO(), by: (session() || {}).name || '', claim: hitC.ref || hitC.id }]);
          left = Math.round((left - take) * 100) / 100;
          if (creditRemaining(o) <= 0.01) o.settledAt = nowISO();
        });
        saveOrders(ords);
      }
      logAudit({ action: 'تأكيد تحويل', target: hitC.ref || hitC.id, before: beforeC, after: hitC.status });
      toast(hitC.status === 'confirmed' ? 'اتأكد الاستلام' : 'اتسجل إنه مش وصل');
      render();
      return;
    }
    var pna = e.target.closest('[data-act="paynum-add"]');
    if (pna) {
      if (!isManager()) return;
      var kindA = pna.getAttribute('data-kind');
      var nEl = document.getElementById('pn_new_' + kindA), lEl = document.getElementById('pl_new_' + kindA);
      var dEl = document.getElementById('pd_new_' + kindA), eEl = document.getElementById('pe_new_' + kindA);
      var nv = digits(nEl ? nEl.value : '');
      if (!waValid(waNumber(nv))) { toast('رقم غير صحيح'); return; }
      var pn = payNumbers();
      pn[kindA] = (pn[kindA] || []).concat([{ n: nv, label: (lEl && lEl.value) || '', device: (dEl && dEl.value) || '', emp: (eEl && eEl.value) || '', on: true }]);
      savePayNumbers(pn);
      logAudit({ action: 'أرقام السداد', target: methodLabel(kindA), before: '—', after: 'إضافة ' + nv });
      toast('اتضاف');
      render();
      return;
    }
    var pnd = e.target.closest('[data-act="paynum-del"]');
    if (pnd) {
      if (!isManager()) return;
      var kindD = pnd.getAttribute('data-kind'), iD = Number(pnd.getAttribute('data-i'));
      var pnD = payNumbers();
      var listD = (pnD[kindD] || []).slice();
      var gone = listD.splice(iD, 1)[0];
      pnD[kindD] = listD; savePayNumbers(pnD);
      logAudit({ action: 'أرقام السداد', target: methodLabel(kindD), before: (gone && gone.n) || '—', after: 'حذف' });
      toast('اتحذف');
      render();
      return;
    }
    var dnew = e.target.closest('[data-act="dispute-new"]');
    if (dnew) {
      var df = document.getElementById('df_' + dnew.getAttribute('data-id'));
      if (df) { df.hidden = false; var inp = df.querySelector('input'); if (inp) inp.focus(); }
      return;
    }
    var ddone = e.target.closest('[data-act="dispute-done"],[data-act="dispute-reject"]');
    if (ddone) {
      if (!isManager()) return;
      var dl = disputes(), did = ddone.getAttribute('data-id'), hit = null;
      dl.forEach(function (x) { if (x.id === did) hit = x; });
      if (!hit) return;
      var before = hit.status;
      hit.status = ddone.getAttribute('data-act') === 'dispute-done' ? 'done' : 'reject';
      hit.resolvedAt = nowISO();
      hit.resolvedBy = (session() || {}).name || '';
      saveDisputes(dl);
      logAudit({ action: 'اعتراض', target: hit.orderId, before: before, after: hit.status });
      toast(hit.status === 'done' ? 'الاعتراض اتحل' : 'الاعتراض اترفض');
      render();
      return;
    }
    var ocm = e.target.closest('[data-act="oc-more"]');
    if (ocm) {
      var card = ocm.closest('.og-oc');
      var more = card && card.querySelector('.og-oc-more');
      if (more) { more.hidden = !more.hidden; ocm.textContent = more.hidden ? 'التفاصيل' : 'إخفاء'; }
      return;
    }
    var er = e.target.closest('[data-act="emp-rename"]');
    if (er) {
      if (!isManager()) return;
      var ecode = er.getAttribute('data-code');
      var idx = er.getAttribute('data-idx');
      var el = document.getElementById('en_' + idx);
      var newName = el ? (el.value || '').trim() : '';
      if (newName.length < 2) { toast('اكتب اسم الموظف'); return; }
      var list = employees(), oldName = '';
      list.forEach(function (x) { if (x.code === ecode) { oldName = x.name || ''; x.name = newName; } });
      saveEmployees(list);
      logAudit({ action: 'edit', label: 'اسم موظف (كود ' + ecode + ')', before: oldName || '—', after: newName });
      toast('اسم الموظف اتعدل');
      render();
      return;
    }
    var ot = e.target.closest('[data-act="op-type"]');
    if (ot) { opTypeSel = ot.getAttribute('data-t'); render(); return; }
    var chAdd = e.target.closest('[data-act="ch-add"]');
    if (chAdd) {
      var nmEl = document.getElementById('ch_new');
      var nm = (nmEl.value || '').trim();
      if (nm.length < 2) { toast('اكتب اسم الخدمة'); return; }
      var kind = document.getElementById('ch_new_kind').value;
      var l = channels();
      var id = 'c' + Date.now().toString(36);
      l.push({ id: id, name: nm, kind: kind, pct: 0 });
      saveChannels(l);
      logAudit({ action: 'add', label: 'خدمة جديدة: ' + nm, before: '—', after: nm });
      toast('الخدمة اتضافت');
      render();
      return;
    }
    var chDel = e.target.closest('[data-act="ch-del"]');
    if (chDel) {
      if (!isManager()) return;
      var did0 = chDel.getAttribute('data-id');
      var ch0 = channelById(did0);
      if (!ch0) return;
      if (!window.confirm('حذف الخدمة «' + ch0.name + '»؟')) return;
      saveChannels(channels().filter(function (c) { return c.id !== did0; }));
      logAudit({ action: 'delete', label: 'حذف خدمة: ' + ch0.name, before: ch0.name, after: 'محذوفة' });
      toast('الخدمة اتحذفت');
      render();
      return;
    }
    var qt = e.target.closest('[data-act="q-toggle"]');
    if (qt) { quranToggle(); if (location.hash.indexOf('quran') >= 0) render(); return; }
    var qn = e.target.closest('[data-act="q-next"]');
    if (qn) { quranNext(); if (location.hash.indexOf('quran') >= 0) render(); return; }
    var qp = e.target.closest('[data-act="q-pick"]');
    if (qp) { quranLoad(Number(qp.getAttribute('data-n')), true); render(); return; }
    var oe = e.target.closest('[data-act="op-edit"]');
    if (oe) { location.hash = '#/manager/op/' + oe.getAttribute('data-id'); return; }
    var od = e.target.closest('[data-act="op-del"]');
    if (od) {
      if (!isManager()) return;
      var did = od.getAttribute('data-id');
      var rec = findOp(did);
      if (!rec) return;
      if (!window.confirm('حذف العملية نهائي؟')) return;
      var l2 = ops().filter(function (x) { return x.id !== did; });
      saveOps(l2);
      logAudit({ action: 'delete', opId: did, label: opLabelOf(rec), before: egp(rec.amount), after: 'محذوفة' });
      toast('العملية اتحذفت');
      render();
      return;
    }
    var fx = e.target.closest('[data-act="op-fix"]');
    if (fx) { location.hash = '#/staff/fix/' + fx.getAttribute('data-id'); return; }
    var cd = e.target.closest('[data-act="corr-done"]');
    if (cd) {
      var cl = corrections();
      for (var ci = 0; ci < cl.length; ci++) if (cl[ci].id === cd.getAttribute('data-id')) cl[ci].status = 'done';
      saveCorrections(cl);
      render();
      return;
    }
    var tg = e.target.closest('[data-act="emp-toggle"]');
    if (tg) {
      var tc = tg.getAttribute('data-code');
      var tl = employees();
      for (var q = 0; q < tl.length; q++) if (String(tl[q].code) === String(tc)) tl[q].active = tl[q].active === false;
      saveEmployees(tl);
      render();
      return;
    }
    var inst = e.target.closest('[data-act="install"]');
    if (inst) { doInstall(); return; }
    var chip = e.target.closest('[data-chips] button');
    if (chip) {
      var key = chip.parentElement.getAttribute('data-chips');
      var input = document.getElementById('f_' + key);
      Array.prototype.forEach.call(chip.parentElement.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
      chip.classList.add('is-on');
      if (input) { input.value = chip.getAttribute('data-val'); input.classList.remove('is-err'); }
      return;
    }
    var act = e.target.closest('[data-act]');
    if (!act) return;
    var a = act.getAttribute('data-act');
    if (a === 'back') { if (history.length > 1) history.back(); else location.hash = '#/'; return; }
    if (a === 'vf-method') { vfState.method = act.getAttribute('data-m'); render(); return; }
    if (a === 'vf-dir') { vfState.dir = act.getAttribute('data-d'); render(); return; }
    if (a === 'to-review') { goReview(act.getAttribute('data-cat'), act.getAttribute('data-svc')); return; }
    if (a === 'edit') { var d = read(K.draft, null); if (d) location.hash = '#/svc/' + d.catId + '/' + d.svcId; else location.hash = '#/'; return; }
    if (a === 'confirm') { confirmOrder(); return; }
    if (a === 'filter') { adminState.filter = act.getAttribute('data-val'); render(); return; }
    if (a === 'oboard-filter') { boardFilter = act.getAttribute('data-val'); render(); return; }
    if (a === 'link-code') {
      var lkPhone = act.getAttribute('data-phone');
      var lkSel = document.getElementById('lk_code');
      var lkMan = document.getElementById('lk_code_manual');
      var lkTo = normCode((lkMan && lkMan.value || '').trim() || (lkSel ? lkSel.value : ''));
      if (!lkTo) { toast('اختار كود أو اكتبه'); return; }
      var lkList = customers(), lkRec = null;
      lkList.forEach(function (c) { if (String(digits(c.phone)) === String(digits(lkPhone))) lkRec = c; });
      if (!lkRec) { toast('العميل مش موجود'); return; }
      var lkOld = canonCode(lkRec.code || '');
      lkRec.code = lkTo;
      lkRec.linked = true;
      lkRec.linkedAt = nowISO();
      saveCustomers(lkList);
      var lkMoved = lkOld ? moveDebts(lkOld, lkTo) : 0;
      repointCustomers(lkOld, lkTo);
      pushDebtsSnapshot();
      logAudit({ action: 'ربط كود', target: digits(lkPhone), before: lkOld || '—', after: lkTo });
      toast('اتربط على ' + lkTo + (lkMoved ? ' واتنقل ' + arDigits(lkMoved) + ' سجل' : ''));
      render();
      return;
    }
    if (a === 'merge-codes') {
      var mgToEl = document.getElementById('mg_to'), mgFromEl = document.getElementById('mg_from');
      var mgTo = canonCode(mgToEl ? mgToEl.value : ''), mgFrom = canonCode(mgFromEl ? mgFromEl.value : '');
      if (!mgTo || !mgFrom || mgTo === mgFrom) { toast('اختار كودين مختلفين'); return; }
      var mgMoved = moveDebts(mgFrom, mgTo);
      repointCustomers(mgFrom, mgTo);
      pushDebtsSnapshot();
      logAudit({ action: 'دمج أكواد', target: mgFrom, before: mgFrom, after: mgTo });
      toast('اتدمج ' + mgFrom + ' في ' + mgTo + ' (' + arDigits(mgMoved) + ' سجل)');
      render();
      return;
    }
    if (a === 'ostatus') {
      var odoc = act.getAttribute('data-doc'), oval = act.getAttribute('data-val');
      var oTarget = null;
      orders().forEach(function (o) { if (o.docId === odoc) oTarget = o; });
      setOrderStatusNow(odoc, oval);
      if (oval === 'done' && oTarget) {
        var oid = oTarget.id;
        var alreadyDone = ops().some(function (x) { return x.orderId === oid; });
        if (alreadyDone) {
          toast('العملية مسجلة قبل كده على الطلب ده، مش هتتكرر');
        } else {
          addOp({
            type: 'credit',
            customer: (oTarget.customer || {}).name || 'عميل',
            phone: (oTarget.customer || {}).phone || '',
            service: oTarget.serviceName || '',
            catTitle: oTarget.catTitle || '',
            amount: Number(oTarget.total != null ? oTarget.total : (oTarget.amount || 0)),
            commission: Number(oTarget.commission || 0),
            note: 'تنفيذ طلب ' + oid,
            orderId: oid,
            dir: 'none'
          });
        }
      }
      toast(oval === 'done' ? 'تم تسليم الطلب' : oval === 'cancel' ? 'الطلب اتلغى' : oval === 'new' ? 'الطلب رجع جديد' : 'الطلب بقى قيد التنفيذ');
      render();
      return;
    }
    if (a === 'status') {
      var id = act.getAttribute('data-id'), val = act.getAttribute('data-val');
      var who = (session() || {}).name || '';
      var target = null;
      var list = orders().map(function (o) {
        if (o.id === id) {
          o.status = val;
          if (val === 'done') { o.executedBy = who; o.executedAt = nowISO(); }
          target = o;
        }
        return o;
      });
      saveOrders(list);
      /* v93: تنفيذ الطلب بيسجل العملية أوتوماتيك مرة واحدة بس، مربوطة بالطلب */
      if (val === 'done' && target) {
        var already = ops().some(function (x) { return x.orderId === id; });
        if (already) {
          toast('العملية مسجلة قبل كده على الطلب ده، مش هتتكرر');
        } else {
          /* v96: كل طلب من شاشة العميل آجل. التنفيذ بيسجل في دفتر الآجل بس،
             من غير أي حركة على الدرج أو المحفظة. التحصيل بعدين من «تسجيل سداد». */
          addOp({
            type: 'credit',
            customer: (target.customer || {}).name || 'عميل',
            phone: (target.customer || {}).phone || '',
            service: target.serviceName || '',
            catTitle: target.catTitle || '',
            amount: Number(target.total != null ? target.total : (target.amount || 0)),
            commission: Number(target.commission || 0),
            note: 'تنفيذ طلب ' + id,
            orderId: id,
            dir: 'none'
          });
        }
      }
      toast(val === 'done' ? 'تم تعليم الطلب كمنفّذ' : val === 'cancel' ? 'الطلب اتلغى' : 'الطلب رجع جديد');
      render();
      return;
    }
    if (a === 'confirm-handover') {
      var hid = act.getAttribute('data-id');
      var who = (session() || {}).name || '';
      saveHandovers(handovers().map(function (h) {
        if (h.id === hid) { h.status = 'confirmed'; h.confirmedBy = who; h.confirmedAt = nowISO(); }
        return h;
      }));
      toast('تم تأكيد الاستلام، العهدة بقت على مسؤوليتك');
      render();
      return;
    }
    if (a === 'export-excel') { exportExcel(); return; }
    if (a === 'reset-step2') { RESET_STEP = 2; render(); return; }
    if (a === 'reset-cancel') { RESET_STEP = 1; location.hash = '#/'; render(); return; }
    if (a === 'reset-do') { doReset(); return; }
    if (a === 'logout') {
      saveSession(null);
      if (window.OGCloud) { try { window.OGCloud.signOut(); } catch (e) {} }
      adminState = { filter: 'all', q: '' };
      location.hash = '#/login';
      render();
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    e.preventDefault();
    if (f.id && f.id.indexOf('df_') === 0) {
      var oid = f.getAttribute('data-order');
      var noteEl = f.querySelector('input[name="note"]');
      var note = noteEl ? (noteEl.value || '').trim() : '';
      if (note.length < 3) { toast('اكتب سبب الاعتراض'); return; }
      var oo = null;
      orders().forEach(function (x) { if (x.id === oid) oo = x; });
      if (!oo) { toast('العملية مش موجودة'); return; }
      if (disputeOf(oid)) { toast('الاعتراض اتبعت قبل كده'); return; }
      var dlist = disputes();
      dlist.unshift({
        id: 'D-' + (1001 + dlist.length), orderId: oid, phone: (oo.customer || {}).phone || '',
        name: (oo.customer || {}).name || '', amount: oo.amount != null ? oo.amount : oo.total,
        note: note, ts: nowISO(), status: 'open', by: (session() || {}).name || ''
      });
      saveDisputes(dlist);
      toast('وصل اعتراضك للمحل');
      render();
      return;
    }
    if (f.id === 'pay-form') {
      var pe = document.getElementById('pay_err');
      var nm2 = (document.getElementById('pay_name').value || '').trim();
      var ph2 = digits(document.getElementById('pay_phone').value || '');
      var am2 = numVal('pay_amount');
      var showE = function (m) { pe.textContent = m; pe.hidden = false; };
      if (nm2.length < 2) { showE('اكتب اسمك'); return; }
      if (!isMobile(ph2)) { showE('رقم الموبايل مش صح'); return; }
      if (!am2 || am2 <= 0) { showE('اكتب المبلغ اللي هتحوّله'); return; }
      var cObj = { id: 'C-' + (1001 + claims().length), name: nm2, phone: ph2, amount: am2, method: payState.method, ref: refCode(), ts: nowISO(), status: 'pending' };
      var cl2 = claims(); cl2.unshift(cObj); saveClaims(cl2);
      payState.step = 2; payState.claim = cObj;
      render();
      return;
    }
    if (f.id && f.id.indexOf('paynum_') === 0) {
      if (!isManager()) return;
      var kindS = f.getAttribute('data-kind');
      var pnS = payNumbers();
      var before = (pnS[kindS] || []).map(function (x) { return x.n; }).join(', ');
      var arr = [];
      (pnS[kindS] || []).forEach(function (x, i) {
        var nIn = document.querySelector('[data-pn="' + kindS + '|' + i + '"]');
        var lIn = document.querySelector('[data-pl="' + kindS + '|' + i + '"]');
        var oIn = document.querySelector('[data-pon="' + kindS + '|' + i + '"]');
        var dIn = document.querySelector('[data-pd="' + kindS + '|' + i + '"]');
        var eIn = document.querySelector('[data-pe="' + kindS + '|' + i + '"]');
        arr.push({ n: phoneText(nIn ? nIn.value : x.n), label: (lIn ? lIn.value : x.label) || '',
          device: (dIn ? dIn.value : x.device) || '', emp: (eIn ? eIn.value : x.emp) || '', on: !!(oIn && oIn.checked) });
      });
      pnS[kindS] = arr;
      savePayNumbers(pnS);
      logAudit({ action: 'أرقام السداد', target: methodLabel(kindS), before: before, after: arr.map(function (x) { return x.n; }).join(', ') });
      toast('اتحفظ');
      render();
      return;
    }
    if (f.id === 'debt-add') {
      var dName = (document.getElementById('db_name').value || '').trim();
      var dCode = (document.getElementById('db_code').value || '').trim();
      var dPhone = phoneText(document.getElementById('db_phone').value || '');
      var dAmt = numVal('db_amount');
      var dDate = document.getElementById('db_date').value || nowISO().slice(0, 10);
      var dNote = (document.getElementById('db_note').value || '').trim();
      var dErr = document.getElementById('err_debt');
      var fail = function (m) { dErr.textContent = m; dErr.hidden = false; };
      if (!dName) return fail('اكتب اسم العميل');
      if (!dCode) return fail('اكتب كود العميل');
      if (!dAmt || dAmt <= 0) return fail('اكتب مبلغ صحيح');
      var dRec = { id: 'D-' + Date.now(), ts: nowISO(), name: dName, code: dCode, phone: dPhone,
        amount: dAmt, date: dDate, note: dNote, payments: [] };
      var dl = debts(); dl.unshift(dRec); saveDebts(dl);
      try { if (window.OG_SHEET && window.OG_SHEET.debt) window.OG_SHEET.debt(dRec); } catch (e1) {}
      pushDebtsSnapshot();
      logAudit({ action: 'مديونيات', target: dCode, before: '—', after: 'مديونية ' + egp(dAmt) + ' — ' + dName });
      toast('اتسجلت المديونية');
      render();
      return;
    }
    var dpForm = f.getAttribute && f.getAttribute('data-debt-code');
    if (dpForm) {
      var dCodeF = f.getAttribute('data-debt-code');
      var dAmtIn = f.querySelector('[data-dp-amount]');
      var dMetIn = f.querySelector('[data-dp-method]');
      var payAmt = Number(String((dAmtIn || {}).value || '').replace(/[^0-9.]/g, ''));
      if (!payAmt || payAmt <= 0) { toast('اكتب مبلغ السداد'); return; }
      var method = (dMetIn || {}).value || 'drawer';
      var allD = debts(), hit = null;
      for (var di = 0; di < allD.length; di++) {
        if (String(allD[di].code) === String(dCodeF) && debtRemainingOf(allD[di]) > 0.01) { hit = allD[di]; break; }
      }
      if (!hit) { toast('مفيش مديونية مفتوحة للكود ده'); return; }
      if (payAmt > debtRemainingOf(hit) + 0.01) { toast('المبلغ أكبر من المتبقي (' + egp(debtRemainingOf(hit)) + ')'); return; }
      var sesD = session() || {};
      hit.payments = hit.payments || [];
      hit.payments.push({ ts: nowISO(), amount: payAmt, method: method, by: sesD.name || 'المدير' });
      saveDebts(allD);
      /* السداد بيتسجل كعملية كاش في الدرج أو المحفظة، وبيقلل المديونية */
      addOp({ type: 'settle', customer: hit.name || '', phone: hit.phone || '', service: 'سداد مديونية',
        amount: payAmt, channel: method, note: 'مديونية كود ' + hit.code });
      try { if (window.OG_SHEET && window.OG_SHEET.debtPayment) window.OG_SHEET.debtPayment({
        id: 'DP-' + Date.now(), debtId: hit.id, code: hit.code, name: hit.name, phone: hit.phone || '',
        amount: payAmt, method: method, ts: nowISO(), by: sesD.name || 'المدير' }); } catch (e2) {}
      pushDebtsSnapshot();
      logAudit({ action: 'مديونيات', target: hit.code, before: 'متبقي ' + egp(debtRemainingOf(hit) + payAmt), after: 'سداد ' + egp(payAmt) });
      toast('اتسجل السداد، ' + egp(payAmt));
      render();
      return;
    }
    if (f.id === 'cust-form') {
      var mode = f.getAttribute('data-mode');
      var ec = document.getElementById('err_cust');
      var phone = digits(document.getElementById('cu_phone').value || '');
      var pass = document.getElementById('cu_pass').value || '';
      var showErr = function (m) { ec.textContent = m; ec.hidden = false; };
      if (!isMobile(phone)) { showErr('اكتب رقم موبايل مصري صح، مثال 01012345678'); return; }
      if (mode === 'new') {
        var nm = (document.getElementById('cu_name').value || '').trim();
        var p2 = document.getElementById('cu_pass2').value || '';
        if (!nm) { showErr('اكتب اسمك'); return; }
        if (pass.length < 6) { showErr('الباسورد لازم ٦ حروف أو أرقام على الأقل'); return; }
        if (pass !== p2) { showErr('الباسوردين مش زي بعض'); return; }
        /* v139: الرقم لو متسجل قبل كده، بنفتح الحساب الموجود — مفيش عميل بكودين */
        if (findCustomer(phone)) {
          custPrefill = phone;
          location.hash = '#/customer';
          render();
          toast('الرقم ده متسجل عندنا — اكتب باسوردك وهتدخل على حسابك ومديونيتك');
          return;
        }
        var salt = newSalt();
        hashPass(pass, salt).then(function (h) {
          var l = customers();
          var linked = ledgerByPhone(phone) || ledgerByName(nm);
          var code = linked || nextCustomerCode();
          l.push({ phone: phone, name: nm, salt: salt, hash: h, ts: nowISO(), code: code, linked: !!linked, linkedAt: nowISO() });
          saveCustomers(l);
          saveSession({ role: 'customer', name: nm, phone: phone });
          if (window.OGCloud && window.OGCloud.ensureCustomer) { try { window.OGCloud.ensureCustomer(nm, phone); } catch (e) {} }
          splash();
          toast(linked ? 'أهلاً ' + nm + ' — حسابك مربوط بكود ' + code : 'أهلاً ' + nm + ' — كودك ' + code);
          location.hash = '#/'; render();
        });
        return;
      }
      var c = findCustomer(phone);
      if (!c) { showErr('الرقم أو الباسورد مش مظبوط'); return; }
      hashPass(pass, c.salt).then(function (h2) {
        if (h2 !== c.hash) { showErr('الرقم أو الباسورد مش مظبوط'); return; }
        saveSession({ role: 'customer', name: c.name, phone: c.phone });
        if (window.OGCloud && window.OGCloud.ensureCustomer) { try { window.OGCloud.ensureCustomer(c.name, c.phone); } catch (e) {} }
        splash(); toast('أهلاً ' + c.name); location.hash = '#/'; render();
      });
      return;
    }
    if (f.id === 'mgr-form') {
      var cfg0 = authStore();
      var code = codeDigits(document.getElementById('mgr_code').value);
      var er = document.getElementById('err_mgr');
      if (code !== codeDigits(cfg0.managerCode)) {
        er.textContent = 'الكود أو الباسورد مش مظبوط';
        er.hidden = false;
        return;
      }
      if (!cfg0.managerHash) {
        pendingManagerCode = code;
        location.hash = '#/manager/setpass';
        render();
        return;
      }
      var pw = (document.getElementById('mgr_pass') || {}).value || '';
      hashPass(pw, cfg0.managerSalt).then(function (h) {
        if (h !== cfg0.managerHash) {
          er.textContent = 'الكود أو الباسورد مش مظبوط';
          er.hidden = false;
          return;
        }
        pendingManagerCode = null;
        saveSession({ role: 'manager', name: 'المدير', phone: '' });
        cloudSignIn('manager');
        splash();
        adminState = { filter: 'all', q: '' };
        location.hash = '#/manager';
        render();
      });
      return;
    }
    if (f.id === 'sp-form') {
      var p1 = document.getElementById('sp_1').value || '';
      var p2 = document.getElementById('sp_2').value || '';
      var es = document.getElementById('err_sp');
      if (p1.length < 6) { es.textContent = 'الباسورد لازم ٦ حروف أو أرقام على الأقل'; es.hidden = false; return; }
      if (p1 !== p2) { es.textContent = 'الباسوردين مش زي بعض'; es.hidden = false; return; }
      var salt = newSalt();
      hashPass(p1, salt).then(function (h) {
        saveAuth({ managerHash: h, managerSalt: salt });
        pendingManagerCode = null;
        saveSession({ role: 'manager', name: 'المدير', phone: '' });
        cloudSignIn('manager');
        splash();
        adminState = { filter: 'all', q: '' };
        location.hash = '#/manager';
        toast('الباسورد اتحفظ');
        render();
      });
      return;
    }
    if (f.id === 'emp-form') {
      var wantRole = f.getAttribute('data-role');
      var ecode = codeDigits(document.getElementById('emp_code').value);
      var epass = document.getElementById('emp_pass').value || '';
      var ee = document.getElementById('err_emp');
      var bad = function () { ee.textContent = 'الكود أو الباسورد مش مظبوط'; ee.hidden = false; };
      var verify = function () {
        var emp = findEmp(ecode);
        if (!emp || emp.active === false || (wantRole === 'supervisor' && emp.role !== 'supervisor')) { bad(); return; }
        hashPass(epass, emp.salt).then(function (h) {
          if (h !== emp.hash) { bad(); return; }
          saveSession({ role: emp.role, name: emp.name, phone: '', code: emp.code });
          cloudSignIn(emp.role);
          splash();
          adminState = { filter: 'all', q: '' };
          location.hash = emp.role === 'supervisor' ? '#/supervisor' : '#/staff';
          render();
        });
      };
      if (findEmp(ecode)) { verify(); return; }
      // الجهاز ده لسه معندهوش القائمة: نجيبها من السحابة الأول
      if (window.OGCloud && window.OGCloud.pullStaff) {
        ee.textContent = 'بنجهّز الدخول…';
        ee.hidden = false;
        var go = function () {
          window.OGCloud.pullStaff().then(function (remote) {
            mergeStaff(remote);
            ee.hidden = true;
            verify();
          }).catch(function () { ee.hidden = true; bad(); });
        };
        var st = window.OGCloud.current ? window.OGCloud.current() : {};
        if (st && st.uid) go();
        else if (window.OGCloud.ensureCustomer) window.OGCloud.ensureCustomer('', '').then(go).catch(function () { ee.hidden = true; bad(); });
        else { ee.hidden = true; bad(); }
        return;
      }
      bad();
      return;
    }
    if (f.id === 'emp-add') {
      var nm = (document.getElementById('na_name').value || '').trim();
      var rl = document.getElementById('na_role').value || 'staff';
      var cd = codeDigits(document.getElementById('na_code').value) || newEmpCode();
      var np = document.getElementById('na_pass').value || '';
      var eea = document.getElementById('err_emp_add');
      if (!nm) { eea.textContent = 'اكتب اسم الموظف'; eea.hidden = false; return; }
      if (np.length < 6) { eea.textContent = 'الباسورد لازم ٦ حروف أو أرقام على الأقل'; eea.hidden = false; return; }
      if (findEmp(cd) || cd === codeDigits(authStore().managerCode)) { eea.textContent = 'الكود ده مستخدم، اختار كود تاني'; eea.hidden = false; return; }
      var sl = newSalt();
      hashPass(np, sl).then(function (h) {
        var l = employees();
        l.push({ code: cd, name: nm, role: rl, salt: sl, hash: h, active: true });
        saveEmployees(l);
        toast('الموظف اتضاف، كوده ' + cd);
        render();
      });
      return;
    }
    var empForm = e.target.closest('form[data-emp]');
    if (empForm) {
      e.preventDefault();
      var c2 = empForm.getAttribute('data-emp');
      var inp = empForm.querySelector('input');
      var val = (inp && inp.value) || '';
      if (val.length < 6) { toast('الباسورد لازم ٦ حروف أو أرقام على الأقل'); return; }
      var list2 = employees();
      var target = null;
      for (var z = 0; z < list2.length; z++) if (String(list2[z].code) === String(c2)) target = list2[z];
      if (!target) return;
      var s2 = newSalt();
      hashPass(val, s2).then(function (h2) {
        target.salt = s2; target.hash = h2;
        saveEmployees(list2);
        if (inp) inp.value = '';
        toast('باسورد الكود ' + c2 + ' اتغيّر');
      });
      return;
    }
    if (f.id === 'set-form') {
      var waRaw = document.getElementById('st_wa').value || '';
      var waNorm = waNumber(waRaw);
      var waErr = document.getElementById('err_wa');
      if (waRaw.trim() && !waValid(waNorm)) {
        if (waErr) { waErr.textContent = 'رقم الواتساب ناقص. اكتبه محلي (01227372220) أو دولي (201227372220).'; waErr.hidden = false; }
        return;
      }
      if (waErr) waErr.hidden = true;
      var presets = (document.getElementById('st_presets').value || '')
        .replace(/[\u066C\u060C]/g, ',')
        .split(',')
        .map(function (x) { return Number(latinDigits(String(x).trim())); })
        .filter(function (n) { return n > 0; });
      var waOrdersEl = document.getElementById('st_waorders');
      var patch = {
        waOrders: waOrdersEl ? !!waOrdersEl.checked : (settings().waOrders !== false),
        whatsapp: waNorm,
        commissionPercent: numVal('st_pct'),
        commissionFixed: numVal('st_fixed'),
        rechargePresets: presets.length ? presets : DEFAULT_SETTINGS.rechargePresets,
        storeNote: document.getElementById('st_store').value || DEFAULT_SETTINGS.storeNote
      };
      var chList = channels().map(function (c) {
        var nEl = document.getElementById('ch_name_' + c.id);
        var pEl = document.getElementById('ch_pct_' + c.id);
        var nm = nEl ? (nEl.value || '').trim() : c.name;
        var pc = pEl ? numVal('ch_pct_' + c.id) : Number(c.pct || 0);
        var feEl = document.getElementById('ch_fee_' + c.id);
        var fe = feEl ? numVal('ch_fee_' + c.id) : Number(c.fee || 0);
        if (nm && nm !== c.name) logAudit({ action: 'edit', label: 'اسم خدمة: ' + c.name, before: c.name, after: nm });
        if (pc !== Number(c.pct || 0)) logAudit({ action: 'edit', label: 'نسبة عمولة ' + c.name, before: arDigits(c.pct || 0) + '%', after: arDigits(pc) + '%' });
        if (fe !== Number(c.fee || 0)) logAudit({ action: 'edit', label: 'عمولة ثابتة ' + c.name, before: egp(c.fee || 0), after: egp(fe) });
        return Object.assign({}, c, { name: nm || c.name, pct: pc, fee: fe });
      });
      saveChannels(chList);
      var edNow = svcEdits(), hidNow = svcHidden(), edNew = {}, hidNew = [];
      Array.prototype.forEach.call(document.querySelectorAll('[data-sv]'), function (el) {
        var k = el.getAttribute('data-sv');
        var v = (el.value || '').trim();
        var old = (edNow[k] && edNow[k].name) || '';
        var orig = '';
        CATS.forEach(function (c) { c.services.forEach(function (sv) { if (c.id + '|' + sv.id === k) orig = sv.name; }); });
        if (v && v !== orig) { edNew[k] = { name: v }; if (v !== old) logAudit({ action: 'edit', label: 'اسم خدمة في الكتالوج', before: orig, after: v }); }
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-svhide]'), function (el) {
        if (el.checked) hidNew.push(el.getAttribute('data-svhide'));
      });
      if (hidNew.join(',') !== hidNow.join(',')) logAudit({ action: 'edit', label: 'إخفاء خدمات من الكتالوج', before: arDigits(hidNow.length) + ' مخفي', after: arDigits(hidNew.length) + ' مخفي' });
      saveSettings({ svcEdits: edNew, svcHidden: hidNew });
      var qEl = document.getElementById('st_quran');
      quranSave({ on: qEl ? !!qEl.checked : true });
      var np = document.getElementById('st_pass').value;
      if (np) patch.managerPass = np;
      var nsp = document.getElementById('st_staff').value;
      if (nsp) patch.staffPass = nsp;
      saveSettings(patch);
      toast('الإعدادات اتحفظت');
      location.hash = '#/admin';
      render();
      return;
    }
    if (f.id === 'credit-form') {
      var cName = (document.getElementById('cr_name').value || '').trim();
      var cPhone = (document.getElementById('cr_phone').value || '').trim();
      var cKey = document.getElementById('cr_svc').value;
      var cAmt = numVal('cr_amount');
      var cWho = (document.getElementById('cr_who').value || '').trim();
      var cNote = (document.getElementById('cr_note').value || '').trim();
      var cErr = document.getElementById('cr_err');
      var msg = '';
      if (cName.length < 2) msg = 'اكتب اسم العميل';
      else if (!isMobile(cPhone)) msg = 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015';
      else if (!cAmt || cAmt <= 0) msg = 'اكتب المبلغ';
      else if (!cWho) msg = 'اكتب مين خد الآجل';
      if (msg) { cErr.textContent = msg; cErr.hidden = false; return; }
      var svc = findService(cKey);
      var o = {
        id: nextOrderId(), ts: nowISO(),
        customer: { name: cName, phone: digits(cPhone) },
        catId: svc.cat.id, catTitle: svc.cat.title, serviceId: svc.svc.id, serviceName: svc.svc.name,
        fields: [{ label: 'مين خد الآجل', value: cWho }],
        note: cNote, amount: cAmt, commission: 0, total: cAmt,
        status: 'done', paid: false, creditName: cWho, payments: [],
        executedBy: (session() || {}).name || '', executedAt: nowISO()
      };
      var list = orders(); list.unshift(o); saveOrders(list);
      addOp({ type: 'credit', customer: cName, phone: digits(cPhone), service: svc.svc.name, amount: cAmt, note: cNote, orderId: o.id });
      toast('الطلب اتسجل آجل، ' + egp(cAmt));
      location.hash = '#/staff';
      render();
      return;
    }
    if (f.id === 'settle-form') {
      var sId = document.getElementById('st_credit').value;
      var sAmt = numVal('st_amount');
      var sBy = (document.getElementById('st_by').value || '').trim();
      var sErr = document.getElementById('st_err');
      var target = null, all = orders();
      for (var i = 0; i < all.length; i++) if (all[i].id === sId) target = all[i];
      var rem = target ? creditRemaining(target) : 0;
      if (!target) { sErr.textContent = 'اختار الآجل'; sErr.hidden = false; return; }
      if (!sAmt || sAmt <= 0) { sErr.textContent = 'اكتب المبلغ المدفوع'; sErr.hidden = false; return; }
      if (sAmt > rem + 0.01) { sErr.textContent = 'المبلغ أكبر من المتبقي (' + egp(rem) + ')'; sErr.hidden = false; return; }
      if (!sBy) sBy = (target.customer && target.customer.name) || 'عميل';
      target.payments = target.payments || [];
      target.payments.push({ ts: nowISO(), amount: sAmt, by: sBy });
      if (creditRemaining(target) <= 0.01) target.settledAt = nowISO();
      saveOrders(all);
      addOp({ type: 'settle', customer: sBy, service: target.serviceName || '', amount: sAmt, orderId: target.id,
              channel: (document.getElementById('se_ch') || {}).value || 'drawer',
              payNumber: (document.getElementById('se_num') || {}).value || '' });
      cashToast('السداد اتسجل، ' + egp(sAmt));
      render();
      return;
    }
    if (f.id === 'order-edit-form') {
      if (!isManager()) return;
      var oid = f.getAttribute('data-id');
      var lst = orders(), ord = null;
      for (var oi = 0; oi < lst.length; oi++) if (lst[oi].id === oid) ord = lst[oi];
      if (!ord) return;
      var before = (ord.customer && ord.customer.name || '') + ' · ' + egp(ord.amount || 0) + ' · ' + statusLabel(ord.status);
      var nAmtO = numVal('or_amount');
      var nNameO = (document.getElementById('or_name').value || '').trim();
      var nPhoneO = (document.getElementById('or_phone').value || '').trim();
      var oErr = document.getElementById('or_err');
      if (!nNameO) { oErr.textContent = 'اكتب اسم العميل'; oErr.hidden = false; return; }
      if (!nAmtO || nAmtO <= 0) { oErr.textContent = 'اكتب المبلغ'; oErr.hidden = false; return; }
      ord.customer = ord.customer || {};
      ord.customer.name = nNameO;
      if (nPhoneO) ord.customer.phone = digits(nPhoneO);
      ord.amount = nAmtO; ord.total = nAmtO;
      ord.note = (document.getElementById('or_note').value || '').trim();
      ord.status = document.getElementById('or_status').value;
      saveOrders(lst);
      logAudit({ action: 'edit', opId: oid, label: 'طلب ' + oid, before: before,
                 after: nNameO + ' · ' + egp(nAmtO) + ' · ' + statusLabel(ord.status) });
      toast('الطلب اتعدل');
      location.hash = '#/manager'; render(); return;
    }
    if (f.id === 'op-new-form') {
      var nt = f.getAttribute('data-type');
      var nErr = document.getElementById('nu_err');
      function nuFail(m) { nErr.textContent = m; nErr.hidden = false; }
      var nName = (document.getElementById('nu_name') || {}).value || '';
      nName = nName.trim();
      var nNote = ((document.getElementById('nu_note') || {}).value || '').trim();
      var nAmt = numVal('nu_amount');
      var nCh = (document.getElementById('nu_ch') || {}).value || 'drawer';
      if (nt === 'settle') {
        var sId2 = (document.getElementById('nu_credit') || {}).value;
        if (!sId2) { nuFail('مفيش آجل مفتوح'); return; }
        var all2 = orders(), target2 = null;
        for (var k2 = 0; k2 < all2.length; k2++) if (all2[k2].id === sId2) target2 = all2[k2];
        if (!target2) { nuFail('اختار الآجل'); return; }
        var rem2 = creditRemaining(target2);
        if (!nAmt || nAmt <= 0) { nuFail('اكتب المبلغ المدفوع'); return; }
        if (nAmt > rem2 + 0.01) { nuFail('المبلغ أكبر من المتبقي (' + egp(rem2) + ')'); return; }
        var by2 = nName || (target2.customer && target2.customer.name) || 'عميل';
        target2.payments = target2.payments || [];
        target2.payments.push({ ts: nowISO(), amount: nAmt, by: by2 });
        if (creditRemaining(target2) <= 0.01) target2.settledAt = nowISO();
        saveOrders(all2);
        addOp({ type: 'settle', customer: by2, service: target2.serviceName || '', amount: nAmt, orderId: target2.id, channel: nCh });
        cashToast('السداد اتسجل، ' + egp(nAmt));
        location.hash = '#/staff/ops'; render(); return;
      }
      if (nt === 'credit') {
        var cKey2 = (document.getElementById('nu_svc') || {}).value;
        var cPhone2 = ((document.getElementById('nu_phone') || {}).value || '').trim();
        var cWho2 = ((document.getElementById('nu_who') || {}).value || '').trim();
        if (nName.length < 2) { nuFail('اكتب اسم العميل'); return; }
        if (!isMobile(cPhone2)) { nuFail('رقم الموبايل لازم ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015'); return; }
        if (!nAmt || nAmt <= 0) { nuFail('اكتب المبلغ'); return; }
        if (!cWho2) { nuFail('اكتب مين خد الآجل'); return; }
        var svc2 = findService(cKey2);
        if (!svc2) { nuFail('اختار الخدمة'); return; }
        var o2 = { id: nextOrderId(), ts: nowISO(), customer: { name: nName, phone: digits(cPhone2) },
          catId: svc2.cat.id, catTitle: svc2.cat.title, serviceId: svc2.svc.id, serviceName: svc2.svc.name,
          fields: [{ label: 'مين خد الآجل', value: cWho2 }], note: nNote, amount: nAmt, commission: 0, total: nAmt,
          status: 'done', paid: false, creditName: cWho2, payments: [],
          executedBy: (session() || {}).name || '', executedAt: nowISO() };
        var l3 = orders(); l3.unshift(o2); saveOrders(l3);
        addOp({ type: 'credit', customer: nName, phone: digits(cPhone2), service: svc2.svc.name, amount: nAmt, note: nNote, orderId: o2.id });
        toast('الطلب اتسجل آجل، ' + egp(nAmt));
        location.hash = '#/staff/ops'; render(); return;
      }
      if (nt === 'service') {
        var soKey2 = (document.getElementById('nu_svc') || {}).value;
        if (!nAmt || nAmt <= 0) { nuFail('اكتب المبلغ'); return; }
        var soSvc2 = findService(soKey2);
        addOp({ type: 'service', customer: nName || 'عميل', service: soSvc2 ? soSvc2.svc.name : '', catTitle: soSvc2 ? soSvc2.cat.title : '', amount: nAmt, note: nNote, channel: nCh });
        cashToast('العملية اتسجلت، ' + egp(nAmt));
        location.hash = '#/staff/ops'; render(); return;
      }
      if (nt === 'advance') {
        if (!nAmt || nAmt <= 0) { nuFail('اكتب المبلغ'); return; }
        addOp({ type: 'advance', customer: nName || 'سلفة', service: 'سلفة', amount: nAmt, note: nNote, channel: nCh });
        cashToast('التحصيل اتسجل، ' + egp(nAmt));
        location.hash = '#/staff/ops'; render(); return;
      }
      if (nt === 'cashout') {
        var coReason2 = (document.getElementById('nu_reason') || {}).value || '';
        if (nNote.length < 4) { nuFail('لازم تكتب البيان: خرج في إيه'); return; }
        if (!nAmt || nAmt <= 0) { nuFail('اكتب المبلغ'); return; }
        addOp({ type: 'cashout', customer: nName || 'بدون اسم', service: coReason2, note: nNote, amount: nAmt, channel: nCh });
        cashToast('المصروف اتسجل، ' + egp(nAmt));
        location.hash = '#/staff/ops'; render(); return;
      }
      return;
    }
    if (f.id === 'shift-form') {
      var balIn = {};
      Array.prototype.forEach.call(document.querySelectorAll('[data-ch]'), function (el) { balIn[el.getAttribute('data-ch')] = numVal(el.id); });
      var shErr = document.getElementById('sh_err');
      if (!balIn.drawer || balIn.drawer <= 0) { shErr.textContent = 'اكتب كاش الدرج اللي بتستلمه'; shErr.hidden = false; return; }
      var prev = currentShift();
      var sim1 = (document.getElementById('sh_sim1') || {}).value || '';
      var sim2 = (document.getElementById('sh_sim2') || {}).value || '';
      var oldSims = (prev && prev.sims) ? prev.sims.join(' / ') : '';
      saveShift({ bal: balIn, opening: balIn.drawer, vf1: balIn.vf1, vf2: balIn.vf2, sims: [sim1, sim2],
                  startedAt: (prev && prev.startedAt) || nowISO(),
                  by: (session() || {}).name || '', code: (session() || {}).code || '', counted: prev ? prev.counted : null });
      if (oldSims && oldSims !== (sim1 + ' / ' + sim2)) {
        logAudit({ action: 'تغيير شرائح الوردية', target: (session() || {}).name || '', before: oldSims, after: sim1 + ' / ' + sim2 });
      }
      toast('الوردية بدأت، كاش الدرج ' + egp(balIn.drawer));
      location.hash = '#/staff';
      render();
      return;
    }
    if (f.id === 'count-form') {
      var ctAmt = numVal('ct_amount');
      var cur = currentShift();
      if (!cur) { toast('ابدأ الوردية الأول من «بداية الوردية»'); return; }
      cur.counted = ctAmt;
      saveShift(cur);
      toast('الفرق اتحسب');
      render();
      return;
    }
    if (f.id === 'op-edit-form') {
      if (!isManager()) return;
      var eid = f.getAttribute('data-id');
      var rec2 = findOp(eid);
      if (!rec2) return;
      var nAmt = numVal('oe_amount');
      var eErr = document.getElementById('oe_err');
      if (!nAmt || nAmt <= 0) { eErr.textContent = 'اكتب المبلغ'; eErr.hidden = false; return; }
      var before = egp(rec2.amount) + ' · ' + (rec2.customer || '');
      rec2.amount = nAmt;
      rec2.customer = (document.getElementById('oe_who').value || '').trim() || rec2.customer;
      rec2.note = (document.getElementById('oe_note').value || '').trim();
      if (rec2.type === 'vf' && rec2.vfAmount) { rec2.simDelta = rec2.dir === 'out' ? nAmt + Number(rec2.commission || 0) : -(nAmt - Number(rec2.commission || 0)); }
      var all2 = ops();
      for (var ai = 0; ai < all2.length; ai++) if (all2[ai].id === eid) all2[ai] = rec2;
      saveOps(all2);
      logAudit({ action: 'edit', opId: eid, label: opLabelOf(rec2),
                 before: before, after: egp(rec2.amount) + ' · ' + (rec2.customer || '') });
      toast('التعديل اتحفظ');
      location.hash = '#/manager/ops';
      render();
      return;
    }
    if (f.id === 'fix-form') {
      var fid = f.getAttribute('data-id');
      var fo = findOp(fid);
      var ftxt = (document.getElementById('fx_text').value || '').trim();
      var fxErr = document.getElementById('fx_err');
      if (ftxt.length < 4) { fxErr.textContent = 'اكتب التصحيح المطلوب'; fxErr.hidden = false; return; }
      var cl2 = corrections();
      cl2.unshift({ id: 'CR-' + Date.now(), ts: nowISO(), by: (session() || {}).name || '', opId: fid,
        opLabel: fo ? opLabelOf(fo) : fid,
        text: ftxt, status: 'open' });
      saveCorrections(cl2);
      toast('الطلب اتبعت للمدير');
      location.hash = '#/staff/ops';
      render();
      return;
    }
    if (f.id === 'vf-form') {
      var vfSim = document.getElementById('vf_sim').value;
      var vfDir = f.getAttribute('data-d') === 'buy' ? 'recv' : 'send';
      var vfKind = f.getAttribute('data-m') === 'instapay' ? 'ip' : 'vf';
      var vfWho = (document.getElementById('vf_who').value || '').trim();
      var vfAmt = numVal('vf_amount');
      var vfFee = numVal('vf_fee');
      var vfErr = document.getElementById('vf_err');
      if (!vfAmt || vfAmt <= 0) { vfErr.textContent = 'اكتب مبلغ التحويل'; vfErr.hidden = false; return; }
      if (vfFee < 0 || vfFee >= vfAmt) { vfErr.textContent = 'العمولة لازم تكون أقل من مبلغ التحويل'; vfErr.hidden = false; return; }
      var recv = vfDir === 'recv';
      var cashDir = recv ? 'out' : 'in';
      var cash = Math.round((recv ? (vfAmt - vfFee) : (vfAmt + vfFee)) * 100) / 100;
      addOp({
        type: vfKind === 'ip' ? (recv ? 'ipbuy' : 'ipsell') : (recv ? 'vfbuy' : 'vfsell'),
        customer: vfWho || (vfKind === 'ip' ? 'عميل إنستاباي' : 'عميل فودافون كاش'),
        service: channelName(vfSim) + ' · ' + (recv ? 'استلام رصيد' : 'بيع رصيد'),
        amount: cash, dir: cashDir, channel: vfSim, channelDelta: recv ? vfAmt : -vfAmt,
        sim: vfSim, simDelta: recv ? vfAmt : -vfAmt,
        vfAmount: vfAmt, commission: vfFee
      });
      toast((recv ? 'المحفظة زادت ' + egp(vfAmt) + ' والكاش خرج ' : 'المحفظة قلت ' + egp(vfAmt) + ' والكاش دخل ') + egp(cash) + '، عمولة ' + egp(vfFee) + ' · كاش الدرج بقى ' + egp(drawerNow()));
      location.hash = '#/staff/ops';
      render();
      return;
    }
    if (f.id === 'cashout-form') {
      var coReason = document.getElementById('co_reason').value;
      var coNote = (document.getElementById('co_note').value || '').trim();
      var coWho = (document.getElementById('co_who').value || '').trim();
      var coAmt = numVal('co_amount');
      var coErr = document.getElementById('co_err');
      if (coNote.length < 4) { coErr.textContent = 'لازم تكتب البيان: خرج في إيه'; coErr.hidden = false; return; }
      if (!coAmt || coAmt <= 0) { coErr.textContent = 'اكتب المبلغ'; coErr.hidden = false; return; }
      addOp({ type: 'cashout', customer: coWho || 'بدون اسم', service: coReason, note: coNote, amount: coAmt,
              channel: (document.getElementById('co_ch') || {}).value || 'drawer' });
      cashToast('الخارج اتسجل، ' + egp(coAmt));
      location.hash = '#/staff/ops';
      render();
      return;
    }
    if (f.id === 'service-op-form') {
      var soKey = document.getElementById('so_svc').value;
      var soName = (document.getElementById('so_name').value || '').trim();
      var soAmt = numVal('so_amount');
      var soNote = (document.getElementById('so_note').value || '').trim();
      var soErr = document.getElementById('so_err');
      if (!soAmt || soAmt <= 0) { soErr.textContent = 'اكتب المبلغ'; soErr.hidden = false; return; }
      var soSvc = findService(soKey);
      addOp({ type: 'service', customer: soName || 'عميل', service: soSvc ? soSvc.svc.name : '', catTitle: soSvc ? soSvc.cat.title : '', amount: soAmt, note: soNote,
              channel: (document.getElementById('so_ch') || {}).value || 'fawry' });
      cashToast('العملية اتسجلت، ' + egp(soAmt));
      location.hash = '#/staff/ops';
      render();
      return;
    }
    if (f.id === 'advance-op-form') {
      var adName = (document.getElementById('ad_name').value || '').trim();
      var adAmt = numVal('ad_amount');
      var adNote = (document.getElementById('ad_note').value || '').trim();
      var adErr = document.getElementById('ad_err');
      if (!adAmt || adAmt <= 0) { adErr.textContent = 'اكتب المبلغ'; adErr.hidden = false; return; }
      addOp({ type: 'advance', customer: adName || 'سلفة', service: 'سلفة', amount: adAmt, note: adNote,
              channel: (document.getElementById('ad_ch') || {}).value || 'drawer' });
      cashToast('التحصيل اتسجل، ' + egp(adAmt));
      location.hash = '#/staff/ops';
      render();
      return;
    }
    if (f.id === 'handover-form') {
      var t = hvTotals();
      var hErr = document.getElementById('hv_err');
      if (!t.total || t.total <= 0) { hErr.textContent = 'اكتب المبلغ الإجمالي'; hErr.hidden = false; return; }
      var hv = {
        id: 'HV-' + (101 + handovers().length), ts: nowISO(), total: t.total,
        breakdown: {
          n200: Number(document.getElementById('hv_n200').value || 0),
          n100: Number(document.getElementById('hv_n100').value || 0),
          n50: Number(document.getElementById('hv_n50').value || 0),
          n20: Number(document.getElementById('hv_n20').value || 0),
          n10: Number(document.getElementById('hv_n10').value || 0),
          n5: Number(document.getElementById('hv_n5').value || 0),
          coins: Number(document.getElementById('hv_coins').value || 0)
        },
        note: (document.getElementById('hv_note').value || '').trim(),
        status: 'pending', by: (session() || {}).name || ''
      };
      var hl = handovers(); hl.unshift(hv); saveHandovers(hl);
      toast('التسليم اتسجل، مستني تأكيد المسؤول');
      location.hash = '#/handovers';
      render();
      return;
    }
    if (f.id === 'machine-form') {
      var mId = document.getElementById('mc_id').value;
      var mBal = Number(document.getElementById('mc_bal').value || 0);
      var who2 = (session() || {}).name || '';
      var ms = machines().map(function (m) {
        if (m.id === mId) { m.balance = mBal; m.updatedAt = nowISO(); m.updatedBy = who2; }
        return m;
      });
      saveMachines(ms);
      var lg = mlog();
      var cur = null;
      for (var j = 0; j < ms.length; j++) if (ms[j].id === mId) cur = ms[j];
      lg.unshift({ ts: nowISO(), machineId: mId, name: cur ? cur.name : mId, balance: mBal, by: who2 });
      saveMlog(lg.slice(0, 60));
      toast('الرصيد اتحدث');
      render();
      return;
    }
    if (f.id === 'svc-form') {
      var parts = currentParts();
      if (parts[0] === 'svc') goReview(parts[1], parts[2]);
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.hasAttribute && e.target.hasAttribute('data-hv')) { updateHvSum(); return; }
    if (e.target.id === 'q') { homeQuery = e.target.value; render(); return; }
    if (e.target.id === 'aq') { adminState.q = e.target.value; render(); return; }
    if (e.target.type === 'number' && e.target.id.indexOf('f_') === 0) {
      var chips = e.target.parentElement.parentElement.querySelector('[data-chips]');
      if (chips) Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
    }
  });

  window.addEventListener('hashchange', render);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
  }

  /* ================= v106: إعادة التهيئة + إشعارات المدير ================= */
  var NOTK = 'og_notifs_v1';
  var RESET_STEP = 1;
  function notifs() { return read(NOTK, []) || []; }
  function saveNotifs(l) { write(NOTK, (l || []).slice(0, 300)); }
  function unreadNotifs() { return notifs().filter(function (n) { return !n.read; }).length; }
  function pushNotif(n) {
    var l = notifs();
    var rec = Object.assign({
      id: 'N-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      ts: nowISO(), read: false
    }, n || {});
    l.unshift(rec); saveNotifs(l); return rec;
  }
  function markNotifsRead() {
    var l = notifs(), changed = false;
    l.forEach(function (n) { if (!n.read) { n.read = true; changed = true; } });
    if (changed) saveNotifs(l);
  }
  function arDateTime(iso) {
    try {
      var d = new Date(iso);
      var date = arDigits(d.getDate()) + ' ' + (AR_MONTHS[d.getMonth()] || '') + ' ' + arDigits(d.getFullYear());
      var t = d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      return date + ' · ' + arDigits(t);
    } catch (e) { return ''; }
  }
  function resetSnapshot() {
    var wallets = 0;
    channels().filter(function (c) { return c.kind !== 'cash'; }).forEach(function (c) {
      wallets += channelBalance(c.id).now;
    });
    return {
      ops: ops().length,
      orders: orders().length,
      claims: claims().length,
      drawer: channelBalance('drawer').now,
      wallets: Math.round(wallets * 100) / 100
    };
  }
  function renderReset() {
    var ses = session() || {};
    var snap = resetSnapshot();
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">إعادة تهيئة</h1>';
    html += '<p class="og-sub">بترجّع كل حسابات التطبيق لأصفار نضيفة قبل بداية الشغل.</p>';
    if (RESET_STEP === 1) {
      html += '<div class="og-note og-resetwarn">' +
        '<b>تحذير قبل ما تكمّل</b>' +
        'العملية دي بتصفّر كل حاجة جوه التطبيق: قايمة العمليات، دفتر الآجل، رصيد الدرج، أرصدة المحافظ والخدمات، والطلبات المعلقة. ' +
        'مفيش رجوع بعد التأكيد، والصفوف القديمة بتفضل محفوظة في الشيت. ملاحظة: الطلبات المحفوظة في السحابة بتفضل موجودة للرجوع ليها في «طلبات العملاء».</div>';
      html += '<div class="og-stats">' +
        '<div class="og-stat"><span>عمليات</span><b>' + arDigits(snap.ops) + '</b></div>' +
        '<div class="og-stat"><span>طلبات</span><b>' + arDigits(snap.orders) + '</b></div>' +
        '<div class="og-stat"><span>درج</span><b style="font-size:16px">' + egp(snap.drawer) + '</b></div>' +
        '<div class="og-stat"><span>محافظ</span><b style="font-size:16px">' + egp(snap.wallets) + '</b></div>' +
        '</div>';
      html += '<button class="og-btn og-btn--primary" data-act="reset-step2" type="button" style="margin-top:14px">فاهم، كمّل</button>';
    } else {
      html += '<div class="og-note og-resetwarn">' +
        'الخطوة الأخيرة: اكتب كلمة <b>تصفير</b> في الخانة اللي تحت، وبعدها اضغط الزرار الأحمر.</div>';
      html += '<div class="og-field"><label>كلمة التأكيد</label>' +
        '<input class="og-input" id="rst_word" autocomplete="off" placeholder="تصفير"><div class="og-err" id="err_rst" hidden></div></div>';
      html += '<button class="og-btn og-btn--primary" data-act="reset-do" type="button" style="background:linear-gradient(140deg,#C42439,#9E1B2E)!important;border-color:transparent">إعادة تهيئة نهائية</button>';
      html += '<button class="og-btn og-btn--ghost" data-act="reset-cancel" type="button" style="margin-top:8px">إلغاء</button>';
    }
    html += '</div></main>';
    return html;
  }
  function doReset() {
    var wordEl = document.getElementById('rst_word');
    var word = wordEl ? String(wordEl.value || '').trim() : '';
    if (word !== 'تصفير') {
      var e = document.getElementById('err_rst');
      if (e) { e.hidden = false; e.textContent = 'اكتب كلمة التأكيد زي ما هي: تصفير'; }
      if (wordEl) { wordEl.classList.add('is-err'); wordEl.focus(); }
      return;
    }
    var ses = session() || {};
    var snap = resetSnapshot();
    /* صفر كل حاجة: العمليات، الطلبات، دفتر الآجل، أرصدة الخدمات، الطلبات المعلقة */
    saveOps([]);
    saveOrders([]);
    write(CLAIMK, []);
    write('og_shifts_v1', {});
    var rec = {
      id: 'R-' + Date.now(), ts: nowISO(),
      by: ses.name || 'المدير', code: ses.code || '', role: ses.role || 'manager',
      removedOps: snap.ops, removedOrders: snap.orders,
      drawerBefore: snap.drawer, walletsBefore: snap.wallets
    };
    try { if (window.OG_SHEET && window.OG_SHEET.reset) window.OG_SHEET.reset(rec); } catch (err) {}
    if (ses.role !== 'manager') {
      pushNotif({
        title: 'الموظف ' + (ses.name || '') + ' عمل إعادة تهيئة',
        body: 'التاريخ والوقت: ' + arDateTime(rec.ts) + ' · رقم الموظف: ' + (ses.code || '—') +
              ' · اتشال ' + arDigits(snap.ops) + ' عملية و' + arDigits(snap.orders) + ' طلب.',
        kind: 'reset', by: ses.name || '', code: ses.code || '', at: rec.ts
      });
    }
    RESET_STEP = 1;
    toast('تمت إعادة التهيئة، كل الأرصدة بقت صفر');
    location.hash = '#/';
    render();
  }
  function renderManagerNotifs() {
    var list = notifs();
    markNotifsRead();
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">الإشعارات</h1>';
    html += '<p class="og-sub">كل إشعارات الإدارة، وبتتزامن مع أجهزة المدير.</p>';
    if (!list.length) {
      html += '<div class="og-empty">مفيش إشعارات لحد دلوقتي.</div>';
    } else {
      html += '<div class="og-list">' + list.map(function (n) {
        return '<div class="og-notif">' +
          '<b>' + esc(n.title || '') + '</b>' +
          '<span>' + esc(n.body || '') + '</span>' +
          '<i>' + arDateTime(n.ts) + '</i></div>';
      }).join('') + '</div>';
    }
    html += '</div></main>';
    return html;
  }

  /* ================= v111: المديونيات ================= */
  var DEBTK = 'og_debts_v1';
  function debts() { return read(DEBTK, []) || []; }
  function saveDebts(l) { write(DEBTK, l); }
  function debtPaid(d) {
    return Math.round((d.payments || []).reduce(function (t, p) { return t + Number(p.amount || 0); }, 0) * 100) / 100;
  }
  function debtRemainingOf(d) { return Math.round((Number(d.amount || 0) - debtPaid(d)) * 100) / 100; }
  function debtsRemaining() {
    return Math.round(debts().reduce(function (t, d) { return t + debtRemainingOf(d); }, 0) * 100) / 100;
  }
  function debtsSnapshot() {
    var groups = {};
    debts().forEach(function (d) {
      var ccode = canonCode(d.code || '');
      var key = digits(ccode) || ('n:' + (d.name || ''));
      if (!groups[key]) groups[key] = { code: ccode || d.code || '', name: d.name || '', amount: 0, paid: 0, remaining: 0 };
      groups[key].amount += Number(d.amount || 0);
      groups[key].paid += debtPaid(d);
      groups[key].remaining += debtRemainingOf(d);
    });
    var list = Object.keys(groups).map(function (k) {
      var g = groups[k];
      return { code: g.code, name: g.name, amount: Math.round(g.amount * 100) / 100,
        paid: Math.round(g.paid * 100) / 100, remaining: Math.round(g.remaining * 100) / 100 };
    });
    var total = list.reduce(function (t, g) { return t + g.amount; }, 0);
    var paid = list.reduce(function (t, g) { return t + g.paid; }, 0);
    return { list: list, total: Math.round(total * 100) / 100, paid: Math.round(paid * 100) / 100,
      remaining: Math.round((total - paid) * 100) / 100 };
  }
  function pushDebtsSnapshot() {
    try { if (window.OG_SHEET && window.OG_SHEET.debts) window.OG_SHEET.debts(debtsSnapshot()); } catch (e) {}
  }
  /* ================= v139: شاشات ربط ودمج الأكواد ================= */
  function renderLinkCustomer() {
    var list = customers().slice().sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || '')); });
    var codes = ledgerCodes();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">ربط عميل بكود</h1><p class="og-sub">اختار حساب عميل مسجل، واختار كوده من الدفتر، فيبقى كود واحد ورصيد واحد.</p>';
    html += '<div class="og-note">' + ic('info') + '<span>أي مديونية على كود تاني للعميل ده هتتنقل على الكود اللي تختاره، والكود القديم يبقى مرجع ليه.</span></div>';
    if (!list.length) {
      html += '<div class="og-empty">مفيش عملاء مسجلين في التطبيق لسه.</div>';
    } else {
      html += '<div class="og-card og-pad" style="margin-top:14px"><div class="og-field"><label>كود الدفتر اللي هيرتبط</label>' +
        '<select class="og-select og-code-ltr" id="lk_code" dir="ltr">' +
        (codes.length ? codes.map(function (c) { return '<option value="' + esc(c) + '" data-latin dir="ltr">' + esc(c) + '</option>'; }).join('')
                      : '<option value="">مفيش أكواد في الدفتر</option>') +
        '</select></div>' +
        '<div class="og-field"><label>أو اكتب كود جديد</label><input class="og-input og-code-ltr" id="lk_code_manual" type="text" dir="ltr" placeholder="OG_0015"></div></div>';
      list.forEach(function (c) {
        var cur = customerCode(c);
        html += '<div class="og-order-admin"><div class="og-spread"><div><b>' + esc(c.name || 'بدون اسم') + '</b>' +
          '<div class="og-small og-muted"><span dir="ltr" data-latin>' + esc(digits(c.phone)) + '</span> · كود: <span dir="ltr" data-latin>' + esc(cur || '—') + '</span></div></div>' +
          '<button class="og-mini-btn" data-act="link-code" data-phone="' + esc(c.phone) + '">اربط بالكود</button></div></div>';
      });
    }
    html += '</div></main>';
    return html;
  }

  function renderMergeCodes() {
    var codes = ledgerCodes();
    var m = merges();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">دمج كودين</h1><p class="og-sub">لو نفس العميل ظهر بكودين، اختار الكود اللي هيفضل والكود اللي هيتشال.</p>';
    html += '<div class="og-note">' + ic('info') + '<span>المبالغ والمدفوعات وكل الحركات بتتنقل على الكود اللي هيفضل، ومفيش حاجة بتضيع.</span></div>';
    if (codes.length < 2) {
      html += '<div class="og-empty">محتاج كودين على الأقل في الدفتر عشان تدمج.</div>';
    } else {
      var opts = codes.map(function (c) { return '<option value="' + esc(c) + '" data-latin dir="ltr">' + esc(c) + '</option>'; }).join('');
      html += '<div class="og-card og-pad" style="margin-top:14px">' +
        '<div class="og-field"><label>الكود اللي هيفضل</label><select class="og-select" id="mg_to">' + opts + '</select></div>' +
        '<div class="og-field"><label>الكود اللي هيتشال</label><select class="og-select" id="mg_from">' + opts + '</select></div>' +
        '<button class="og-btn og-btn--primary" data-act="merge-codes" type="button">ادمج الكودين</button></div>';
    }
    var keys = Object.keys(m);
    if (keys.length) {
      html += '<div class="og-section-title"><h2>عمليات دمج سابقة</h2></div>';
      html += keys.map(function (k) {
        return '<div class="og-order-admin"><div class="og-spread"><b><span dir="ltr" data-latin>' + esc(k) + '</span></b>' +
          '<span class="og-pill og-pill--done">اتدمج في <span dir="ltr" data-latin>' + esc(canonCode(k)) + '</span></span></div></div>';
      }).join('');
    }
    html += '</div></main>';
    return html;
  }

  function renderManagerDebts() {
    var list = debts().slice().sort(function (x, y) { return new Date(y.ts || 0) - new Date(x.ts || 0); });
    var snap = debtsSnapshot();
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<h1 class="og-h1">المديونيات</h1><p class="og-sub">مديونية كل عميل، اللي اتدفع، واللي فاضل عليه.</p>';
    html += '<div class="og-stats">' +
      '<div class="og-stat"><span>إجمالي المديونيات</span><b style="font-size:16px">' + egp(snap.total) + '</b></div>' +
      '<div class="og-stat"><span>اتسدد</span><b style="font-size:16px">' + egp(snap.paid) + '</b></div>' +
      '<div class="og-stat"><span>المتبقي</span><b style="font-size:16px">' + egp(snap.remaining) + '</b></div>' +
      '</div>';
    /* تسجيل مديونية */
    html += '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">تسجيل مديونية</h2>' +
      '<form class="og-form" id="debt-add" novalidate>' +
      '<div class="og-field"><label for="db_name">اسم العميل</label><input class="og-input" id="db_name" type="text" autocomplete="off"></div>' +
      '<div class="og-field"><label for="db_code">كود العميل</label><input class="og-input" id="db_code" type="text" dir="ltr" inputmode="numeric" placeholder="مثال: 13"></div>' +
      '<div class="og-field"><label for="db_phone">رقم الموبايل (اختياري، يظهر في حساب العميل)</label><input class="og-input" id="db_phone" type="tel" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div>' +
      '<div class="og-field"><label for="db_amount">المبلغ</label><input class="og-input" id="db_amount" type="text" inputmode="decimal" placeholder="10000"></div>' +
      '<div class="og-field"><label for="db_date">التاريخ</label><input class="og-input" id="db_date" type="date" value="' + nowISO().slice(0, 10) + '"></div>' +
      '<div class="og-field"><label for="db_note">ملاحظة</label><input class="og-input" id="db_note" type="text" placeholder="تفاصيل المديونية"></div>' +
      '<div class="og-err" id="err_debt" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">حفظ المديونية</button></form></div>';
    /* قايمة العملاء */
    if (!snap.list.length) {
      html += '<div class="og-empty" style="margin-top:14px">مفيش مديونيات مسجلة.</div>';
    } else {
      html += '<div class="og-section-title" style="margin-top:18px"><h2>مديونية العملاء</h2></div>';
      snap.list.forEach(function (g) {
        html += '<div class="og-order-admin"><div class="og-spread"><div><b>' + esc(g.name || 'بدون اسم') + '</b>' +
          '<div class="og-small og-muted">كود <span dir="ltr" data-latin>' + esc(g.code || '—') + '</span></div></div>' +
          '<span class="og-pill' + (g.remaining <= 0.01 ? ' og-pill--done' : '') + '">' +
          (g.remaining <= 0.01 ? 'متسدد بالكامل' : 'متبقي ' + egp(g.remaining)) + '</span></div>' +
          '<div class="og-small" style="margin-top:6px">الإجمالي ' + egp(g.amount) + ' · اتسدد ' + egp(g.paid) + '</div>';
        /* سداد سريع — بيظهر بس لو فيه متبقي */
        if (g.remaining > 0.01) {
          html += '<form class="og-form og-debt-pay" data-debt-code="' + esc(g.code) + '" style="margin-top:8px">' +
            '<div class="og-debt-payrow"><input class="og-input" data-dp-amount type="text" inputmode="decimal" placeholder="مبلغ السداد">' +
            '<select class="og-select" data-dp-method>' + channelOptions('drawer') + '</select>' +
            '<button class="og-mini-btn" type="submit">تسجيل سداد</button></div></form>';
        }
        html += '</div>';
      });
    }
    html += '</div></main>';
    return html;
  }

  boot();
})();
