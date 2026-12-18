/* عمر جروب — طبقة المزامنة مع Firebase
   فكرة العمل: كل بيانات المحل بتتخزن في مستند واحد لكل نوع (settings/main …) في Firestore،
   والمتصفح بيفضل شغال من الذاكرة المحلية زي الأول (عشان يشتغل بدون نت)،
   وأي تعديل بيتبعت للمستند، وأي تعديل جاي من جهاز تاني بيوصل فوراً.
   v136: الطلبات بقت مستند لكل طلب في مجموعة orders، وكل الأجهزة بتسمعها لحظياً. */
(function () {
  var firebaseConfig = (window.OG_CONFIG && window.OG_CONFIG.firebase) || {
    apiKey: "AIzaSyAdWLW8MhrJ53xCOEHXqJuRpjDrnhtCaGk",
    authDomain: "omargroup-app.firebaseapp.com",
    projectId: "omargroup-app",
    storageBucket: "omargroup-app.firebasestorage.app",
    messagingSenderId: "105776368165",
    appId: "1:105776368165:web:3391c834db8cdaf5664dcc"
  };

  var app = null, auth = null, db = null;
  var DOC = null;                 // ref لمستند data/main
  var state = { uid: null, role: null, profile: null, online: false, loaded: false };
  var remoteCb = null;
  var pushTimer = null;
  var lastPushed = "";
  var readyResolve, readyReject;
  var ready = new Promise(function (res, rej) { readyResolve = res; readyReject = rej; });

  function init() {
    if (app) return ready;
    try {
      app = firebase.initializeApp(firebaseConfig);
      auth = firebase.auth();
      db = firebase.firestore();
      try { db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
      DOC = db.collection("data").doc("main");
      state.online = true;
      readyResolve(state);
    } catch (e) {
      readyReject(e);
    }
    return ready;
  }

  /* ---------- الدخول ---------- */

  // عميل: دخول مجهول تلقائي، والاسم والرقم بيتسجلوا في users/{uid}
  function ensureCustomer(name, phone) {
    init();
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      state.uid = auth.currentUser.uid;
      state.role = "customer";
      var ref0 = db.collection("users").doc(state.uid);
      var patch0 = { role: "customer" };
      if (name) patch0.name = name;
      if (phone) patch0.phone = phone;
      return ref0.set(patch0, { merge: true }).then(function () { return state; }).catch(function () { return state; });
    }
    return auth.signInAnonymously().then(function (cred) {
      state.uid = cred.user.uid;
      state.role = "customer";
      var ref = db.collection("users").doc(state.uid);
      var patch = { role: "customer" };
      if (name) patch.name = name;
      if (phone) patch.phone = phone;
      return ref.set(patch, { merge: true }).then(function () { return state; });
    });
  }

  // ضمان وجود مستخدم (مجهول للعميل) قبل أي قراءة أو كتابة
  function ensureAnon() {
    init();
    if (auth.currentUser) { state.uid = auth.currentUser.uid; return Promise.resolve(auth.currentUser); }
    return auth.signInAnonymously().then(function (c) { state.uid = c.user.uid; return c.user; });
  }

  // موظف/مسؤول/مدير: إيميل وباسورد، والدور بيتقرأ من users/{uid}
  function signInStaff(email, password) {
    init();
    return auth.signInWithEmailAndPassword(email, password).then(function (cred) {
      state.uid = cred.user.uid;
      return db.collection("users").doc(state.uid).get().then(function (snap) {
        if (!snap.exists) throw new Error("no-profile");
        var d = snap.data() || {};
        state.role = d.role || "staff";
        state.profile = d;
        return state;
      }).catch(function () { state.role = state.role || "staff"; return state; });
    });
  }

  /* v154: مفتاح المحل — بيتفتح وقت التشغيل، ومش مكتوب في config.js ولا في الإعدادات */
  var SHOP_BLOB = "Fyp9bg5eBm4BND9PGz4jTg==", SHOP_XK = "ogK9";
  function shopKey() {
    try {
      var s = atob(SHOP_BLOB), o = "";
      for (var i = 0; i < s.length; i++)
        o += String.fromCharCode(s.charCodeAt(i) ^ SHOP_XK.charCodeAt(i % SHOP_XK.length));
      return o;
    } catch (e) { return ""; }
  }
  function shopEmail(role) {
    return (role === "manager" ? "manager" : role === "supervisor" ? "supervisor" : "staff") + "@omargroup-app.com";
  }
  // دخول خلفي لحساب المحل: الموظف بيدخل بكوده وباسورده، والجهاز بياخد مفتاحه من نفسه
  var shopP = null, shopR = null;
  function shopSignIn(role) {
    init();
    var want = role === "manager" ? "manager" : role === "supervisor" ? "supervisor" : "staff";
    var cur = auth.currentUser;
    if (cur && cur.email === shopEmail(want)) {
      state.uid = cur.uid;
      if (!state.role) state.role = want;
      return Promise.resolve(state);
    }
    if (shopP && shopR === want) return shopP;
    var order = [want, "staff", "manager", "supervisor"].filter(function (v, i, a) { return a.indexOf(v) === i; });
    var i = 0;
    function next() {
      if (i >= order.length) return Promise.reject(new Error("shop-auth"));
      var r = order[i++];
      return auth.signInWithEmailAndPassword(shopEmail(r), shopKey()).then(function (cred) {
        state.uid = cred.user.uid;
        state.role = r;
        shopR = r;
        return db.collection("users").doc(cred.user.uid).get().then(function (snap) {
          if (snap.exists) {
            var d = snap.data() || {};
            if (d.role) state.role = d.role;
            state.profile = d;
          }
          return state;
        }).catch(function () { return state; });
      }).catch(function () { return next(); });
    }
    shopP = next().catch(function (e) { shopP = null; shopR = null; throw e; });
    return shopP;
  }

  function signOut() {
    init();
    state.uid = null; state.role = null; state.profile = null;
    shopP = null; shopR = null;
    return auth.signOut();
  }

  function current() {
    init();
    var u = auth.currentUser;
    if (u) { state.uid = u.uid; }
    return state;
  }

  /* ---------- قراءة وكتابة بيانات المحل ---------- */
  var COLLS = {
    settings: "settings/main",
    orders: "orders/main",
    machines: "machines/main",
    handovers: "handovers/main",
    debts: "machines/debts",
    amana: "machines/amana",
    catalog: "machines/catalog"
  };
  var cache = {};
  function docRef(path) {
    var p = path.split("/");
    return db.collection(p[0]).doc(p[1]);
  }

  function pull() {
    init();
    var keys = Object.keys(COLLS);
    return Promise.all(keys.map(function (k) {
      return docRef(COLLS[k]).get({ source: "server" }).then(function (s) {
        return s.exists ? (s.data().payload || null) : null;
      }).catch(function () {
        return docRef(COLLS[k]).get().then(function (s) {
          return s.exists ? (s.data().payload || null) : null;
        }).catch(function () { return null; });
      });
    })).then(function (vals) {
      var out = {}, any = false;
      keys.forEach(function (k, i) {
        if (vals[i] !== null && vals[i] !== undefined) { out[k] = vals[i]; cache[k] = JSON.stringify(vals[i]); any = true; }
      });
      state.loaded = true;
      return any ? out : null;
    });
  }

  function push(payload) {
    init();
    if (!payload) return Promise.resolve(false);
    var jobs = Object.keys(COLLS).map(function (k) {
      if (payload[k] === undefined) return Promise.resolve(false);
      var v = JSON.stringify(payload[k]);
      if (cache[k] === v) return Promise.resolve(false);
      cache[k] = v;
      return docRef(COLLS[k]).set({
        payload: payload[k],
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedBy: state.uid || null
      }, { merge: true }).then(function () { return true; }).catch(function () { cache[k] = null; return false; });
    });
    return Promise.all(jobs).then(function (r) { return r.some(Boolean); });
  }

  function watch(cb) {
    init();
    var latest = {}, unsub = [];
    Object.keys(COLLS).forEach(function (k) {
      unsub.push(docRef(COLLS[k]).onSnapshot(function (snap) {
        if (!snap.exists) return;
        var v = (snap.data() || {}).payload;
        if (v === undefined) return;
        var s = JSON.stringify(v);
        if (cache[k] === s) return;
        cache[k] = s;
        latest[k] = v;
        if (cb) cb(latest);
      }, function () {}));
    });
    return function () { unsub.forEach(function (u) { try { u(); } catch (e) {} }); };
  }

  /* ---------- قائمة الموظفين (أكواد + هاش بس) ---------- */
  /* v154: قايمة الموظفين + كود المدير + باسورده المشفّر.
     مكانها machines/staff لأن قواعد Firestore بتسمح لأجهزة المحل تقراها وتكتبها
     وتمنع أي زائر من برّه (staff/main ممنوع الكتابة عليها). */
  function staffDoc() { init(); return db.collection("machines").doc("staff"); }
  function pushStaff(list, extra) {
    init();
    var clean = (list || []).map(function (e) {
      return { code: String(e.code || ""), name: e.name || "", role: e.role || "staff",
               salt: e.salt || "", hash: e.hash || "", active: e.active !== false };
    });
    var doc = {
      employees: clean,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedBy: state.uid || null
    };
    if (extra) {
      if (extra.managerCode !== undefined) doc.managerCode = String(extra.managerCode || "");
      if (extra.managerSalt !== undefined) doc.managerSalt = String(extra.managerSalt || "");
      if (extra.managerHash !== undefined) doc.managerHash = String(extra.managerHash || "");
    }
    return staffDoc().set(doc, { merge: true }).then(function () { return true; }).catch(function () { return false; });
  }

  // v154: المستند كامل (الموظفين + كود المدير + باسورد المدير المشفّر)
  function pullShopStaff() {
    init();
    function get(src) {
      var opt = src ? { source: "server" } : undefined;
      return staffDoc().get(opt).then(function (s) { return s.exists ? (s.data() || {}) : null; });
    }
    return get(true).catch(function () { return get(false); }).catch(function () { return null; });
  }

  // v154: الإعدادات العامة (رقم الواتساب وغيره) — مقروءة لأي حد، عشان العميل يشوف الرقم الحالي
  function pullPublic() {
    init();
    var ref = db.collection("settings").doc("main");
    function pick(s) { return s.exists ? (s.data().payload || null) : null; }
    return ref.get({ source: "server" }).then(pick).catch(function () {
      return ref.get().then(pick).catch(function () { return null; });
    });
  }
  function pullStaff() {
    init();
    return staffDoc().get({ source: "server" }).then(function (s) {
      return s.exists ? (s.data().employees || []) : null;
    }).catch(function () {
      return staffDoc().get().then(function (s) {
        return s.exists ? (s.data().employees || []) : null;
      }).catch(function () { return null; });
    });
  }
  function watchStaff(cb) {
    init();
    return staffDoc().onSnapshot(function (snap) {
      if (!snap.exists) return;
      var l = (snap.data() || {}).employees;
      if (l && cb) cb(l);
    }, function () {});
  }

  /* =========================================================
     v136: الطلبات — مستند لكل طلب في مجموعة orders
     ========================================================= */
  function ordersCol() { init(); return db.collection("orders"); }

  function cleanOrder(o) {
    var out = {
      orderId: String(o.id || o.orderId || ""),
      customerUid: state.uid || null,
      customerName: (o.customer || {}).name || "",
      customerPhone: (o.customer || {}).phone || "",
      catId: o.catId || "",
      catTitle: o.catTitle || "",
      serviceId: o.serviceId || "",
      serviceName: o.serviceName || "",
      fields: (o.fields || []).map(function (f) { return { label: String(f.label || ""), value: String(f.value || "") }; }),
      note: o.note || "",
      amount: Number(o.amount || 0),
      commission: Number(o.commission || 0),
      total: Number(o.total || 0),
      status: o.status || "new",
      sortKey: o.ts || new Date().toISOString(),
      clientTs: o.ts || new Date().toISOString(),
      waMode: o.waMode || "app",
      takenByName: "", takenByCode: "", takenByUid: "", takenAtIso: "",
      doneByName: "", doneAtIso: "", cancelByName: "", cancelAtIso: "",
      log: [{ status: o.status || "new", by: (o.customer || {}).name || "", code: "", at: o.ts || new Date().toISOString() }]
    };
    return out;
  }

  // إنشاء طلب جديد: بيرجع { docId, orderId }
  function addOrder(o) {
    init();
    return ensureAnon().then(function () {
      var data = cleanOrder(o);
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      var docId = 'o-' + String(data.orderId || Date.now()).replace(/[^A-Za-z0-9-]/g, '');
      var ref = ordersCol().doc(docId);
      return ref.set(data).then(function () { return { docId: ref.id, orderId: data.orderId }; });
    });
  }

  function mapDocs(snap) {
    var out = [];
    snap.forEach(function (doc) {
      var d = doc.data() || {};
      if (!d || !d.orderId) return;      // مستندات مساعدة (orders/main) مش طلبات
      d.docId = doc.id;
      out.push(d);
    });
    return out;
  }

  // كل الطلبات (موظف/مدير): تحديث لحظي
  function watchOrders(cb, onErr) {
    init();
    return ordersCol().onSnapshot(function (snap) {
      if (cb) cb(mapDocs(snap));
    }, function (err) { if (onErr) onErr(err); });
  }

  // طلبات عميل واحد: تحديث لحظي (بيتابع تغيّر المستخدم كمان)
  function watchCustomerOrders(cb, onErr) {
    init();
    var unsub = null, uid = null;
    function start(u) {
      if (u === uid) return;
      uid = u;
      if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
      if (!u) { if (cb) cb([]); return; }
      unsub = ordersCol().where("customerUid", "==", u).onSnapshot(function (snap) {
        if (cb) cb(mapDocs(snap));
      }, function (err) { if (onErr) onErr(err); });
    }
    ensureAnon().then(function (u) { start(u.uid); }).catch(function () {});
    try { auth.onAuthStateChanged(function (u) { start(u ? u.uid : null); }); } catch (e) {}
    return function () { if (unsub) { try { unsub(); } catch (e) {} } };
  }

  // استلام الطلب: أول واحد بس اللي ياخده (transaction)
  function claimOrder(docId, by) {
    init();
    var ref = ordersCol().doc(docId);
    var who = by || {};
    var now = new Date().toISOString();
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists) return { ok: false, reason: "missing" };
        var d = snap.data() || {};
        if (d.status && d.status !== "new") {
          return { ok: false, reason: "taken", status: d.status, by: d.takenByName || d.doneByName || "" };
        }
        tx.update(ref, {
          status: "inprogress",
          takenByName: who.name || "",
          takenByCode: String(who.code || ""),
          takenByUid: state.uid || null,
          takenAtIso: now,
          takenAt: firebase.firestore.FieldValue.serverTimestamp(),
          log: (d.log || []).concat([{ status: "inprogress", by: who.name || "", code: String(who.code || ""), at: now }])
        });
        return { ok: true };
      });
    });
  }

  // تغيير الحالة: تم التسليم / ملغي / رجوع جديد
  function setOrderStatus(docId, status, by) {
    init();
    var ref = ordersCol().doc(docId);
    var who = by || {};
    var now = new Date().toISOString();
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists) return { ok: false, reason: "missing" };
        var d = snap.data() || {};
        var patch = {
          status: status,
          log: (d.log || []).concat([{ status: status, by: who.name || "", code: String(who.code || ""), at: now }])
        };
        if (status === "done") {
          patch.doneByName = who.name || "";
          patch.doneAtIso = now;
          patch.doneAt = firebase.firestore.FieldValue.serverTimestamp();
          if (!d.takenByName) { patch.takenByName = who.name || ""; patch.takenByCode = String(who.code || ""); patch.takenByUid = state.uid || null; }
        } else if (status === "cancel") {
          patch.cancelByName = who.name || "";
          patch.cancelAtIso = now;
        } else if (status === "new") {
          patch.takenByName = ""; patch.takenByCode = ""; patch.takenByUid = ""; patch.takenAtIso = "";
        }
        tx.update(ref, patch);
        return { ok: true, prev: d.status || "new" };
      });
    });
  }

  /* ---------- v156: تقرير كل يوم (مستند لكل يوم، وقسم لكل جهاز) ---------- */
  function reportDoc(day) {
    init();
    return db.collection("machines").doc("report-" + String(day || "").replace(/[^0-9-]/g, ""));
  }
  function saveReport(day, data) {
    init();
    if (!day || !data) return Promise.resolve(false);
    var patch = { day: day, updatedAt: firebase.firestore.FieldValue.serverTimestamp(), updatedBy: state.uid || null };
    patch.devices = {};
    patch.devices[String(data.deviceId || "d0")] = data;
    return reportDoc(day).set(patch, { merge: true }).then(function () { return true; }).catch(function () { return false; });
  }
  function pullReport(day) {
    init();
    return reportDoc(day).get({ source: "server" }).then(function (s) {
      return s.exists ? (s.data() || {}) : null;
    }).catch(function () {
      return reportDoc(day).get().then(function (s) { return s.exists ? (s.data() || {}) : null; }).catch(function () { return null; });
    });
  }

  /* ---------- الاعتراضات ---------- */

  function createDispute(d) {
    init();
    return db.collection("disputes").add({
      customerUid: state.uid || null,
      customerName: d.customerName || "",
      customerPhone: d.customerPhone || "",
      orderId: d.orderId || "",
      movementLabel: d.movementLabel || "",
      amount: d.amount || 0,
      note: d.note || "",
      status: "open",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  function listDisputes() {
    init();
    return db.collection("disputes").orderBy("createdAt", "desc").limit(200).get()
      .then(function (q) {
        var out = [];
        q.forEach(function (doc) { var d = doc.data() || {}; d.id = doc.id; out.push(d); });
        return out;
      });
  }

  function resolveDispute(id, verdict, note, byName) {
    init();
    return db.collection("disputes").doc(id).update({
      status: verdict,                     // accepted | rejected
      resolutionNote: note || "",
      resolvedBy: byName || "",
      resolvedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  window.OGCloud = {
    init: init, ready: ready,
    ensureCustomer: ensureCustomer, ensureAnon: ensureAnon,
    signInStaff: signInStaff, signOut: signOut, current: current,
    pull: pull, push: push, watch: watch, addOrder: addOrder,
    watchOrders: watchOrders, watchCustomerOrders: watchCustomerOrders,
    claimOrder: claimOrder, setOrderStatus: setOrderStatus,
    pushStaff: pushStaff, pullStaff: pullStaff, pullShopStaff: pullShopStaff,
    pullPublic: pullPublic, shopSignIn: shopSignIn, watchStaff: watchStaff,
    createDispute: createDispute, listDisputes: listDisputes, resolveDispute: resolveDispute,
    saveReport: saveReport, pullReport: pullReport
  };
})();
