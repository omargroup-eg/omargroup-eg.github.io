/* عمر جروب — طبقة الحفظ التلاتية
   ١) Firestore (مصدر الحقيقة) — موجودة في firebase-sync.js
   ٢) نسخة محلية على الجهاز (localStorage) — موجودة في write()
   ٣) جوجل شيت — POST لـApps Script Web App بعد كل حفظ
   لو رابط الشيت فاضي، الأبليكيشن بيكمل عادي والباقي بيشتغل.
   أي إرسال بيفشل بيتحفظ في طابور وبيتعاد لما النت يرجع. */
(function () {
  var QK = 'og_sheetq_v1';
  var sending = false;

  function cfgUrl() {
    var c = window.OG_CONFIG || {};
    return String(c.sheetUrl || '').trim();
  }
  function queue() {
    try { return JSON.parse(localStorage.getItem(QK) || '[]') || []; } catch (e) { return []; }
  }
  function saveQueue(l) {
    try { localStorage.setItem(QK, JSON.stringify(l.slice(-800))); } catch (e) {}
  }
  function enqueue(payload) {
    var l = queue();
    l.push({ at: new Date().toISOString(), payload: payload });
    saveQueue(l);
  }
  /* v115: أي رد مش {ok:true} = فشل، مهما كان كود الحالة */
  var failNotified = false;
  function notifyFail(reason) {
    try {
      document.dispatchEvent(new CustomEvent('og-sheet-fail', { detail: { reason: reason || '' } }));
    } catch (e) {}
    failNotified = true;
  }
  function post(payload) {
    var u = cfgUrl();
    if (!u) return Promise.reject(new Error('no-url'));
    var ctrl = null, timer = null;
    try { ctrl = new AbortController(); timer = setTimeout(function () { ctrl.abort(); }, 20000); } catch (e) {}
    return fetch(u, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (txt) {
        var j = null;
        try { j = JSON.parse(String(txt || '').trim()); } catch (e2) { j = null; }
        if (!j) throw new Error('bad-json');
        if (j.ok !== true) throw new Error('rejected:' + (j.error || j.message || 'ok=false'));
        return j;
      });
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }
  function flush() {
    if (sending) return;
    var u = cfgUrl();
    if (!u) return;
    var l = queue();
    if (!l.length) return;
    sending = true;
    var item = l[0];
    post(item.payload).then(function () {
      var cur = queue();
      cur.shift();
      saveQueue(cur);
      sending = false;
      if (cur.length) setTimeout(flush, 400);
    }).catch(function (err) {
      sending = false; /* هيتعاد في المحاولة الجاية */
      notifyFail(err && err.message);
    });
  }
  function push(payload) {
    if (!cfgUrl()) return;
    if (navigator.onLine === false) { enqueue(payload); notifyFail('offline'); return; }
    post(payload).catch(function (err) { enqueue(payload); notifyFail(err && err.message); });
  }

  /* v118: قراءة حالة المحل من الشيت عند الدخول */
  function pull() {
    var u = cfgUrl();
    if (!u) return Promise.reject(new Error('no-url'));
    var url = u + (u.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
    return fetch(url, { method: 'GET', cache: 'no-store', redirect: 'follow' })
      .then(function (res) {
        return res.text().then(function (txt) {
          var j = null;
          try { j = JSON.parse(String(txt || '').trim()); } catch (e) { j = null; }
          if (!j) throw new Error('bad-snapshot');
          if (j.ok !== true) throw new Error('rejected:' + (j.error || 'ok=false'));
          return j;
        });
      });
  }
  window.OG_SHEET = {
    pull: pull,
    /* v181: شبكة أمان — كل طلب بيتكتب في الشيت لو الرابط متظبط */
    order: function (o) {
      push({
        type: 'order',
        order: {
          ts: String(o.ts || new Date().toISOString()),
          id: String(o.id || ''),
          customer: String(o.customer || ''),
          phone: String(o.phone || ''),
          service: String(o.service || ''),
          amount: Number(o.amount || 0),
          status: String(o.status || ''),
          device: String(o.device || ''),
          staff: String(o.staff || '')
        }
      });
    },
    /* العملية بالعقد المتفق عليه */
    op: function (o) {
      push({
        type: 'op',
        op: {
          id: o.id, ts: o.ts, opType: o.opType,
          customerName: o.customerName || '', customerPhone: String(o.customerPhone == null ? '' : o.customerPhone),
          payNumber: String(o.payNumber == null ? '' : o.payNumber),
          customerCode: String(o.customerCode == null ? '' : o.customerCode),
          amount: Number(o.amount || 0), fee: Number(o.fee || 0),
          drawerDelta: Number(o.drawerDelta || 0),
          walletDelta: Number(o.walletDelta || 0),
          deferredDelta: Number(o.deferredDelta || 0),
          staffName: o.staffName || '', note: o.note || ''
        }
      });
    },
    /* v106: سجل إعادة التهيئة — بيترحّل لتاب «سجل» في الشيت */
    reset: function (r) {
      push({
        type: 'reset',
        reset: {
          id: String(r.id || ''), ts: String(r.ts || ''),
          by: String(r.by || ''), code: String(r.code || ''), role: String(r.role || ''),
          removedOps: Number(r.removedOps || 0), removedOrders: Number(r.removedOrders || 0),
          drawerBefore: Number(r.drawerBefore || 0), walletsBefore: Number(r.walletsBefore || 0)
        }
      });
    },
    /* v118: إعدادات المحل للسحابة (أكواد الموظفين، أرقام الدفع، إعدادات المدير) */
    settings: function (s) {
      push({ type: 'settings', settings: s || {} });
    },
    /* v111: مديونية جديدة */
    debt: function (d) {
      push({ type: 'debt', debt: {
        id: String(d.id || ''), code: String(d.code || ''), name: String(d.name || ''),
        phone: String(d.phone || ''), amount: Number(d.amount || 0), date: String(d.date || ''),
        note: String(d.note || ''), ts: String(d.ts || '')
      } });
    },
    /* سداد مديونية */
    debtPayment: function (p2) {
      push({ type: 'debtPayment', payment: {
        id: String(p2.id || ''), debtId: String(p2.debtId || ''), code: String(p2.code || ''),
        name: String(p2.name || ''), phone: String(p2.phone || ''), amount: Number(p2.amount || 0),
        method: String(p2.method || ''), ts: String(p2.ts || ''), by: String(p2.by || '')
      } });
    },
    /* لقطة «المديونيات الحالية» بالكامل */
    debts: function (s) {
      push({ type: 'debts', debts: {
        total: Number(s.total || 0), paid: Number(s.paid || 0), remaining: Number(s.remaining || 0),
        list: (s.list || []).map(function (g) {
          return { code: String(g.code || ''), name: String(g.name || ''), amount: Number(g.amount || 0),
            paid: Number(g.paid || 0), remaining: Number(g.remaining || 0) };
        }),
        ts: new Date().toISOString()
      } });
    },
    /* أرصدة الخزائن بعد أي تغيير */
    balance: function (b) {
      push({
        type: 'balance',
        drawer: Number(b.drawer || 0),
        wallet: Number(b.wallet || 0),
        deferred: Number(b.deferred || 0),
        ts: b.ts || new Date().toISOString()
      });
    },
    flush: flush,
    /* فحص إن الرابط شغال — Apps Script بيرد {ok:true} على ping */
    ping: function () {
      var u = cfgUrl();
      if (!u) return Promise.resolve({ ok: false, error: 'no-url' });
      return fetch(u + (u.indexOf('?') >= 0 ? '&' : '?') + 'type=ping', { method: 'GET', cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .catch(function (e) { return { ok: false, error: String(e && e.message || e) }; });
    },
    pending: function () { return queue().length; },
    url: cfgUrl
  };

  window.addEventListener('online', function () { flush(); });
  setInterval(flush, 30000);
  setTimeout(flush, 4000);
})();
