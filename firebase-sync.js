/* عمر جروب — طبقة المزامنة مع Firebase
   فكرة العمل: كل بيانات المحل بتتخزن في مستند واحد data/main في Firestore،
   والمتصفح بيفضل شغال من الذاكرة المحلية زي الأول (عشان يشتغل بدون نت)،
   وأي تعديل بيتبعت للمستند، وأي تعديل جاي من جهاز تاني بيوصل فوراً. */
(function () {
  var firebaseConfig = {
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
    return auth.signInAnonymously().then(function (cred) {
      state.uid = cred.user.uid;
      state.role = "customer";
      var ref = db.collection("users").doc(state.uid);
      return ref.set({
        role: "customer",
        name: name || "",
        phone: phone || "",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true }).then(function () { return state; });
    });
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
      });
    });
  }

  function signOut() {
    init();
    state.uid = null; state.role = null; state.profile = null;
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
    handovers: "handovers/main"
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
  function staffDoc() { init(); return db.collection("staff").doc("main"); }
  function pushStaff(list) {
    init();
    var clean = (list || []).map(function (e) {
      return { code: String(e.code || ""), name: e.name || "", role: e.role || "staff",
               salt: e.salt || "", hash: e.hash || "", active: e.active !== false };
    });
    return staffDoc().set({
      employees: clean,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedBy: state.uid || null
    }, { merge: true }).then(function () { return true; }).catch(function () { return false; });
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

  /* ---------- طلبات العملاء ---------- */
  function addOrder(o) {
    init();
    var u = auth.currentUser;
    var ref = db.collection("orders").doc(String(o.id || ("ord-" + Date.now())));
    return ref.set({
      orderId: o.id || "",
      customerUid: u ? u.uid : null,
      customerName: (o.customer || {}).name || "",
      customerPhone: (o.customer || {}).phone || "",
      serviceName: o.serviceName || "",
      catTitle: o.catTitle || "",
      fields: o.fields || [],
      note: o.note || "",
      amount: o.amount || 0,
      total: o.total || 0,
      status: o.status || "new",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      clientTs: o.ts || ""
    }, { merge: true });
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
    ensureCustomer: ensureCustomer, signInStaff: signInStaff, signOut: signOut, current: current,
    pull: pull, push: push, watch: watch, addOrder: addOrder,
    pushStaff: pushStaff, pullStaff: pullStaff, watchStaff: watchStaff,
    createDispute: createDispute, listDisputes: listDisputes, resolveDispute: resolveDispute
  };
})();
