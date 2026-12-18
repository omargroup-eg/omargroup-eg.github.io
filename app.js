!(function () {
  "use strict";
  var t = window.OG_CONFIG || {},
    e = {
      brand: t.brand || "عمر جروب",
      tagline: t.tagline || "شحن · فواتير · تحويل · تكنولوجيا",
      whatsapp: t.whatsapp || "201227372220",
      waOrders: !0,
      commissionPercent: 0,
      commissionFixed: 0,
      rechargePresets: [5, 10, 15, 20, 25, 50, 100],
      storeNote: "السعر بيتحدد من المحل، وبيتبعتلك على واتساب قبل التنفيذ.",
    },
    a = "og_settings_v1",
    n = "og_orders_v1",
    o = "og_session_v1",
    i = "og_draft_v1";
  function s(t, e) {
    try {
      var a = localStorage.getItem(t);
      return a ? JSON.parse(a) : e;
    } catch (t) {
      return e;
    }
  }
  function r(t, e) {
    try {
      localStorage.setItem(t, JSON.stringify(e));
    } catch (t) {}
    w[t] &&
      (function () {
        if (y || !window.OGCloud || !_()) return;
        try {
          window.OGCloud.push({
            settings: cleanSettings(s("og_settings_v1", {})),
            handovers: s("og_handovers_v1", []),
            machines: s("og_machines_v1", null),
            mlog: s("og_mlog_v1", []),
            notifs: s("og_notifs_v1", []),
            debts: s("og_debts_v1", []),
            catalog: s("og_catalog_v1", []),
            amana: s("og_amana_v1", []),
            savedAt: new Date().toISOString(),
          });
        } catch (t) {}
      })();
  }
  var SECRET_KEYS = ["staffPass","managerPass","supervisorPass","staffUser","managerUser","supervisorUser"];
  function cleanSettings(o) {
    var c = {};
    if (o) for (var q in o) Object.prototype.hasOwnProperty.call(o, q) && (c[q] = o[q]);
    SECRET_KEYS.forEach(function (q) { delete c[q]; });
    return c;
  }
  function l() {
    var t = u().ads;
    return (
      "string" == typeof t && (t = t.split("\n")),
      (t && t.length && ("object" != typeof t || t.length)) ||
        (t = (window.OG_CONFIG || {}).ads || []),
      t && t.length
        ? t
            .map(function (t) {
              if ("string" == typeof t) {
                var e = t.split("|").map(function (t) {
                  return (t || "").trim();
                });
                return {
                  t: e[0] || "",
                  d: e[1] || "",
                  url: e[2] || "",
                  c: "b" === e[3] ? "b" : "a",
                };
              }
              return t || {};
            })
            .filter(function (t) {
              return t.t;
            })
        : []
    );
  }
  function d(t) {
    var e = t.logo
        ? '<span class="og-ad-logo"><img src="' + W(t.logo) + '" alt=""></span>'
        : "",
      a =
        t.row && t.row.length
          ? '<div class="og-ad-row">' +
            t.row
              .map(function (t) {
                return (
                  "<figure>" +
                  (t.img ? '<img src="' + W(t.img) + '" alt="">' : "") +
                  (t.t ? "<figcaption>" + W(t.t) + "</figcaption>" : "") +
                  "</figure>"
                );
              })
              .join("") +
            "</div>"
          : "";
    return (
      '<a class="og-ad og-ad--' +
      ("b" === t.c ? "b" : "a") +
      '"' +
      (t.url ? ' href="' + W(t.url) + '" target="_blank" rel="noopener"' : "") +
      '><i class="og-blob" aria-hidden="true"></i>' +
      e +
      (t.partner ? '<em class="og-ad-tag">إعلان شريك</em>' : "") +
      "<b>" +
      W(t.t) +
      "</b>" +
      (t.d ? "<p>" + W(t.d) + "</p>" : "") +
      a +
      (t.url
        ? '<span class="og-ad-cta">' + W(t.cta || "اعرف أكتر") + "</span>"
        : "") +
      '<span class="og-ad-credit" dir="rtl"><span class="og-ad-credit-a">تم التنفيذ بواسطة</span> <span dir="ltr" class="og-ad-credit-b">Mr: Muhammad Ashraf</span> <span dir="ltr" class="og-ad-credit-c">— 01287479146</span></span></a>'
    );
  }
  function c() {
    var t = document.getElementById("og_rail");
    if ((t && t.remove(), !(window.innerWidth < 1100))) {
      var e,
        a,
        n = document.createElement("aside");
      ((n.id = "og_rail"),
        (n.className = "og-rail"),
        n.setAttribute("aria-label", "إعلانات وشركاء"),
        (n.innerHTML =
          ((e =
            '<div class="og-railcard"><h3 class="og-rail-h">' +
            z("bag") +
            'شركاء وخدمات</h3><div class="og-logogrid">' +
            [
              "./icons/instapay.png",
              "./icons/machine_fawry.png",
              "./icons/tel_orange.png",
              "./icons/tel_etisalat.png",
              "./icons/googleplay.png",
              "./icons/egyptair.png",
            ]
              .map(function (t) {
                return '<span><img src="' + t + '" alt=""></span>';
              })
              .join("") +
            "</div></div>"),
          (a = l()).length &&
            (e +=
              '<div class="og-railcard"><h3 class="og-rail-h">' +
              z("bolt") +
              'إعلانات وعروض</h3><div class="og-ads-rail">' +
              a.map(d).join("") +
              "</div></div>"),
          e +
            '<div class="og-railcard"><h3 class="og-rail-h">' +
            z("shield") +
            'خدمات المحل</h3><div class="og-railfeat"><a href="#/">' +
            z("phone") +
            '<span>شحن رصيد</span></a><a href="#/">' +
            z("receipt") +
            '<span>فواتير ومرافق</span></a><a href="#/">' +
            z("transfer") +
            '<span>تحويل فلوس</span></a><a href="#/">' +
            z("bag") +
            "<span>أجهزة وإكسسوار</span></a></div></div>")),
        document.body.appendChild(n));
    }
  }
  function u() {
    var t = s(a, {}),
      n = Object.assign({}, e, t || {});
    return (n.whatsapp || (n.whatsapp = e.whatsapp), n);
  }
  function p(t) {
    var e = Object.assign(u(), t || {});
    return (r(a, e), e);
  }
  var g = null,
    v = null;
  function m() {
    return g || s(n, []) || [];
  }
  function f(t) {
    r(n, t);
  }
  function h() {
    return s(o, null);
  }
  function b(t) {
    r(o, t);
  }
  var y = !1,
    w = {
      og_settings_v1: 1,
      og_orders_v1: 1,
      og_handovers_v1: 1,
      og_machines_v1: 1,
      og_mlog_v1: 1,
      og_disputes_v1: 1,
      og_payclaims_v1: 1,
      og_ops_v1: 1,
      og_notifs_v1: 1,
      og_debts_v1: 1,
      og_catalog_v1: 1,
      og_amana_v1: 1,
    };
  function _() {
    var t = (h() || {}).role;
    return "staff" === t || "supervisor" === t || "manager" === t;
  }
  function x(t) {
    if (t) {
      y = !0;
      try {
        (t.settings && r("og_settings_v1", t.settings),
          t.orders && r("og_orders_v1", t.orders),
          t.handovers && r("og_handovers_v1", t.handovers),
          t.machines && r("og_machines_v1", t.machines),
          t.mlog && r("og_mlog_v1", t.mlog),
          t.notifs && r("og_notifs_v1", t.notifs),
          t.debts && r("og_debts_v1", t.debts),
          t.catalog && (r("og_catalog_v1", t.catalog), syncCustomCatalog()),
          t.amana && r("og_amana_v1", t.amana));
      } finally {
        y = !1;
      }
    }
  }
  function E() {
    window.OGCloud &&
      _() &&
      window.OGCloud.pull()
        .then(function (t) {
          (t && (x(t), Gn()),
            window.OGCloud.watch(function (t) {
              (x(t), Gn());
            }));
        })
        .catch(function () {});
  }
  function B(t) {
    if (!window.OGCloud || !window.OGCloud.shopSignIn) return void (M = "auth");
    var role = "manager" === t ? "manager" : "supervisor" === t ? "supervisor" : "staff";
    ((M = ""), Gn());
    window.OGCloud.shopSignIn(role)
      .then(function () {
        ((M = ""),
          E(),
          (function () {
            if (j) {
              try { j(); } catch (e) {}
              j = null;
            }
            q._on = !1;
          })(),
          q(),
          Gn());
      })
      .catch(function () {
        ((M = "auth"), Gn());
      });
  }
  function C() {
    if (window.OG_SHEET && window.OG_SHEET.pull && !C._on) {
      C._on = !0;
      try {
        window.OG_SHEET.pull()
          .then(function (t) {
            var e = (t && t.debts && t.debts.list) || [];
            e.length && (r("og_sheet_debts_v1", e), Gn());
          })
          .catch(function () {
            C._on = !1;
          });
      } catch (t) {
        C._on = !1;
      }
    }
  }
  function N(t) {
    var e = {};
    for (var a in t)
      Object.prototype.hasOwnProperty.call(t, a) && (e[a] = t[a]);
    return (
      (e.docId = t.docId || ""),
      (e.id = t.orderId || t.id || t.docId),
      (e.ts = t.sortKey || t.clientTs || dt()),
      (e.customer = {
        name: t.customerName || (t.customer || {}).name || "",
        phone: t.customerPhone || (t.customer || {}).phone || "",
      }),
      (e.status = t.status || "new"),
      (e.executedBy = t.doneByName || t.takenByName || ""),
      (e.at = (function (t) {
        return Date.parse(t.ts || t.sortKey || "") || 0;
      })(e)),
      e
    );
  }
  function O(t) {
    return t.sort(function (t, e) {
      return e.at - t.at;
    });
  }
  function S() {
    try {
      var t = window.AudioContext || window.webkitAudioContext;
      if (!t) return;
      var e = S._ac || (S._ac = new t()),
        a = e.createOscillator(),
        n = e.createGain();
      ((a.type = "sine"),
        (a.frequency.value = 880),
        (n.gain.value = 1e-4),
        a.connect(n),
        n.connect(e.destination));
      var o = e.currentTime;
      (n.gain.exponentialRampToValueAtTime(0.16, o + 0.02),
        n.gain.exponentialRampToValueAtTime(1e-4, o + 0.45),
        a.start(o),
        a.stop(o + 0.5));
    } catch (t) {}
  }
  function A() {
    if (!_()) return 0;
    var t = Number(s("og_ordseen_v1", 0) || 0);
    return m().filter(function (e) {
      return "new" === e.status && e.at > t;
    }).length;
  }
  var M = "",
    j = null;
  function q() {
    window.OGCloud &&
      window.OGCloud.watchOrders &&
      _() &&
      !q._on &&
      ((q._on = !0),
      (j = window.OGCloud.watchOrders(
        function (t) {
          var e = O(
              (t || []).map(N).filter(function (t) {
                return t.id;
              }),
            ),
            a = g;
          g = e;
          try {
            localStorage.setItem(n, JSON.stringify(e.slice(0, 300)));
          } catch (t) {}
          if (a) {
            var o = e.filter(function (t) {
              return (
                "new" === t.status &&
                !a.some(function (e) {
                  return e.docId === t.docId;
                })
              );
            });
            o.length &&
              (rt(
                "طلب جديد: " +
                  o[0].serviceName +
                  " — " +
                  (o[0].customer.name || "عميل"),
              ),
              S(),
              (document.title = "● " + u().brand));
          }
          ((M = ""), Gn());
        },
        function () {
          ((M = "perm"), Gn());
        },
      )));
  }
  function D() {
    window.OGCloud &&
      window.OGCloud.watchCustomerOrders &&
      !_() &&
      !D._on &&
      ((D._on = !0),
      window.OGCloud.watchCustomerOrders(
        function (t) {
          ((v = O(
            (t || []).map(N).filter(function (t) {
              return t.id;
            }),
          )),
            Gn());
        },
        function () {},
      ));
  }
  function T() {
    if (v) return v;
    var t = h();
    return m().filter(function (e) {
      return !t || !t.phone || X((e.customer || {}).phone) === X(t.phone);
    });
  }
  function G(t) {
    if (
      window.OGCloud &&
      window.OGCloud.claimOrder &&
      ((G._tried = G._tried || {}), !G._tried[t])
    ) {
      G._tried[t] = 1;
      var e = h() || {};
      window.OGCloud.claimOrder(t, { name: e.name || "", code: e.code || "" })
        .then(function (t) {
          t && t.ok
            ? rt("الطلب بقى باسمك — قيد التنفيذ")
            : t &&
              "taken" === t.reason &&
              rt(
                "الطلب ده اتنفّذ بواسطة " +
                  (t.by || "حد تاني") +
                  " — حالته " +
                  We(t.status),
              );
        })
        .catch(function () {});
    }
  }
  var L = {
      phone:
        '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
      wifi: '<path d="M4.5 11.5a11 11 0 0 1 15 0"/><path d="M7.8 15a6.4 6.4 0 0 1 8.4 0"/><circle cx="12" cy="18.3" r="1.1"/>',
      bolt: '<path d="M13 2.5 5 13.5h5.5L10.5 21.5 19 10.5h-5.6L13 2.5z"/>',
      cap: '<path d="M2.5 8.2 12 4l9.5 4.2L12 12.4 2.5 8.2z"/><path d="M6.5 10.4v4.6c0 1.9 2.6 3.1 5.5 3.1s5.5-1.2 5.5-3.1v-4.6"/>',
      receipt:
        '<path d="M6 2.8h12v18.4l-3-2-3 2-3-2-3 2V2.8z"/><path d="M9 8h6M9 11.6h6M9 15.2h3.5"/>',
      shield:
        '<path d="M12 3.2 19 6v6c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6l7-2.8z"/><path d="M9.2 11.8l2 2 3.6-3.8"/>',
      heart:
        '<path d="M12 20.3S4.8 16 4.8 10.9A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.2 2.9c0 5.1-7.2 9.4-7.2 9.4z"/>',
      gamepad:
        '<rect x="2.2" y="7" width="19.6" height="10" rx="4.4"/><path d="M7 10.2v3.6M5.2 12h3.6"/><circle cx="16.2" cy="11" r="1"/><circle cx="18.4" cy="13.4" r="1"/>',
      plane:
        '<path d="M10.4 20.8l2.2-6.1 8.4-4.4-1-2-9.2 3.2-4.2-5.2H4.3l2.1 6.2-3.9 2.1.9 2 4.9-1.1 1.2 5.3h.9z"/>',
      ticket:
        '<path d="M3.5 8.2a2.2 2.2 0 0 1 0 4.4v3.2a1.6 1.6 0 0 0 1.6 1.6h13.8a1.6 1.6 0 0 0 1.6-1.6v-3.2a2.2 2.2 0 0 1 0-4.4V5a1.6 1.6 0 0 0-1.6-1.6H5.1A1.6 1.6 0 0 0 3.5 5v3.2z"/><path d="M14.2 4.2v2M14.2 9.4v2M14.2 14.4v2"/>',
      transfer:
        '<path d="M4 8.2h13.5l-3.2-3.2"/><path d="M20 15.8H6.5l3.2 3.2"/>',
      doc: '<path d="M6.5 2.8h7.2l4.3 4.3v14.1H6.5V2.8z"/><path d="M13.5 2.9v4.3h4.2"/><path d="M9.4 12.5h6M9.4 16h6"/>',
      bag: '<path d="M4.8 8h14.4l-1.1 12.2H5.9L4.8 8z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>',
      search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/>',
      chevron: '<path d="M9 6l6 6-6 6"/>',
      back: '<path d="M15 6l-6 6 6 6"/>',
      orders:
        '<path d="M7 3.2h10v17.6H7z"/><path d="M10 8h4M10 11.6h4M10 15.2h2.5"/>',
      check: '<path d="M20 6.5 9.5 17 4 11.5"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>',
      wa: '<path d="M20.4 11.6a8.4 8.4 0 0 1-12.3 7.4L3.6 20.4l1.4-4.4a8.4 8.4 0 1 1 15.4-4.4z"/><path d="M8.9 8.6c.4-.1.9.6 1.1 1 .2.5-.4.9-.5 1.2-.1.3 1 1.8 1.8 2.3.5.3.9.5 1.2.2.3-.3.6-.8.9-.8.3 0 1.4.7 1.5 1 .1.3-.2 1.2-.6 1.4-.5.3-1.5.3-2.6-.3-1.6-.8-2.9-2.3-3.4-3.5-.3-.9-.1-1.6.2-1.9.2-.3.4-.6.4-.6z"/>',
      install:
        '<path d="M12 3.5v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
      lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
      user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20.4c0-3.6 3.2-5.8 7.2-5.8s7.2 2.2 7.2 5.8"/>',
      bell: '<path d="M6.5 9.2a5.5 5.5 0 1 1 11 0c0 3.4 1.3 4.6 1.8 5.2H4.7c.5-.6 1.8-1.8 1.8-5.2Z"/><path d="M10 17.6a2 2 0 0 0 4 0"/>',
      refresh:
        '<path d="M20 11.5a8 8 0 1 0-2.6 5.9"/><path d="M20 4.6v6.2h-6.2"/>',
      gear: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.6 7.9l1.9 1.1M17.5 15l1.9 1.1M4.6 16.1l1.9-1.1M17.5 9l1.9-1.1"/>',
      wallet:
        '<path d="M3.5 7.5h13.8a3.2 3.2 0 0 1 3.2 3.2v6.3a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.5z"/><path d="M3.5 7.5V6.2a2 2 0 0 1 2-2h9.6"/><circle cx="16.6" cy="13.4" r="1.1"/>',
      play: '<path d="M8 5.2 19 12 8 18.8V5.2z"/>',
      pause: '<path d="M9 5.5v13M15 5.5v13"/>',
      next: '<path d="M6 5.5 14 12 6 18.5z"/><path d="M18 5.5v13"/>',
      book: '<path d="M4.5 5.2c3-1.2 5.6-1.2 7.5 0 1.9-1.2 4.5-1.2 7.5 0v13.4c-3-1.2-5.6-1.2-7.5 0-1.9-1.2-4.5-1.2-7.5 0V5.2z"/><path d="M12 5.4v13.2"/>',
      trash:
        '<path d="M4.8 7h14.4"/><path d="M9.4 7V5.2h5.2V7"/><path d="M6.6 7l.9 12.8h9l.9-12.8"/>',
    },
    H = 0;
  function z(t, e) {
    var a = (window.OG_ICONS3D || {})[t];
    if (a) {
      var n = "_" + ++H;
      return (
        '<svg class="og-i3d ' +
        (e || "") +
        '" viewBox="0 0 48 48" aria-hidden="true">' +
        String(a).replace(/(id="|url\(#)([A-Za-z0-9_-]+)/g, function (t, e, a) {
          return e + a + n;
        }) +
        "</svg>"
      );
    }
    return (
      '<svg class="' +
      (e || "") +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (L[t] || "") +
      "</svg>"
    );
  }
  function F(t, e, a, n) {
    return Object.assign({ key: t, label: e, type: a }, n || {});
  }
  var P = [
      {
        id: "recharge",
        title: "شحن رصيد",
        icon: "phone",
        desc: "أورنج · فودافون · اتصالات · وي",
        services: [
          {
            id: "orange",
            name: "أورنج",
            kind: "recharge",
            img: "./icons/tel_orange.png?v=2",
          },
          {
            id: "vodafone",
            name: "فودافون",
            kind: "recharge",
            img: "./icons/tel_vodafone.png?v=2",
          },
          {
            id: "etisalat",
            name: "اتصالات",
            kind: "recharge",
            img: "./icons/tel_etisalat.png?v=4",
          },
          {
            id: "we",
            name: "وي",
            kind: "recharge",
            img: "./icons/tel_we.png?v=2",
          },
        ],
      },
      {
        id: "bills",
        title: "فواتير",
        icon: "receipt",
        desc: "أرضي · إنترنت · محمول",
        services: [
          {
            id: "mobile-bundle",
            name: "تجديد باقة",
            icon: "sim",
            img: "./icons/svc_mobile.svg?v=1",
            fields: [
              F("bundle", "اسم الباقة أو فئتها", "text", {
                placeholder: "مثال: باقة ٢٠٠٠ دقيقة",
              }),
              F("target", "رقم الموبايل", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
              F("amount", "قيمة الباقة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "landline-bill",
            name: "دفع فاتورة أرضي",
            icon: "doc",
            fields: [
              F("target", "رقم التليفون الأرضي", "landline", {
                placeholder: "02xxxxxxxx",
              }),
              F("amount", "قيمة الفاتورة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "landline-renew",
            name: "تليفون أرضي",
            icon: "receipt",
            fields: [
              F("target", "رقم التليفون الأرضي", "landline", {
                placeholder: "02xxxxxxxx",
              }),
              F("amount", "قيمة الاشتراك", "amount", { optional: !0 }),
            ],
          },
          {
            id: "internet",
            name: "فاتورة إنترنت",
            icon: "wifi",
            img: "./icons/svc_mobile.svg?v=1",
            fields: [
              F("entity", "الشركة", "select", {
                options: ["وي", "أورنج", "فودافون", "اتصالات", "شركة أخرى"],
              }),
              F("account", "رقم الخط أو الحساب", "text", {}),
              F("amount", "قيمة الفاتورة", "amount", { optional: !0 }),
            ],
          },
        ],
      },
      {
        id: "utilities",
        title: "مرافق",
        icon: "bolt",
        desc: "كهرباء · مياه · غاز",
        services: [
          {
            id: "elec",
            name: "كهرباء",
            icon: "bolt",
            img: "./icons/svc_elec.svg?v=1",
            fields: [
              F("account", "رقم العداد أو الاشتراك", "text", {
                placeholder: "رقم المشترك",
              }),
              F("amount", "قيمة الفاتورة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "water",
            name: "مياه",
            icon: "drop",
            img: "./icons/svc_water.svg?v=1",
            fields: [
              F("account", "رقم الاشتراك", "text", {}),
              F("amount", "قيمة الفاتورة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "gas",
            name: "غاز طبيعي",
            icon: "flame",
            img: "./icons/svc_gas.svg?v=1",
            fields: [
              F("account", "رقم الاشتراك", "text", {}),
              F("amount", "قيمة الفاتورة", "amount", { optional: !0 }),
            ],
          },
        ],
      },
      {
        id: "installments",
        title: "أقساط وتمويل",
        icon: "receipt",
        desc: "قروض · تمويل أصغر · أقساط تأمين",
        services: [
          {
            id: "loans",
            name: "قروض وأقساط",
            icon: "receipt",
            img: "./icons/svc_bank.svg?v=1",
            fields: [
              F("entity", "الجهة أو الشركة", "text", {
                placeholder: "مثال: فاليو / أمان / تمويلي",
              }),
              F("account", "رقم العقد أو العميل", "text", {}),
              F("amount", "قيمة القسط", "amount", { optional: !0 }),
            ],
          },
          {
            id: "microfinance",
            name: "تمويل أصغر",
            icon: "receipt",
            fields: [
              F("entity", "الجهة", "text", {
                placeholder: "مثال: ريفي / سندة",
              }),
              F("account", "رقم العميل أو العقد", "text", {}),
              F("amount", "قيمة القسط", "amount", { optional: !0 }),
            ],
          },
          {
            id: "insurance",
            name: "قسط تأمين",
            icon: "shield",
            img: "./icons/svc_bank.svg?v=1",
            fields: [
              F("entity", "شركة التأمين", "text", {}),
              F("account", "رقم الوثيقة", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
        ],
      },
      {
        id: "education",
        title: "مدارس وجامعات",
        icon: "cap",
        desc: "مصاريف جامعة · مدارس · رسوم امتحانات",
        services: [
          {
            id: "university",
            name: "مصاريف جامعة",
            icon: "cap",
            img: "./icons/svc_univ.svg?v=1",
            fields: [
              F("entity", "الجامعة والكلية", "text", {
                placeholder: "مثال: جامعة الزقازيق، تجارة",
              }),
              F("account", "كود الطالب أو رقم الجلوس", "text", {}),
              F("amount", "المبلغ المطلوب", "amount", { optional: !0 }),
            ],
          },
          {
            id: "school",
            name: "مصاريف مدارس",
            icon: "cap",
            fields: [
              F("entity", "المدرسة", "text", {}),
              F("account", "اسم الطالب أو كود ولي الأمر", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "exam-fees",
            name: "رسوم امتحانات",
            icon: "doc",
            fields: [
              F("entity", "الجهة", "text", {}),
              F("account", "رقم الجلوس أو الكود", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
        ],
      },
      {
        id: "gov",
        title: "خدمات حكومية وغرامات",
        icon: "shield",
        desc: "مخالفات · رخصة قيادة · تجنيد · نقابات",
        services: [
          {
            id: "traffic",
            name: "مخالفات مرورية",
            icon: "doc",
            fields: [
              F("plate", "رقم اللوحة", "text", {}),
              F("account", "رقم المخالفة", "text", { optional: !0 }),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "license",
            name: "رسوم رخصة قيادة",
            icon: "doc",
            fields: [
              F("account", "رقم الرخصة أو الطلب", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "military",
            name: "رسوم التجنيد",
            icon: "shield",
            fields: [
              F("account", "الرقم القومي أو رقم الموقف", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "syndicate",
            name: "اشتراك نقابة",
            icon: "doc",
            fields: [
              F("entity", "النقابة", "text", {
                placeholder: "مثال: نقابة المهندسين",
              }),
              F("account", "رقم العضوية", "text", {}),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
        ],
      },
      {
        id: "tickets",
        title: "تذاكر وتحويلات",
        icon: "ticket",
        desc: "طيران · قطارات · تحويل فلوس",
        services: [
          {
            id: "flight",
            name: "تذاكر طيران",
            icon: "plane",
            img: "./icons/egyptair.png?v=2",
            fields: [
              F("entity", "شركة الطيران", "text", { optional: !0 }),
              F("route", "المسار", "text", { placeholder: "من، إلى" }),
              F("date", "تاريخ السفر", "date", { optional: !0 }),
              F("qty", "عدد التذاكر", "number", { placeholder: "1" }),
              F("amount", "الميزانية أو المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "train",
            name: "تذاكر قطارات",
            icon: "plane",
            img: "./icons/enr.png?v=2",
            fields: [
              F("route", "المسار", "text", { placeholder: "من، إلى" }),
              F("date", "تاريخ السفر", "date", { optional: !0 }),
              F("qty", "عدد التذاكر", "number", { placeholder: "1" }),
              F("amount", "المبلغ", "amount", { optional: !0 }),
            ],
          },
          {
            id: "vodafone-cash",
            name: "فودافون كاش",
            icon: "transfer",
            img: "./icons/tel_vodafone.png?v=2",
            fields: [
              F("target", "رقم المحفظة اللي هتحوّل عليه", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
              F("amount", "المبلغ", "amount"),
            ],
          },
          {
            id: "orange-cash",
            name: "أورنج كاش",
            icon: "transfer",
            img: "./icons/tel_orange.png?v=2",
            fields: [
              F("target", "رقم المحفظة اللي هتحوّل عليه", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
              F("amount", "المبلغ", "amount"),
            ],
          },
          {
            id: "etisalat-money",
            name: "اتصالات موني",
            icon: "transfer",
            img: "./icons/tel_etisalat.png?v=4",
            fields: [
              F("target", "رقم المحفظة اللي هتحول عليه", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
              F("amount", "المبلغ", "amount"),
            ],
          },
          {
            id: "we-pay",
            name: "وي كاش / وي باي",
            icon: "transfer",
            img: "./icons/tel_we.png?v=2",
            fields: [
              F("target", "رقم المحفظة اللي هتحوّل عليه", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
              F("amount", "المبلغ", "amount"),
            ],
          },
          {
            id: "instapay",
            name: "إنستاباي",
            icon: "transfer",
            img: "./icons/instapay.png?v=1",
            fields: [
              F("target", "رقم الموبايل أو عنوان إنستاباي", "text", {
                placeholder: "name@instapay أو 01xxxxxxxxx",
              }),
              F("amount", "المبلغ", "amount"),
            ],
          },
        ],
      },
      {
        id: "fawrypay",
        title: "فوري باي",
        icon: "wallet",
        desc: "دفع خدمات من خلال فوري باي",
        services: [
          {
            id: "pay",
            name: "فوري باي",
            icon: "wallet",
            fields: [
              F("account", "كود الخدمة أو رقم الحساب", "text", {
                placeholder: "الكود اللي على الإيصال",
              }),
              F("amount", "المبلغ", "amount", {}),
            ],
          },
        ],
      },
      {
        id: "products",
        title: "منتجات",
        icon: "bag",
        desc: "سماعات، شواحن، بطاريات، اسكرينات",
        services: [
          {
            id: "earbuds",
            name: "سماعات",
            icon: "headphones",
            kind: "product",
          },
          { id: "charger", name: "شواحن", icon: "plug", kind: "product" },
          { id: "battery", name: "بطاريات", icon: "battery", kind: "product" },
          { id: "screen", name: "اسكرينات", icon: "screen", kind: "product" },
          { id: "keyboard", name: "كيبورد", icon: "keyboard", kind: "product" },
          { id: "mouse", name: "ماوس", icon: "mouse", kind: "product" },
        ],
      },
      {
        id: "more",
        title: "كروت وتبرعات",
        icon: "doc",
        desc: "ألعاب، كروت، تبرعات",
        services: [
          {
            id: "psn",
            name: "بلايستيشن",
            icon: "gamepad",
            img: "./icons/playstation.png?v=2",
            fields: [
              F("item", "نوع الكارت أو الفئة", "text", {
                placeholder: "مثال: 10$ / Plus",
              }),
              F("amount", "القيمة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "xbox",
            name: "إكس بوكس",
            icon: "gamepad",
            img: "./icons/xbox.png?v=2",
            fields: [
              F("item", "نوع الكارت أو الفئة", "text", {}),
              F("amount", "القيمة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "steam",
            name: "ستيم",
            icon: "gamepad",
            img: "./icons/steam.png?v=2",
            fields: [
              F("item", "نوع الكارت أو الفئة", "text", {}),
              F("amount", "القيمة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "googleplay",
            name: "جوجل بلاي / آيتيونز",
            icon: "gamepad",
            fields: [
              F("item", "المتجر والفئة", "text", {}),
              F("amount", "القيمة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "games",
            name: "ألعاب أونلاين",
            icon: "gamepad",
            fields: [
              F("item", "اسم اللعبة والباقة", "text", {
                placeholder: "مثال: ببجي ٦٠٠ شدة",
              }),
              F("account", "الآيدي أو رقم الحساب", "text", {}),
              F("amount", "القيمة", "amount", { optional: !0 }),
            ],
          },
          {
            id: "donate",
            name: "تبرع",
            icon: "heart",
            fields: [
              F("entity", "الجهة", "select", {
                options: [
                  "مصر الخير",
                  "بنك الطعام المصري",
                  "جمعية الأورمان",
                  "تحيا مصر",
                  "رسالة",
                  "جهة أخرى",
                ],
              }),
              F("amount", "قيمة التبرع", "amount"),
            ],
          },
        ],
      },
    ],
    R = [
      F("item", "الموديل أو الوصف", "text", {
        placeholder: "اكتب اسم الجهاز أو الموديل اللي عايزه",
      }),
      F("qty", "الكمية", "number", { placeholder: "1" }),
      F("note", "ملاحظات", "textarea", {
        optional: !0,
        placeholder: "لون، ضمان، أي تفاصيل تانية",
      }),
    ];
  function V(t) {
    for (var e = 0; e < P.length; e++) if (P[e].id === t) return P[e];
    return null;
  }
  /* v169: كتالوج المدير — منتجات وخدمات مضافة من الإعدادات ومتزامنة من السحابة */
  var OG_CAT = "og_catalog_v1";
  function ogCashChannel(id) {
    if (!id || "drawer" === id) return !0;
    var list = _a() || [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return "cash" === list[i].kind;
    return !1;
  }
  function catItems() {
    return s(OG_CAT, []) || [];
  }
  function catSave(list) {
    r(OG_CAT, list || []);
  }
  function catAdminHtml() {
    var items = catItems(),
      cats = P.filter(function (c) { return !c.__customCat; }).map(function (c) { return { id: c.id, title: c.title }; }),
      h = '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">المنتجات والخدمات</h2>' +
        '<p class="og-small og-muted">أي منتج تضيفه هنا بيظهر في شاشة العميل على كل الأجهزة فوراً، من غير تحديث ولا نشر.</p>';
    if (items.length) {
      h += '<div style="margin-top:10px">' + items.map(function (it, i) {
        return '<div class="og-order-admin" style="margin-bottom:8px"><div class="og-small og-muted">' +
          W((V(it.catId) || {}).title || it.catTitle || "منتجات المحل") + (it.hidden ? " · مخفي" : "") + "</div>" +
          '<div class="og-emprow"><input class="og-input" id="cn_' + i + '" type="text" value="' + W(it.name || "") + '" placeholder="اسم المنتج">' +
          '<input class="og-input" id="cp_' + i + '" type="text" inputmode="decimal" value="' + W(String(it.price == null ? "" : it.price)) + '" placeholder="السعر" style="max-width:110px"></div>' +
          '<div class="og-spread" style="gap:6px;margin-top:6px"><button type="button" class="og-mini-btn" data-act="cat-save" data-i="' + i + '">حفظ</button>' +
          '<button type="button" class="og-mini-btn" data-act="cat-hide" data-i="' + i + '">' + (it.hidden ? "إظهار" : "إخفاء") + "</button>" +
          '<button type="button" class="og-mini-btn og-mini-btn--del" data-act="cat-del" data-i="' + i + '">مسح</button></div></div>';
      }).join("") + "</div>";
    } else h += '<div class="og-small og-muted" style="margin-top:8px">مفيش منتجات مضافة لحد دلوقتي.</div>';
    h += '<form class="og-form" id="cat-add" novalidate style="margin-top:12px">' +
      '<div class="og-field"><label for="ca_name">اسم المنتج أو الخدمة</label><input class="og-input" id="ca_name" type="text" autocomplete="off"></div>' +
      '<div class="og-field"><label for="ca_price">السعر (ج.م)</label><input class="og-input" id="ca_price" type="text" inputmode="decimal" placeholder="اتركه فاضي لو السعر بيتحدد وقت الطلب"></div>' +
      '<div class="og-field"><label for="ca_cat">القسم</label><select class="og-input" id="ca_cat">' +
      cats.map(function (c) { return '<option value="' + W(c.id) + '">' + W(c.title) + "</option>"; }).join("") +
      '<option value="__new">قسم جديد</option></select></div>' +
      '<div class="og-field"><label for="ca_newcat">اسم القسم الجديد (لو اخترت «قسم جديد»)</label><input class="og-input" id="ca_newcat" type="text" placeholder="مثال: إكسسوارات"></div>' +
      '<div class="og-err" id="err_cat" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">إضافة المنتج</button></form></div>';
    return h;
  }
  function syncCustomCatalog() {
    var items = catItems();
    (P.forEach(function (c) {
      c.services && (c.services = c.services.filter(function (x) { return !x.__custom; }));
    }),
      (function () {
        for (var i = P.length - 1; i >= 0; i--) P[i].__customCat && P.splice(i, 1);
      })());
    items.forEach(function (it) {
      if (!it || it.hidden || !it.name) return;
      var cid = it.catId || "store",
        cat = V(cid);
      (cat ||
        ((cat = { id: cid, title: it.catTitle || "منتجات المحل", icon: "box", desc: it.catDesc || "", services: [], __customCat: !0 }),
        P.push(cat)),
        cat.services.push({
          id: it.id,
          name: it.name,
          icon: it.icon || "box",
          kind: "custom",
          price: Number(it.price || 0),
          __custom: !0,
          fields: [
            F("qty", "الكمية", "number", { placeholder: "1" }),
            F("amount", "المبلغ", "amount", { presets: Number(it.price || 0) > 0 ? [Number(it.price)] : [] }),
            F("note", "ملاحظات", "textarea", { optional: !0 }),
          ],
        }));
    });
  }
  var U = [
    {
      title: "شحن رصيد",
      keys: [
        "recharge|orange",
        "recharge|vodafone",
        "recharge|etisalat",
        "recharge|we",
      ],
    },
    {
      title: "فواتير",
      keys: [
        "bills|mobile-bundle",
        "bills|landline-bill",
        "bills|landline-renew",
        "bills|internet",
      ],
    },
    {
      title: "مرافق",
      keys: ["utilities|elec", "utilities|water", "utilities|gas"],
    },
    { title: "مصاريف الجامعات", keys: ["education|university"] },
    {
      title: "الأقساط الشهرية: البنوك والشركات والتأمينات",
      keys: [
        "installments|loans",
        "installments|microfinance",
        "installments|insurance",
      ],
    },
    { title: "فوري باي", keys: ["fawrypay|pay"] },
    { title: "أخرى", keys: [] },
  ];
  function Y(t, e) {
    if (!t) return null;
    for (var a = 0; a < t.services.length; a++)
      if (t.services[a].id === e) return t.services[a];
    return null;
  }
  function $(t) {
    return t
      ? "product" === t.kind
        ? R
        : "recharge" === t.kind
          ? [
              F("chargeType", "نوع الشحن", "seg", {
                options: ["شحن على الهوا", "شحن فكة"],
              }),
              F("amount", "القيمة", "amount", { presets: u().rechargePresets }),
              F("target", "الرقم اللي هيتم الشحن عليه", "tel", {
                placeholder: "01xxxxxxxxx",
              }),
            ]
          : t.fields || []
      : [];
  }
  function W(t) {
    return String(null == t ? "" : t).replace(/[&<>"']/g, function (t) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[t];
    });
  }
  function J(t) {
    var e = X(t);
    return e
      ? (/^1[0-9]{9}$/.test(e)
          ? (e = "0" + e)
          : /^20[0-9]{10}$/.test(e) && (e = "+" + e),
        e)
      : "";
  }
  function X(t) {
    return String(t || "")
      .replace(/[\u0660-\u0669]/g, function (t) {
        return String(Z.indexOf(t));
      })
      .replace(/[^0-9]/g, "");
  }
  var Z = "٠١٢٣٤٥٦٧٨٩";
  function K(t) {
    /* v172: الأرقام في كل الشاشات بالأرقام الإنجليزية (0-9) زي ما محمد طلب */
    return String(null == t ? "" : t);
  }
  function Q(t) {
    return String(null == t ? "" : t)
      .replace(/[٠-٩]/g, function (t) {
        return String(Z.indexOf(t));
      })
      .replace(/[٬،]/g, "")
      .replace(/,/g, "");
  }
  function tt(t) {
    var e = document.getElementById(t);
    if (!e) return 0;
    var a = Q(e.value).replace(/[^0-9.]/g, "");
    return Number(a || 0);
  }
  function et(t) {
    var e = Number(t || 0);
    return e < 0
      ? "⁦−" +
          K(Math.abs(e).toLocaleString("en-US", { maximumFractionDigits: 2 })) +
          "⁩ ج.م"
      : K(e.toLocaleString("en-US", { maximumFractionDigits: 2 })) + " ج.م";
  }
  function at(t) {
    return (
      '<span dir="ltr" data-latin style="unicode-bidi:isolate">' +
      W(t) +
      "</span>"
    );
  }
  function nt(t) {
    return (t < 10 ? "0" : "") + t;
  }
  function ot(t) {
    try {
      var e = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Cairo",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: !1,
        }),
        a = {};
      return (
        e.formatToParts(t).forEach(function (t) {
          "literal" !== t.type && (a[t.type] = t.value);
        }),
        {
          d: Number(a.day),
          m: Number(a.month),
          y: Number(a.year),
          h: Number(a.hour) % 24,
          mi: Number(a.minute),
        }
      );
    } catch (e) {
      return {
        d: t.getDate(),
        m: t.getMonth() + 1,
        y: t.getFullYear(),
        h: t.getHours(),
        mi: t.getMinutes(),
      };
    }
  }
  function it(t) {
    var e = new Date(t);
    if (isNaN(e.getTime())) return "";
    var a = ot(e),
      n = a.h < 12 ? "ص" : "م",
      o = a.h % 12 || 12;
    return (
      K(nt(a.d) + "/" + nt(a.m) + "/" + a.y + " - " + nt(o) + ":" + nt(a.mi)) +
      " " +
      n
    );
  }
  function st(t) {
    return '<span dir="ltr">' + W(it(t)) + "</span>";
  }
  function rt(t, e) {
    var a = document.getElementById("toast");
    a &&
      ((a.textContent = t),
      a.classList.add("is-on"),
      clearTimeout(rt._t),
      (rt._t = setTimeout(function () {
        a.classList.remove("is-on");
      }, e || 2600)));
  }
  function lt(t) {
    return /^01[0125][0-9]{8}$/.test(X(t));
  }
  function dt() {
    return new Date().toISOString();
  }
  function ct(t) {
    var e = u(),
      a = [];
    return (
      a.push("طلب جديد من تطبيق " + e.brand),
      a.push("رقم الطلب: " + t.id),
      a.push("العميل: " + t.customer.name + "، " + t.customer.phone),
      a.push("الخدمة: " + t.catTitle + "، " + t.serviceName),
      (t.fields || []).forEach(function (t) {
        a.push(t.label + ": " + t.value);
      }),
      null != t.amount &&
        (a.push("المبلغ: " + et(t.amount)),
        t.commission > 0 &&
          (a.push("العمولة: " + et(t.commission)),
          a.push("الإجمالي: " + et(t.total)))),
      t.note && a.push("ملاحظات: " + t.note),
      a.push("التاريخ: " + it(t.ts)),
      a.join("\n")
    );
  }
  function ut(t) {
    var e = X(t);
    if (!e) return "";
    for (; "0" === e.charAt(0);) e = e.slice(1);
    return e
      ? 0 === e.indexOf("20")
        ? e
        : 10 === e.length && "1" === e.charAt(0)
          ? "20" + e
          : e
      : "";
  }
  function pt(t) {
    return (
      !!t &&
      (!!/^20[1][0125][0-9]{8}$/.test(t) || (t.length >= 11 && t.length <= 15))
    );
  }
  function gt(t) {
    return (
      "https://wa.me/" + ut(u().whatsapp) + "?text=" + encodeURIComponent(t)
    );
  }
  function vt() {
    var t = ut(u().whatsapp);
    return pt(t) && "201000000000" !== t;
  }
  function mt(e) {
    e = e || {};
    var a = u(),
      n = "";
    e.back &&
      (n +=
        '<button class="og-back" data-act="back">' +
        z("back") +
        "رجوع</button>");
    var o,
      i = "";
    return (
      e.right && (i = e.right),
      _() &&
        !1 !== e.bell &&
        ((o = A()),
        (i =
          '<a class="og-iconbtn og-bell" href="' +
          (an() ? "#/manager/orders" : "#/staff/orders") +
          '" aria-label="طلبات العملاء">' +
          z("bell") +
          (o ? '<i class="og-bell-n">' + K(o) + "</i>" : "") +
          "</a>" +
          i)),
      (_() &&
        (i =
          (M || !1 === navigator.onLine
            ? '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;padding:5px 9px;border-radius:999px;background:rgba(255,120,90,.18);color:#FFB3A3;white-space:nowrap">● مش متصل</span>'
            : '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;padding:5px 9px;border-radius:999px;background:rgba(217,245,107,.16);color:#D9F56B;white-space:nowrap">● متصل</span>') +
          i)),
      '<header class="og-top"><div class="og-wrap">' +
        (e.back ? n : "") +
        '<a class="og-brand" href="#/"><img src="' +
        W(t.logo || "./icons/logo-omar.svg") +
        '" alt=""><div><b>' +
        W(a.brand) +
        "</b><span>" +
        W(a.tagline) +
        '</span></div></a><div class="og-top-actions"><span id="og-quran-bar" class="og-qbar"></span>' +
        i +
        "</div></div></header>"
    );
  }
  function ft() {
    return (
      '<a class="og-iconbtn" href="#/orders" aria-label="طلباتي">' +
      z("orders") +
      "</a>"
    );
  }
  function ht() {
    return (
      '<footer class="og-foot"><div>نسخة تجريبية · v181 · ' +
      W(u().brand) +
      "</div></footer>"
    );
  }
  var bt = [
    { n: "فوري", src: "./icons/machine_fawry.png" },
    { n: "سوبر باي", src: "./icons/machine_superpay.png" },
    { n: "بساطة", src: "./icons/machine_basata.png" },
    { n: "طلقة", src: "./icons/machine_tal2a.png" },
  ];
  function yt() {
    if (!document.querySelector(".og-splash")) {
      var t = document.createElement("div");
      ((t.className = "og-splash"),
        (t.innerHTML =
          '<div class="og-splash-mark"><b>عمر جروب</b><span>خدمات الدفع والشحن</span></div><div class="og-splash-row">' +
          bt
            .map(function (t) {
              return (
                '<span class="og-sp-tile"><img src="' +
                t.src +
                '" alt="' +
                t.n +
                '"></span>'
              );
            })
            .join("") +
          '</div><div class="og-splash-line"></div>'),
        document.body.appendChild(t),
        setTimeout(function () {
          (t.classList.add("is-out"),
            setTimeout(function () {
              t.parentNode && t.parentNode.removeChild(t);
            }, 400));
        }, 1e3));
    }
  }
  var wt = { rot: 0, drag: null, timer: null, idx: 0 };
  function _t(t) {
    var e = t.querySelectorAll(".og-wheel-item"),
      a = e.length;
    if (a) {
      for (
        var n = t.clientWidth || 360,
          o = Math.max(112, Math.min(340, 0.34 * n)),
          i = 360 / a,
          s = 0;
        s < a;
        s++
      ) {
        var r = ((s * i + wt.rot) * Math.PI) / 180,
          l = Math.sin(r) * o,
          d = Math.cos(r),
          c = e[s],
          u = 0.84 + 0.06 * Math.max(0, d);
        ((c.style.transform =
          "translate3d(" +
          l.toFixed(1) +
          "px,0,0) scale(" +
          u.toFixed(3) +
          ")"),
          (c.style.opacity = d > -0.2 ? 0.72 + 0.28 * Math.max(0, d) : 0),
          (c.style.zIndex = String(100 + Math.round(50 * d))));
      }
      var p = ((Math.round(-wt.rot / i) % a) + a) % a;
      wt.idx = p;
      for (var g = 0; g < a; g++)
        g === p
          ? e[g].classList.add("is-front")
          : e[g].classList.remove("is-front");
      for (
        var v = t.parentElement
            ? t.parentElement.querySelectorAll(".og-wheel-dots i")
            : [],
          m = 0;
        m < v.length;
        m++
      )
        v[m].className = m === p ? "on" : "";
    }
  }
  function xt() {
    var t = document.querySelector(".og-wheel");
    if (t) {
      var e = t.querySelectorAll(".og-wheel-item").length;
      e &&
        ((wt.rot = 0),
        (wt.drag = null),
        _t(t),
        clearInterval(wt.timer),
        (wt.timer = setInterval(function () {
          document.body.contains(t)
            ? wt.drag ||
              (function (t, e) {
                var a = t.querySelectorAll(".og-wheel-item").length || 6;
                ((wt.rot -= e * (360 / a)), _t(t));
              })(t, 1)
            : clearInterval(wt.timer);
        }, 2800)),
        t.addEventListener("pointerdown", function (e) {
          ((wt.drag = { x: e.clientX, rot: wt.rot, moved: 0 }),
            t.classList.add("is-dragging"));
        }),
        t.addEventListener("pointermove", function (e) {
          if (wt.drag) {
            var a = e.clientX - wt.drag.x;
            ((wt.drag.moved = Math.abs(a)),
              (wt.rot = wt.drag.rot + 0.35 * a),
              _t(t));
          }
        }),
        t.addEventListener("pointerup", a),
        t.addEventListener("pointercancel", a),
        t.addEventListener("pointerleave", a),
        t.addEventListener(
          "click",
          function (e) {
            "1" === t.getAttribute("data-moved") &&
              (e.preventDefault(), t.setAttribute("data-moved", "0"));
          },
          !0,
        ),
        window.addEventListener("resize", function () {
          _t(t);
        }));
    }
    function a() {
      if (wt.drag) {
        var a = wt.drag.moved;
        ((wt.drag = null), t.classList.remove("is-dragging"));
        var n = 360 / e;
        ((wt.rot = Math.round(wt.rot / n) * n),
          _t(t),
          t.setAttribute("data-moved", a > 8 ? "1" : "0"));
      }
    }
  }
  function Et() {
    var t = P.slice(0, 6);
    return (
      '<div class="og-wheel">' +
      t
        .map(function (t) {
          return (
            '<a class="og-wheel-item" href="#/cat/' +
            t.id +
            '"><span class="og-wi-ic og-wi-ic--multi">' +
            (function (t) {
              return t.services
                .filter(function (t) {
                  return !t.soon;
                })
                .slice(0, 4)
                .map(function (e) {
                  return e.img
                    ? '<img src="' + e.img + '" alt="">'
                    : '<span class="og-wi-svg">' +
                        z(e.icon || t.icon) +
                        "</span>";
                })
                .join("");
            })(t) +
            "</span><b>" +
            t.title +
            "</b><span>" +
            (t.desc || "") +
            "</span></a>"
          );
        })
        .join("") +
      '</div><div class="og-wheel-dots">' +
      t
        .map(function () {
          return "<i></i>";
        })
        .join("") +
      "</div>"
    );
  }
  var kt = [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "يوليو",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر",
    ],
    It = [
      "الأحد",
      "الاثنين",
      "الثلاثاء",
      "الأربعاء",
      "الخميس",
      "الجمعة",
      "السبت",
    ];
  function Bt(t) {
    var e = Math.max(0, Math.floor(t || 0)),
      a = e % 60;
    return K(Math.floor(e / 60) + ":" + (a < 10 ? "0" + a : a));
  }
  function Ct(t) {
    var e = String(t).split(":"),
      a = Number(e[0] || 0),
      n = Number(e[1] || 0),
      o = a < 12 ? "ص" : "م",
      i = a % 12;
    return (0 === i && (i = 12), K(i + ":" + (n < 10 ? "0" + n : n)) + " " + o);
  }
  function Nt(t) {
    u();
    var e,
      a,
      n,
      o,
      i = h(),
      s = (t || "").trim(),
      r = mt({
        right:
          !i || (i.role && "customer" !== i.role)
            ? ft()
            : '<a class="og-iconbtn" href="#/customer/account" aria-label="حسابي">' +
              z("wallet") +
              "</a>" +
              ft(),
      });
    if (
      ((r += '<main class="og-main"><div class="og-wrap">'),
      (r +=
        '<section class="og-hero"><span class="og-eyebrow">' +
        (i ? "أهلاً بيك تاني" : "خدمات الدفع والشحن") +
        "</span><h1>" +
        (i ? "أهلاً " + W(i.name) : "كل خدماتك في مكان واحد") +
        '</h1><p>اختار الخدمة، اكتب البيانات، وأبعت الطلب على واتساب المحل. مفيش دفع جوه التطبيق، الحساب مع المحل.</p><div class="og-hero-meta"><span class="og-chip-meta">شحن كل الشبكات</span><span class="og-chip-meta">فواتير</span><span class="og-chip-meta">مرافق</span><span class="og-chip-meta">تحويل أموال</span><span class="og-chip-meta">منتجات</span></div><div class="og-hero-art" aria-hidden="true"><span>' +
        z("phone") +
        "</span><span>" +
        z("receipt") +
        "</span><span>" +
        z("bolt") +
        "</span></div></section>"),
      (r +=
        '<div class="og-duo">' +
        Et() +
        (function () {
          var t = new Date(),
            e = ["أحد", "اثن", "ثلا", "أربع", "خمي", "جمع", "سبت"],
            a = t.getHours(),
            n = t.getMinutes(),
            o = a % 12;
          o || (o = 12);
          var i = a < 12 ? "ص" : "م",
            s = "";
          try {
            s = new Intl.DateTimeFormat("ar-EG-u-ca-islamic", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(t);
          } catch (t) {}
          for (var r = "", l = -3; l <= 3; l++) {
            var d = new Date(t.getTime() + 864e5 * l);
            r +=
              '<div class="og-dc-day' +
              (0 === l ? " is-today" : "") +
              '"><b>' +
              K(d.getDate()) +
              "</b><span>" +
              (0 === l ? "اليوم" : e[d.getDay()]) +
              "</span></div>";
          }
          return (
            '<section class="og-dcard" aria-label="التاريخ والوقت"><svg class="og-dc-wave" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92 C 70 62 150 118 300 74" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/></svg><div class="og-dc-top"><div class="og-dc-seg"><b>أسبوعي</b><span>شهري</span></div><button class="og-dc-set" type="button" aria-label="إعدادات">' +
            z("gear") +
            '</button></div><div class="og-dc-main"><div class="og-dc-month">' +
            [
              "يناير",
              "فبراير",
              "مارس",
              "أبريل",
              "مايو",
              "يونيو",
              "يوليو",
              "أغسطس",
              "سبتمبر",
              "أكتوبر",
              "نوفمبر",
              "ديسمبر",
            ][t.getMonth()] +
            '</div><div class="og-dc-day">' +
            K(t.getDate()) +
            '</div></div><div class="og-dc-sub">' +
            K(t.getFullYear()) +
            " · " +
            (s ? s + " هـ" : "") +
            '</div><div class="og-dc-clock"><b dir="ltr">' +
            K(o) +
            ":" +
            K(n < 10 ? "0" + n : n) +
            "</b><span>" +
            i +
            '</span></div><div class="og-dc-week">' +
            r +
            '</div><div class="og-dc-foot"><span class="og-dc-note">' +
            z("note") +
            ' أضف ملاحظة…</span><a class="og-dc-new" href="#/new">+ عملية جديدة</a></div></section>'
          );
        })() +
        "</div>"),
      (r +=
        '<div class="og-search">' +
        z("search") +
        '<input id="q" type="search" placeholder="دوّر على خدمة… مثال: شحن، كهرباء، إيربودز" value="' +
        W(s) +
        '" autocomplete="off"></div>'),
      (r +=
        ((e = "og-ads-mobile"),
        (a = l()).length
          ? '<div class="' +
            (e || "og-ads") +
            '">' +
            a.map(d).join("") +
            "</div>"
          : "")),
      s)
    ) {
      var c = [];
      (P.forEach(function (t) {
        t.services.forEach(function (e) {
          -1 !==
            (t.title + " " + e.name + " " + (t.desc || ""))
              .toLowerCase()
              .indexOf(s.toLowerCase()) && c.push({ cat: t, svc: e });
        });
      }),
        (r +=
          '<div class="og-section-title"><h2>نتائج البحث</h2><span class="og-small og-muted">' +
          c.length +
          " خدمة</span></div>"),
        c.length
          ? (r +=
              '<div class="og-list">' +
              c
                .map(function (t) {
                  return (
                    '<a class="og-item" href="#/svc/' +
                    t.cat.id +
                    "/" +
                    t.svc.id +
                    '"><span class="og-item-ic">' +
                    z(t.svc.icon || t.cat.icon) +
                    '</span><span class="og-item-txt"><b>' +
                    W(t.svc.name) +
                    "</b><span>" +
                    W(t.cat.title) +
                    "</span></span>" +
                    z("chevron", "og-chev") +
                    "</a>"
                  );
                })
                .join("") +
              "</div>")
          : (r +=
              '<div class="og-empty">' +
              z("search") +
              "مفيش خدمة بالاسم ده. جرّب كلمة تانية أو اختار من الأقسام تحت.</div>"));
    } else
      r +=
        '<div class="og-more-links"><a href="#/cat/products">منتجات المحل</a><a href="#/cat/more">كروت وتبرعات</a></div>';
    return (
      (r +=
        '<section class="og-glass"><span class="og-glass-glint"></span>' +
        ((n = {}),
        (o = ""),
        U.forEach(function (t) {
          var e = [];
          (t.keys.forEach(function (t) {
            var a = t.split("|"),
              o = V(a[0]);
            if (o) {
              var i = null;
              (o.services.forEach(function (t) {
                t.id === a[1] && (i = t);
              }),
                i &&
                  !i.soon &&
                  (ha().indexOf(t) >= 0 ||
                    ((n[t] = 1), e.push({ cat: o, svc: i, key: t }))));
            }
          }),
            "أخرى" === t.title &&
              P.forEach(function (t) {
                t.services.forEach(function (a) {
                  var o = t.id + "|" + a.id;
                  a.soon ||
                    n[o] ||
                    ha().indexOf(o) >= 0 ||
                    e.push({ cat: t, svc: a, key: o });
                });
              }),
            e.length &&
              (o +=
                '<div class="og-grp"><h2 class="og-grp-h">' +
                W(t.title) +
                '</h2><div class="og-grp-grid">' +
                e
                  .map(function (t) {
                    var e = fa(),
                      a = (e[t.key] && e[t.key].name) || t.svc.name,
                      n = window.OG_ICONS3D || {},
                      o = n[t.svc.icon]
                        ? t.svc.icon
                        : n[t.cat.icon]
                          ? t.cat.icon
                          : "doc",
                      i =
                        t.svc.img && t.svc.img.indexOf("tel_") >= 0
                          ? '<img src="' + t.svc.img + '" alt="">'
                          : window.OG_ICONS3D && window.OG_ICONS3D[o]
                            ? z(o)
                            : t.svc.img
                              ? '<img src="' + t.svc.img + '" alt="">'
                              : z(o),
                      s = t.svc.desc || t.cat.desc || "";
                    return (
                      '<a class="og-svc" href="#/svc/' +
                      t.cat.id +
                      "/" +
                      t.svc.id +
                      '"><span class="og-svc-ic">' +
                      i +
                      "</span><b>" +
                      W(a) +
                      "</b>" +
                      (s ? '<span class="og-svc-d">' + W(s) + "</span>" : "") +
                      "</a>"
                    );
                  })
                  .join("") +
                "</div></div>"));
        }),
        o + "</section>")),
      St() ||
        (r +=
          '<button class="og-install" data-act="install" type="button">' +
          z("install") +
          "<div><b>ثبّت التطبيق على الجهاز</b><span>" +
          (Ot
            ? "دوس هنا وهيتثبت على طول، ويفتح في نافذة لوحده."
            : "دوس هنا وهنقولك الخطوة الأخيرة في المتصفح.") +
          "</span></div></button>"),
      (r += ht() + "</div></main>")
    );
  }
  var Ot = null;
  function St() {
    try {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        !0 === window.navigator.standalone
      );
    } catch (t) {
      return !1;
    }
  }
  function At(t, e) {
    var a = V(t),
      n = Y(a, e);
    if (!a || !n) return Mt();
    var o = $(n),
      r = (function (t, e) {
        var a = s(i, null);
        (a && a.catId === t && a.svcId === e) ||
          (a = { catId: t, svcId: e, values: {} });
        return a;
      })(t, e),
      l = mt({ back: !0, right: ft() });
    return (
      (l += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (l +=
        '<div class="og-review-head"><span class="og-tile-ic">' +
        z(n.icon || a.icon) +
        '</span><div><h1 class="og-h1">' +
        W(n.name) +
        '</h1><p class="og-sub">' +
        W(a.title) +
        "</p></div></div>"),
      (l +=
        '<form class="og-form" id="svc-form" novalidate>' +
        o
          .map(function (t) {
            return (function (t, e) {
              var a = null == e ? "" : e,
                n = "f_" + t.key,
                o = t.optional ? "" : ' <span style="color:#C0392B">*</span>',
                i =
                  '<div class="og-field" data-field="' +
                  t.key +
                  '"><label for="' +
                  n +
                  '">' +
                  W(t.label) +
                  o +
                  "</label>";
              if ("seg" === t.type)
                i +=
                  '<div class="og-seg" data-seg="' +
                  t.key +
                  '">' +
                  t.options
                    .map(function (t) {
                      return (
                        '<button type="button" data-val="' +
                        W(t) +
                        '" class="' +
                        (a === t ? "is-on" : "") +
                        '">' +
                        W(t) +
                        "</button>"
                      );
                    })
                    .join("") +
                  '</div><input type="hidden" id="' +
                  n +
                  '" value="' +
                  W(a) +
                  '">';
              else if ("amount" === t.type) {
                var s = t.presets || u().rechargePresets || [];
                ((i +=
                  '<div class="og-amount-wrap"><input class="og-input" id="' +
                  n +
                  '" type="text" inputmode="decimal" min="0" step="0.5" placeholder="' +
                  W(t.placeholder || "اكتب المبلغ") +
                  '" value="' +
                  W(a) +
                  '"><span class="og-input" style="flex:none;width:auto;background:#F1F5F0;border-color:#E1E7E0">ج.م</span></div>'),
                  (i +=
                    '<div class="og-chips" data-chips="' +
                    t.key +
                    '">' +
                    s
                      .map(function (t) {
                        return (
                          '<button type="button" class="og-chip' +
                          (String(a) === String(t) ? " is-on" : "") +
                          '" data-val="' +
                          t +
                          '">' +
                          t +
                          "</button>"
                        );
                      })
                      .join("") +
                    "</div>"),
                  t.optional &&
                    (i +=
                      '<label class="og-check"><input type="checkbox" data-unknown="' +
                      t.key +
                      '"' +
                      ("?" === a ? " checked" : "") +
                      "> المبلغ مش معايا، المحل يحسبها</label>"));
              } else if ("select" === t.type)
                i +=
                  '<select class="og-select" id="' +
                  n +
                  '"><option value="">اختار…</option>' +
                  t.options
                    .map(function (t) {
                      return (
                        '<option value="' +
                        W(t) +
                        '"' +
                        (a === t ? " selected" : "") +
                        ">" +
                        W(t) +
                        "</option>"
                      );
                    })
                    .join("") +
                  "</select>";
              else if ("textarea" === t.type)
                i +=
                  '<textarea class="og-textarea" id="' +
                  n +
                  '" placeholder="' +
                  W(t.placeholder || "") +
                  '">' +
                  W(a) +
                  "</textarea>";
              else if ("date" === t.type)
                i +=
                  '<input class="og-input" id="' +
                  n +
                  '" type="date" value="' +
                  W(a) +
                  '">';
              else if ("number" === t.type)
                i +=
                  '<input class="og-input" id="' +
                  n +
                  '" type="text" inputmode="numeric" placeholder="' +
                  W(t.placeholder || "") +
                  '" value="' +
                  W(K(a)) +
                  '">';
              else {
                var r =
                  "tel" === t.type || "landline" === t.type ? "tel" : "text";
                i +=
                  '<input class="og-input" id="' +
                  n +
                  '" type="' +
                  r +
                  '" inputmode="' +
                  ("tel" === r ? "numeric" : "text") +
                  '" placeholder="' +
                  W(t.placeholder || "") +
                  '" value="' +
                  W(a) +
                  '">';
              }
              return (
                (i +=
                  '<div class="og-err" data-err="' +
                  t.key +
                  '" hidden></div></div>'),
                i
              );
            })(t, r.values[t.key]);
          })
          .join("")),
      (l += "</form>"),
      (l +=
        '<div class="og-note">' +
        z("info") +
        "<span>الأسعار والعمولات بتتحدد من المحل، ومفيش أي دفع داخل التطبيق.</span></div>"),
      (l +=
        '<div class="og-cta-bar"><button class="og-btn og-btn--primary" data-act="to-review" data-cat="' +
        a.id +
        '" data-svc="' +
        n.id +
        '">مراجعة الطلب' +
        z("chevron", "og-flip") +
        "</button></div>"),
      (l += "</div></main>")
    );
  }
  function Mt() {
    return (
      mt({ back: !0 }) +
      '<main class="og-main"><div class="og-wrap og-wrap--narrow"><div class="og-empty">الصفحة مش موجودة. <a href="#/">ارجع للرئيسية</a></div></div></main>'
    );
  }
  function jt(t, e) {
    var a = V(t),
      n = Y(a, e),
      o = $(n),
      i = {},
      s = {};
    return (
      o.forEach(function (t) {
        var e = document.getElementById("f_" + t.key),
          a = e ? String(e.value || "").trim() : "",
          n = "amount" === t.type || "number" === t.type ? Q(a) : a;
        if ("amount" !== t.type) {
          if (n)
            if ("tel" !== t.type || lt(n))
              if ("landline" !== t.type || /^0[2-9][0-9]{6,8}$/.test(X(n)))
                "number" === t.type && Number(n) < 1
                  ? (s[t.key] = "لازم رقم أكبر من صفر")
                  : (i[t.key] = n);
              else s[t.key] = "رقم الأرضي مش مظبوط (مثال: 0223456789)";
            else
              s[t.key] =
                "رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015";
          else t.optional || (s[t.key] = "الحقل ده مطلوب");
        } else {
          var o = document.querySelector('[data-unknown="' + t.key + '"]');
          if (o && o.checked) return void (i[t.key] = "?");
          var r = Number(n);
          n
            ? isNaN(r) || r <= 0
              ? (s[t.key] = "المبلغ لازم يكون رقم أكبر من صفر")
              : (i[t.key] = r)
            : t.optional || (s[t.key] = "اكتب المبلغ");
        }
      }),
      { values: i, errors: s, fields: o, cat: a, svc: n }
    );
  }
  function qt(t, e, a) {
    var n = V(t),
      o = Y(n, e),
      i = $(o),
      s = [],
      r = "",
      l = null;
    (i.forEach(function (t) {
      var e = a[t.key];
      null != e &&
        "" !== e &&
        ("amount" !== t.key
          ? "note" !== t.key
            ? s.push({ label: t.label, value: String(e) })
            : (r = String(e))
          : "?" === e
            ? s.push({ label: t.label, value: "مش معايا، المحل يحسبها" })
            : (l = Number(e)));
    }),
      null != l && s.push({ label: "المبلغ", value: et(l), strong: !0 }));
    var d = (function (t) {
        var e = u(),
          a = Number(e.commissionPercent || 0),
          n = Number(e.commissionFixed || 0);
        if (!t || t <= 0) return n > 0 ? n : 0;
        var o = 0;
        return (
          a > 0 && (o += (t * a) / 100),
          n > 0 && (o += n),
          Math.round(100 * o) / 100
        );
      })(l),
      c = null == l ? null : Math.round(100 * (l + d)) / 100;
    return {
      catId: n.id,
      catTitle: n.title,
      serviceId: o.id,
      serviceName: o.name,
      rows: s,
      note: r,
      amount: l,
      commission: d,
      total: c,
      icon: o.icon || n.icon,
    };
  }
  (window.addEventListener("beforeinstallprompt", function (t) {
    (t.preventDefault(), (Ot = t));
    try {
      Gn();
    } catch (t) {}
  }),
    window.addEventListener("appinstalled", function () {
      Ot = null;
      try {
        (rt("اتثبت على الجهاز"), Gn());
      } catch (t) {}
    }));
  var Dt = "active";
  function Tt(t) {
    return "done" === t
      ? { cls: "done", label: "تم التسليم" }
      : "inprogress" === t
        ? { cls: "prog", label: "قيد التنفيذ" }
        : "cancel" === t
          ? { cls: "cancel", label: "ملغي" }
          : { cls: "new", label: "جديد" };
  }
  function Gt() {
    var t = an() ? "#/manager" : "#/staff",
      e = m(),
      a = {
        new: e.filter(function (t) {
          return "new" === t.status;
        }).length,
        inprogress: e.filter(function (t) {
          return "inprogress" === t.status;
        }).length,
        done: e.filter(function (t) {
          return "done" === t.status;
        }).length,
        cancel: e.filter(function (t) {
          return "cancel" === t.status;
        }).length,
      },
      n = mt({
        right:
          '<a class="og-iconbtn" href="' +
          t +
          '" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    ((n += '<main class="og-main"><div class="og-wrap">'),
      (n +=
        '<h1 class="og-h1">طلبات العملاء</h1><p class="og-sub">الطلبات بتوصل لحظياً على كل الأجهزة. أول واحد يفتح الطلب بيبقى باسمه.</p>'),
      M &&
        (n +=
          '<div class="og-warn">' +
          z("info") +
          "<span>الجهاز ده مش متصل بالسحابة دلوقتي، فالطلبات مش بتتحدّث لحظياً. اتأكد من النت، ولو المشكلة فضلت اقفل التطبيق وافتحه تاني.</span></div>"),
      (n +=
        '<div class="og-stats" style="grid-template-columns:repeat(4,1fr)"><div class="og-stat"><span>جديد</span><b>' +
        K(a.new) +
        '</b></div><div class="og-stat"><span>قيد التنفيذ</span><b>' +
        K(a.inprogress) +
        '</b></div><div class="og-stat"><span>تم التسليم</span><b>' +
        K(a.done) +
        '</b></div><div class="og-stat"><span>ملغي</span><b>' +
        K(a.cancel) +
        "</b></div></div>"),
      (n +=
        '<div class="og-filters" style="margin-top:14px">' +
        [
          ["active", "المفتوحة"],
          ["new", "جديد"],
          ["inprogress", "قيد التنفيذ"],
          ["done", "تم"],
          ["cancel", "ملغي"],
          ["all", "الكل"],
        ]
          .map(function (t) {
            return (
              '<button class="og-chip' +
              (Dt === t[0] ? " is-on" : "") +
              '" data-act="oboard-filter" data-val="' +
              t[0] +
              '">' +
              t[1] +
              "</button>"
            );
          })
          .join("") +
        "</div>"));
    var o = (function () {
      var t = m();
      return "active" === Dt
        ? t.filter(function (t) {
            return "new" === t.status || "inprogress" === t.status;
          })
        : "all" === Dt
          ? t
          : t.filter(function (t) {
              return t.status === Dt;
            });
    })();
    return (
      o.length
        ? (n += o
            .map(function (e) {
              var a = Tt(e.status);
              return (
                '<a class="og-ocard og-ocard--' +
                a.cls +
                '" href="' +
                t +
                "/ord/" +
                W(e.docId) +
                '"><div class="og-ocard-top"><b>' +
                W(e.serviceName) +
                '</b><span class="og-pill og-pill--' +
                a.cls +
                '">' +
                a.label +
                '</span></div><div class="og-ocard-meta">' +
                at(e.id) +
                " · " +
                st(e.ts) +
                '</div><div class="og-ocard-line"><span>' +
                W(e.customer.name || "عميل") +
                "</span><b>" +
                (e.total ? et(e.total) : "حسب المحل") +
                "</b></div>" +
                ("inprogress" === e.status && e.takenByName
                  ? '<div class="og-ocard-by">' +
                    z("user") +
                    "بيتنفذ بواسطة " +
                    W(e.takenByName) +
                    "</div>"
                  : "") +
                "</a>"
              );
            })
            .join(""))
        : (n +=
            '<div class="og-empty">' +
            z("orders") +
            "مفيش طلبات في الفلتر ده.</div>"),
      (n += "</div></main>"),
      r("og_ordseen_v1", Date.now()),
      (document.title = u().brand),
      n
    );
  }
  function Lt(t) {
    for (
      var e = an(), a = e ? "#/manager" : "#/staff", n = m(), o = null, i = 0;
      i < n.length;
      i++
    )
      (n[i].docId !== t && n[i].id !== t) || (o = n[i]);
    var s = mt({
      right:
        '<a class="og-iconbtn" href="' +
        a +
        '/orders" aria-label="رجوع">' +
        z("back") +
        "</a>",
    });
    if (
      ((s += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'), !o)
    )
      return (s +=
        '<div class="og-empty">الطلب مش موجود أو اتشال. <a href="' +
        a +
        '/orders">ارجع للطلبات</a></div></div></main>');
    "new" !== o.status || e || G(o.docId);
    var r = Tt(o.status),
      l = h() || {},
      d =
        String(o.takenByCode || "") === String(l.code || "") && !!o.takenByCode;
    return (
      (s += '<h1 class="og-h1">' + W(o.serviceName) + "</h1>"),
      (s += '<p class="og-sub">' + W(o.catTitle) + " · " + at(o.id) + "</p>"),
      (s += '<div class="og-card og-pad" style="margin-top:14px">'),
      (s +=
        '<div class="og-spread"><span class="og-small og-muted">حالة الطلب</span><span class="og-pill og-pill--' +
        r.cls +
        '">' +
        r.label +
        "</span></div>"),
      o.takenByName &&
        (s +=
          '<div class="og-ocard-by" style="margin-top:10px">' +
          z("user") +
          (d ? "الطلب باسمك انت" : "بيتنفذ بواسطة " + W(o.takenByName)) +
          "</div>"),
      (s +=
        '<dl class="og-rows" style="margin-top:12px"><div class="og-rowline"><dt>العميل</dt><dd>' +
        W(o.customer.name || "—") +
        '</dd></div><div class="og-rowline"><dt>الموبايل</dt><dd dir="ltr" data-latin>' +
        W(o.customer.phone || "—") +
        "</dd></div>" +
        (o.fields || [])
          .map(function (t) {
            return (
              '<div class="og-rowline"><dt>' +
              W(t.label) +
              "</dt><dd>" +
              W(t.value) +
              "</dd></div>"
            );
          })
          .join("") +
        (o.note
          ? '<div class="og-rowline"><dt>ملاحظات</dt><dd>' +
            W(o.note) +
            "</dd></div>"
          : "") +
        '<div class="og-rowline"><dt>التاريخ</dt><dd>' +
        st(o.ts) +
        "</dd></div></dl>"),
      o.total &&
        (s +=
          '<div class="og-total"><span>الإجمالي</span><b>' +
          et(o.total) +
          "</b></div>"),
      (s += "</div>"),
      "new" === o.status || "inprogress" === o.status
        ? (s +=
            '<div class="og-status-actions">' +
            ("new" === o.status
              ? '<button class="og-btn og-btn--primary" data-act="ostatus" data-doc="' +
                W(o.docId) +
                '" data-val="inprogress">استلم وابدأ التنفيذ</button>'
              : "") +
            ("inprogress" === o.status
              ? '<button class="og-btn og-btn--dark" data-act="ostatus" data-doc="' +
                W(o.docId) +
                '" data-val="done">تم التسليم</button>'
              : "") +
            '<button class="og-btn og-btn--ghost" data-act="ostatus" data-doc="' +
            W(o.docId) +
            '" data-val="cancel">إلغاء الطلب</button>' +
            ("inprogress" === o.status
              ? '<button class="og-btn og-btn--ghost" data-act="ostatus" data-doc="' +
                W(o.docId) +
                '" data-val="new">رجّع الطلب جديد</button>'
              : "") +
            "</div>")
        : (s +=
            '<div class="og-note" style="margin-top:14px">' +
            z("check") +
            "<span>الطلب ده اتقفل (" +
            r.label +
            ")، مفيش عليه إجراءات.</span></div>"),
      !1 !== u().waOrders &&
        vt() &&
        (s +=
          '<a class="og-btn og-btn--wa" href="' +
          W(gt(ct(o))) +
          '" target="_blank" rel="noopener" style="margin-top:10px">' +
          z("wa") +
          "إرسال نسخة على واتساب</a>"),
      (s +=
        '<a class="og-btn og-btn--ghost" href="' +
        a +
        '/orders" style="margin-top:10px">رجوع للطلبات</a>'),
      (s += "</div></main>")
    );
  }
  var Ht = [
      ["Fajr", "الفجر"],
      ["Dhuhr", "الظهر"],
      ["Asr", "العصر"],
      ["Maghrib", "المغرب"],
      ["Isha", "العشاء"],
    ],
    zt = "og_prayer_v1",
    Ft = "og_adhan_v1",
    Pt = "og_adhan_seen_v1",
    Rt = "https://www.islamcan.com/audio/adhan/azan1.mp3",
    Vt =
      "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.";
  function Ut() {
    return s(zt, null);
  }
  function Yt() {
    return s(Ft, null) || { on: !0 };
  }
  function $t() {
    var t = new Date();
    return t.getFullYear() + "-" + (t.getMonth() + 1) + "-" + t.getDate();
  }
  function Wt() {
    var t = Ut();
    if (!t || t.day !== $t())
      try {
        fetch(
          "https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5",
        )
          .then(function (t) {
            return t.json();
          })
          .then(function (t) {
            var e = t && t.data && t.data.timings;
            if (e) {
              r(zt, { day: $t(), timings: e });
              try {
                Gn();
              } catch (t) {}
            }
          })
          .catch(function () {});
      } catch (t) {}
  }
  function Jt(t) {
    var e = String(t || "").split(":");
    if (e.length < 2) return null;
    var a = new Date();
    return new Date(
      a.getFullYear(),
      a.getMonth(),
      a.getDate(),
      Number(e[0]),
      Number(e[1]),
      0,
      0,
    );
  }
  function Xt() {
    var t = Ut();
    if (!t || t.day !== $t()) return null;
    var e = Date.now(),
      a = null;
    return (
      Ht.forEach(function (n) {
        var o = Jt(t.timings[n[0]]);
        o &&
          o.getTime() > e &&
          (!a || o < a.at) &&
          (a = { name: n[1], at: o, hm: t.timings[n[0]] });
      }),
      a
    );
  }
  function Zt() {
    return s(Pt, []) || [];
  }
  function Kt(t, e, a, n) {
    var o = document.getElementById("og-adhan-card");
    (o ||
      (((o = document.createElement("div")).id = "og-adhan-card"),
      (o.className = "og-adhan-card"),
      document.body.appendChild(o)),
      (o.innerHTML =
        '<div class="og-adhan-txt"><b>' +
        W(t) +
        "</b><span>" +
        W(e) +
        "</span></div>" +
        (a
          ? '<button class="og-btn og-btn--primary og-btn--sm" data-act="' +
            n +
            '" type="button">' +
            W(a) +
            "</button>"
          : "") +
        '<button class="og-adhan-x" data-act="adhan-close" aria-label="إغلاق">×</button>'));
  }
  function Qt() {
    var t = document.getElementById("og-adhan-card");
    t && t.parentNode && t.parentNode.removeChild(t);
  }
  function te(t) {
    var e = document.getElementById("og-adhan-audio");
    (e ||
      (((e = document.createElement("audio")).id = "og-adhan-audio"),
      (e.preload = "auto"),
      document.body.appendChild(e)),
      (e.src = Rt),
      (e.onended = function () {
        Kt("دعاء بعد الأذان", Vt, "", "");
      }));
    var a = e.play();
    (Kt("الأذان — " + t, "توقيت القاهرة", "إيقاف", "adhan-stop"),
      a &&
        a.catch &&
        a.catch(function () {
          Kt(
            "الأذان — " + t,
            "دوس استماع عشان المتصفح منع التشغيل التلقائي",
            "استماع",
            "adhan-play",
          );
        }));
  }
  function ee() {
    if (an() && !1 !== Yt().on) {
      var t = Ut();
      if (t && t.day === $t()) {
        var e = Date.now();
        Ht.forEach(function (a) {
          var n = Jt(t.timings[a[0]]);
          if (n) {
            var o = e - n.getTime(),
              i = $t() + "-" + a[0];
            o >= 0 &&
              o < 9e4 &&
              Zt().indexOf(i) < 0 &&
              (!(function (t) {
                var e = Zt();
                (e.unshift(t), r(Pt, e.slice(0, 12)));
              })(i),
              te(a[1]));
          }
        });
      } else Wt();
    }
  }
  function ae() {
    ae._on ||
      ((ae._on = !0),
      setInterval(function () {
        try {
          ee();
        } catch (t) {}
      }, 3e4));
  }
  var ne = "og_payclaims_v1",
    oe = {
      vfcash: [
        {
          n: "01227372220",
          label: "ايهاب",
          device: "Oppo",
          emp: "ايهاب",
          on: !0,
        },
        {
          n: "01004022509",
          label: "ايهاب",
          device: "Oppo",
          emp: "ايهاب",
          on: !0,
        },
        {
          n: "01111644592",
          label: "ايهاب",
          device: "Oppo A98",
          emp: "ايهاب",
          on: !0,
        },
        {
          n: "01066658005",
          label: "حنين",
          device: "Oppo F11",
          emp: "حنين",
          on: !0,
        },
        {
          n: "01032285848",
          label: "ناصر",
          device: "Oppo F11",
          emp: "ناصر",
          on: !0,
        },
        {
          n: "01097570533",
          label: "حنين",
          device: "Redmi",
          emp: "حنين",
          on: !0,
        },
        {
          n: "01092842860",
          label: "حنين",
          device: "Redmi",
          emp: "حنين",
          on: !0,
        },
        {
          n: "01033234659",
          label: "ناصر",
          device: "Homer",
          emp: "ناصر",
          on: !0,
        },
        {
          n: "01028111380",
          label: "ميار",
          device: "Homer",
          emp: "ميار",
          on: !0,
        },
        {
          n: "01064429940",
          label: "طارق",
          device: "انفينكس",
          emp: "طارق",
          on: !0,
        },
        {
          n: "01096140716",
          label: "محمد ناصر",
          device: "انفينكس",
          emp: "محمد ناصر",
          on: !0,
        },
        {
          n: "01030498160",
          label: "شريحة المدير الأولى",
          device: "",
          emp: "",
          on: !0,
        },
        {
          n: "01080980278",
          label: "شريحة المدير التانية",
          device: "",
          emp: "",
          on: !0,
        },
      ],
      instapay: [
        { n: "01000000003", label: "إنستاباي — رقم ١ (رقم مؤقت)", on: !0 },
        { n: "01000000004", label: "إنستاباي — رقم ٢ (رقم مؤقت)", on: !0 },
      ],
    };
  function ie() {
    var t = u().pay || {};
    function e(t, e) {
      return t && t.length
        ? t.every(function (t) {
            return 0 === X(t.n || "").indexOf("010000000");
          })
          ? e
          : t
        : e;
    }
    return {
      vfcash: e(t.vfcash, oe.vfcash),
      instapay: e(t.instapay, oe.instapay),
    };
  }
  function se(t) {
    p({ pay: t });
  }
  function re(t) {
    return (function (t) {
      return (ie()[t] || []).filter(function (t) {
        return !1 !== t.on;
      });
    })(t).filter(function (t) {
      return (
        (e = t.n),
        !(0 === (a = X(e || "")).indexOf("010000000") || a.length < 11)
      );
      var e, a;
    });
  }
  function le() {
    return s(ne, []) || [];
  }
  function de(t) {
    r(ne, t);
  }
  function ce() {
    return le().filter(function (t) {
      return "pending" === t.status;
    });
  }
  function ue() {
    for (var t = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ", e = "", a = 0; a < 4; a++)
      e += t.charAt(Math.floor(32 * Math.random()));
    return "OG-" + e;
  }
  function pe(t) {
    return "instapay" === t ? "إنستاباي" : "فودافون كاش";
  }
  var ge = { step: 1, claim: null, method: "vfcash" };
  function ve() {
    var t = h() || {},
      e = ma().reduce(function (t, e) {
        return t + ca(e);
      }, 0),
      a = mt({ right: ft() });
    if (
      ((a += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (a +=
        '<h1 class="og-h1">سدّد</h1><p class="og-sub">حوّل المبلغ على أحد الأرقام، وبعدها المحل يأكد الاستلام.</p>'),
      (a +=
        '<div class="og-debt"><span>المتبقي عليك</span><b>' +
        et(e) +
        "</b></div>"),
      2 === ge.step && ge.claim)
    ) {
      var n = ge.claim,
        o = re(n.method);
      a +=
        '<div class="og-card og-pad" style="margin-top:14px"><div class="og-pay-ref"><span>الكود المرجعي</span><b data-latin dir="ltr">' +
        W(n.ref) +
        '</b></div><div class="og-pay-amounts"><div><span>المتبقي عليك</span><b>' +
        et(e) +
        "</b></div><div><span>هتحوّل</span><b>" +
        et(n.amount) +
        "</b></div></div>" +
        (o.length
          ? '<div class="og-small og-muted" style="margin:6px 0 12px">اكتب الكود ده في ملاحظات التحويل، وحوّل ' +
            et(n.amount) +
            " على أحد الأرقام دي:</div>" +
            o
              .map(function (t) {
                return (
                  '<div class="og-oc-line"><span>' +
                  W(t.label) +
                  '</span><b dir="ltr" data-latin>' +
                  W(t.n) +
                  "</b></div>"
                );
              })
              .join("")
          : '<div class="og-banner" style="margin:10px 0;background:#FDECEA;color:#8A1C10">' +
            z("info") +
            "<div><b>التحويل مش متاح دلوقتي.</b> أرقام المحل الحقيقية لسه مستلمناهاش، فالتطبيق مش بيعرض أي رقم. متحوّلش فلوس على أي رقم من بره التطبيق.</div></div>") +
        (o.length
          ? '<button class="og-btn og-btn--primary" style="margin-top:14px" data-act="pay-sent" type="button">تم التحويل</button>'
          : "") +
        '<div class="og-small og-muted" style="margin-top:8px">مش بنعلن إنه مدفوع — الحالة هتفضل «بانتظار التأكيد» لحد ما الموظف يشوف التحويل.</div></div>';
    } else
      a +=
        '<form class="og-settings" id="pay-form" style="margin-top:14px"><div class="og-field"><label>الاسم</label><input class="og-input" id="pay_name" type="text" value="' +
        W(t.name || "") +
        '"></div><div class="og-field"><label>رقم الموبايل</label><input class="og-input" id="pay_phone" type="tel" inputmode="numeric" dir="ltr" value="' +
        W(t.phone || "") +
        '"></div><div class="og-field"><label>المبلغ اللي هتحوّله (المتبقي عليك ' +
        et(e) +
        ')</label><input class="og-input" id="pay_amount" type="text" inputmode="decimal" value="' +
        W(K(e || 0)) +
        '"></div><div class="og-field"><label>طريقة التحويل</label><div class="og-typechips"><button type="button" class="og-typechip' +
        ("vfcash" === ge.method ? " is-on" : "") +
        '" data-act="pay-method" data-m="vfcash">فودافون كاش</button><button type="button" class="og-typechip' +
        ("instapay" === ge.method ? " is-on" : "") +
        '" data-act="pay-method" data-m="instapay">إنستاباي</button></div></div><div class="og-err" id="pay_err" hidden></div><button class="og-btn og-btn--primary" type="submit">التالي</button></form>';
    var i,
      s =
        ((i = X((h() || {}).phone || "")),
        le().filter(function (t) {
          return X(t.phone) === i;
        }));
    return (
      s.length &&
        ((a += '<div class="og-section-title"><h2>تحويلاتي</h2></div>'),
        (a += s
          .map(function (t) {
            var e =
              "confirmed" === t.status
                ? '<span class="og-pill og-pill--done">متأكد</span>'
                : "rejected" === t.status
                  ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
                  : '<span class="og-pill og-pill--new">بانتظار التأكيد</span>';
            return (
              '<div class="og-oc"><div class="og-oc-row"><b class="og-oc-t">' +
              W(pe(t.method)) +
              '</b><span class="og-oc-meta" data-latin dir="ltr">' +
              W(t.ref) +
              " · " +
              st(t.ts) +
              '</span><span class="og-oc-pill">' +
              e +
              '</span><b class="og-oc-amt">' +
              et(t.amount) +
              "</b><span></span></div></div>"
            );
          })
          .join(""))),
      (a += "</div></main>")
    );
  }
  function me() {
    var t = le()
        .slice()
        .sort(function (t, e) {
          return new Date(e.ts) - new Date(t.ts);
        }),
      e = t.filter(function (t) {
        return "pending" === t.status;
      }),
      a = mt({
        right:
          '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    return (
      (a += '<main class="og-main"><div class="og-wrap">'),
      (a +=
        '<h1 class="og-h1">تحويلات العملاء</h1><p class="og-sub">العميل بيقول إنه حوّل — أكّد الاستلام بعد ما تشوف التحويل.</p>'),
      (a +=
        '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)"><div class="og-stat"><span>بانتظار التأكيد</span><b>' +
        e.length +
        '</b></div><div class="og-stat"><span>إجمالي</span><b>' +
        t.length +
        "</b></div></div>"),
      t.length
        ? (a += t
            .map(function (t) {
              var e =
                "confirmed" === t.status
                  ? '<span class="og-pill og-pill--done">متأكد</span>'
                  : "rejected" === t.status
                    ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
                    : '<span class="og-pill og-pill--new">بانتظار التأكيد</span>';
              return (
                '<div class="og-order-admin"><div class="og-order-top"><div><b>' +
                W(t.name || "") +
                '</b><div class="og-small og-muted">' +
                W(pe(t.method)) +
                ' · <span data-latin dir="ltr">' +
                W(t.ref) +
                "</span> · " +
                st(t.ts) +
                "</div></div>" +
                e +
                '</div><div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' +
                W(t.phone) +
                '</b></div><div class="og-oc-line"><span>المبلغ</span><b>' +
                et(t.amount) +
                "</b></div>" +
                ("pending" === t.status
                  ? '<div class="og-status-btns"><button class="og-chip" data-act="claim-ok" data-id="' +
                    W(t.id) +
                    '">تأكيد الاستلام</button><button class="og-chip" data-act="claim-no" data-id="' +
                    W(t.id) +
                    '">مش وصلك</button></div>'
                  : "") +
                "</div>"
              );
            })
            .join(""))
        : (a +=
            '<div class="og-empty" style="margin-top:18px">' +
            z("check") +
            "مفيش تحويلات لسه.</div>"),
      (a += "</div></main>")
    );
  }
  function fe() {
    var t,
      e,
      a,
      n = h() || {},
      o = ma()
        .slice()
        .sort(function (t, e) {
          return new Date(e.ts) - new Date(t.ts);
        }),
      i = o.reduce(function (t, e) {
        return t + Number(e.amount || 0);
      }, 0),
      s = o.reduce(function (t, e) {
        return t + da(e);
      }, 0),
      r = o.reduce(function (t, e) {
        return t + ca(e);
      }, 0),
      l = X(n.phone || ""),
      d = Oe(ye(l) || { phone: l, name: n.name || "" }),
      c =
        ((t = ke(d)),
        (e = xe()),
        (a = t ? [t] : []),
        Object.keys(e).forEach(function (e) {
          ke(e) === t && a.indexOf(Ee(e)) < 0 && a.push(Ee(e));
        }),
        a),
      u = Wn().filter(function (t) {
        return (
          !(!l || X(t.phone || "") !== l) ||
          (c.length > 0 && c.indexOf(ke(t.code)) >= 0)
        );
      }),
      p = u.reduce(function (t, e) {
        return t + Zn(e);
      }, 0),
      g = Math.round(100 * (r + p)) / 100,
      v = mt({ right: ft() });
    if (
      ((v += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (v +=
        '<h1 class="og-h1">حسابي</h1><p class="og-sub">آجل المحل عليك، وكل عملية، وتقدر تعترض على أي عملية.</p>'),
      d &&
        (v +=
          '<div class="og-code" style="margin-bottom:12px">كودك في المحل: <b>' +
          W(d) +
          "</b></div>"),
      (v +=
        '<div class="og-debt"><span>المتبقي عليك</span><b>' +
        et(g) +
        "</b></div>"),
      g > 0.01 &&
        (v +=
          '<a class="og-btn og-btn--primary" href="#/customer/pay" style="margin-bottom:14px">سدّد ' +
          et(g) +
          "</a>"),
      u.length)
    ) {
      var m = u.reduce(function (t, e) {
          return t + Number(e.amount || 0);
        }, 0),
        f = u.reduce(function (t, e) {
          return t + Xn(e);
        }, 0);
      ((v += '<div class="og-section-title"><h2>مديونياتك</h2></div>'),
        (v +=
          '<div class="og-card og-pad"><div class="og-spread"><span class="og-small og-muted">الإجمالي</span><b>' +
          et(m) +
          '</b></div><div class="og-spread"><span class="og-small og-muted">المسدد</span><b>' +
          et(f) +
          '</b></div><div class="og-spread"><span class="og-small og-muted">المتبقي</span><b style="color:#C42439">' +
          et(m - f) +
          "</b></div>" +
          u
            .map(function (t) {
              var e = Zn(t);
              return (
                '<div class="og-small" style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(20,28,110,.15)">كود <span dir="ltr" data-latin>' +
                W(t.code || "") +
                "</span> · " +
                W(t.note || "مديونية") +
                " · اتدفع " +
                et(Xn(t)) +
                " · " +
                (e <= 0.01
                  ? "<b>متسدد بالكامل</b>"
                  : "متبقي <b>" + et(e) + "</b>") +
                "</div>"
              );
            })
            .join("") +
          "</div>"));
    }
    return (
      (v +=
        '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)"><div class="og-stat"><span>إجمالي الآجل</span><b style="font-size:17px">' +
        et(i) +
        '</b></div><div class="og-stat"><span>دفعت منّه</span><b style="font-size:17px">' +
        et(s) +
        "</b></div></div>"),
      o.length
        ? ((v += '<div class="og-section-title"><h2>كشف الحساب</h2></div>'),
          (v += o
            .map(function (t) {
              var e = va(t.id),
                a = ca(t),
                n = e
                  ? '<span class="og-pill og-pill--' +
                    ("done" === e.status
                      ? "done"
                      : "reject" === e.status
                        ? "cancel"
                        : "new") +
                    '">' +
                    (function (t) {
                      return t
                        ? "done" === t.status
                          ? "الاعتراض اتحل"
                          : "reject" === t.status
                            ? "الاعتراض اترفض"
                            : "اعتراضك وصل، مستني رد المحل"
                        : "";
                    })(e) +
                    "</span>"
                  : a <= 0.01
                    ? '<span class="og-pill og-pill--done">مسدّد</span>'
                    : '<span class="og-pill og-pill--credit">متبقي ' +
                      et(a) +
                      "</span>",
                o = !e && a > 0.01;
              return (
                '<div class="og-oc"><div class="og-oc-row"><b class="og-oc-t">' +
                W(t.serviceName) +
                '</b><span class="og-oc-meta">' +
                at(t.id) +
                " · " +
                st(t.ts) +
                '</span><span class="og-oc-pill">' +
                n +
                '</span><b class="og-oc-amt">' +
                et(null != t.amount ? t.amount : t.total) +
                "</b>" +
                (o
                  ? '<button class="og-oc-btn" data-act="dispute-new" data-id="' +
                    W(t.id) +
                    '">اعتراض</button>'
                  : "<span></span>") +
                "</div>" +
                (o
                  ? '<form class="og-oc-more" id="df_' +
                    W(t.id) +
                    '" data-order="' +
                    W(t.id) +
                    '" hidden><div class="og-field"><label>اكتب اعتراضك</label><input class="og-input" name="note" type="text" placeholder="مثال: المبلغ مش صح، أو الخدمة ما اتنفذتش"></div><button class="og-btn og-btn--primary og-btn--sm" type="submit">ابعت الاعتراض</button></form>'
                  : "") +
                "</div>"
              );
            })
            .join("")))
        : (v +=
            '<div class="og-empty" style="margin-top:20px">' +
            z("receipt") +
            "مفيش آجل مسجل عليك.<br>أي عملية آجل هتظهر هنا.</div>"),
      (v += ht() + "</div></main>")
    );
  }
  function he() {
    return s("og_customers_v1", []) || [];
  }
  function be(t) {
    r("og_customers_v1", t);
  }
  function ye(t) {
    for (var e = he(), a = X(t), n = 0; n < e.length; n++)
      if (X(e[n].phone) === a) return e[n];
    return null;
  }
  var we = "og_code_merges_v1",
    _e = "";
  function xe() {
    return s(we, {}) || {};
  }
  function Ee(t) {
    var e = String(t || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    return e ? e.replace(/^OG[-_]?/, "OG_") : "";
  }
  function ke(t) {
    for (var e = Ee(t), a = xe(), n = 0; a[e] && n++ < 20;) e = Ee(a[e]);
    return e;
  }
  function Ie(t) {
    return String(t || "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\u0660-\u0669]/g, function (t) {
        return String(Z.indexOf(t));
      })
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }
  function Be() {
    var t = {};
    return (
      Wn().forEach(function (e) {
        e.code && (t[ke(e.code)] = 1);
      }),
      (s("og_sheet_debts_v1", []) || []).forEach(function (e) {
        e && e.code && (t[ke(e.code)] = 1);
      }),
      Object.keys(t).filter(Boolean).sort()
    );
  }
  function Ce(t) {
    var e = X(t || "");
    if (!e) return "";
    var a = "";
    return (
      Wn().forEach(function (t) {
        a || X(t.phone || "") !== e || (a = ke(t.code));
      }),
      a ||
        Da().forEach(function (t) {
          !a &&
            X(t.phone || "") === e &&
            t.customerCode &&
            (a = ke(t.customerCode));
        }),
      a
    );
  }
  function Ne(t) {
    var e = Ie(t);
    if (!e) return "";
    var a = "";
    return (
      Wn().forEach(function (t) {
        a || Ie(t.name) !== e || (a = ke(t.code));
      }),
      a
    );
  }
  function Oe(t) {
    return t ? (t.code ? ke(t.code) : Ce(t.phone) || Ne(t.name) || "") : "";
  }
  function Se(t, e) {
    var a = ke(t),
      n = ke(e);
    if (!a || !n || a === n) return 0;
    var o = Wn(),
      i = 0;
    (o.forEach(function (t) {
      ke(t.code) === a && ((t.code = n), (t.movedFrom = a), i++);
    }),
      Jn(o));
    var s = xe();
    return (
      (s[a] = n),
      (function (t) {
        r(we, t || {});
      })(s),
      i
    );
  }
  function Ae(t, e) {
    var a = ke(t),
      n = ke(e),
      o = he(),
      i = 0;
    return a && n && a !== n
      ? (o.forEach(function (t) {
          t.code && ke(t.code) === a && ((t.code = n), i++);
        }),
        i && be(o),
        i)
      : 0;
  }
  function Me(t) {
    var e = "new" === t,
      a = mt({ right: ft() });
    return (
      (a += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (a +=
        '<div class="og-review-head"><span class="og-tile-ic">' +
        z("bag") +
        '</span><div><h1 class="og-h1">' +
        (e ? "تسجيل جديد" : "تسجيل الدخول") +
        '</h1><p class="og-sub">' +
        (e ? "اسمك ورقمك وباسورد، وخلاص." : "رقم موبايلك والباسورد بتاعك.") +
        "</p></div></div>"),
      (a +=
        '<div class="og-tabs2"><a class="' +
        (e ? "" : "is-on") +
        '" href="#/customer">تسجيل الدخول</a><a class="' +
        (e ? "is-on" : "") +
        '" href="#/customer/new">تسجيل جديد</a></div>'),
      (a +=
        '<form class="og-form" id="cust-form" data-mode="' +
        (e ? "new" : "login") +
        '" novalidate>'),
      e &&
        (a +=
          '<div class="og-field"><label for="cu_name">الاسم</label><input class="og-input" id="cu_name" type="text" autocomplete="name"></div>'),
      (a +=
        '<div class="og-field"><label for="cu_phone">رقم الموبايل</label><input class="og-input" id="cu_phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="tel" value="' +
        W(e ? "" : _e) +
        '"></div><div class="og-field"><label for="cu_pass">الباسورد</label><input class="og-input" id="cu_pass" type="password" autocomplete="' +
        (e ? "new-password" : "current-password") +
        '" dir="ltr"></div>'),
      e &&
        (a +=
          '<div class="og-field"><label for="cu_pass2">اكتب الباسورد تاني</label><input class="og-input" id="cu_pass2" type="password" autocomplete="new-password" dir="ltr"></div>'),
      (a +=
        '<div class="og-err" id="err_cust" hidden></div><button class="og-btn og-btn--primary" type="submit">' +
        (e ? "تسجيل ودخول" : "دخول") +
        "</button></form>"),
      (a +=
        '<div class="og-roles"><a href="#/">' + z("back") + "رجوع</a></div>"),
      (a += "</div></main>")
    );
  }
  /* ---------------- v156: التقارير اليومية ---------------- */
  var RD_NAME = "og_devname_v1", RD_ID = "og_devid_v1", REP_DAY = "";
  function devId() {
    var v = s(RD_ID, "");
    if (!v) { v = "d" + Math.random().toString(36).slice(2, 9); r(RD_ID, v); }
    return v;
  }
  function devName() { return s(RD_NAME, "") || "جهاز المحل"; }
  function setDevName(v) { r(RD_NAME, String(v || "").slice(0, 40)); }
  function dayStr(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function todayKey() { return dayStr(new Date()); }
  function dayOf(ts) {
    var d = new Date(ts);
    return isNaN(d.getTime()) ? "" : dayStr(d);
  }
  function money2(n) { return Math.round(Number(n || 0) * 100) / 100; }
  function shiftForDay(day) {
    var all = Ra() || {},
      ses = h() || {},
      pref = (ses.code || "") + "|" + day;
    if (all[pref]) return all[pref];
    var keys = Object.keys(all).filter(function (k) { return k.slice(-11) === "|" + day; });
    return keys.length ? all[keys[0]] : null;
  }
  var OG_MQ = "", OG_AQ = "";
  var OG_AMANA_TYPES = ["كهرباء", "غاز", "تأمينات", "تاني"];
  function amanaList() { return s("og_amana_v1", []) || []; }
  function amanaSave(l) { r("og_amana_v1", l || []); }
  function amanaPaid(it) {
    return Math.round(100 * (it.payments || []).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0)) / 100;
  }
  function renderAmana() {
    var q = String(OG_AQ || "").trim().toLowerCase(),
      all = amanaList(),
      rows = all.filter(function (it) {
        if (!q) return !0;
        return String(it.name || "").toLowerCase().indexOf(q) > -1 ||
          String(it.ref || "").toLowerCase().indexOf(q) > -1 ||
          String(it.phone || "").indexOf(q) > -1;
      }),
      ses = h() || {},
      isMgr = an(),
      html = mt({ back: !0 });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">أمانات العملاء</h1><p class="og-sub">أرقام الكهرباء والغاز والتأمينات.</p>';
    html += '<form class="og-form" id="amana-search" novalidate><div class="og-field"><label for="aq">بحث بالاسم أو بالرقم</label>' +
      '<input class="og-input" id="aq" type="search" value="' + W(OG_AQ) + '" placeholder="اسم العميل أو رقم الاشتراك"></div>' +
      '<button class="og-btn og-btn--ghost og-btn--sm" type="submit">ابحث</button></form>';
    html += '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">إضافة أمانة</h2>' +
      '<form class="og-form" id="amana-add" novalidate>' +
      '<div class="og-field"><label for="am_name">اسم العميل</label><input class="og-input" id="am_name" type="text" autocomplete="off"></div>' +
      '<div class="og-field"><label for="am_phone">رقم التليفون</label><input class="og-input" id="am_phone" type="tel" dir="ltr" inputmode="numeric"></div>' +
      '<div class="og-field"><label for="am_type">النوع</label><select class="og-select" id="am_type">' +
      OG_AMANA_TYPES.map(function (t) { return '<option value="' + W(t) + '">' + W(t) + "</option>"; }).join("") + "</select></div>" +
      '<div class="og-field"><label for="am_ref">رقم الاشتراك أو العداد أو الوثيقة</label><input class="og-input" id="am_ref" type="text" dir="ltr" autocomplete="off"></div>' +
      '<div class="og-field"><label for="am_note">ملاحظة</label><input class="og-input" id="am_note" type="text"></div>' +
      '<div class="og-err" id="err_amana" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">حفظ الأمانة</button></form></div>';
    html += '<div class="og-section-title" style="margin-top:18px"><h2>' + (q ? "نتيجة البحث (" + K(rows.length) + ")" : "كل الأمانات (" + K(rows.length) + ")") + "</h2></div>";
    if (!rows.length) html += '<div class="og-empty">مفيش أمانات مسجلة.</div>';
    else {
      html += '<div class="og-list">' + rows.map(function (it, idx) {
        var paid = amanaPaid(it),
          last = (it.payments || []).slice(-1)[0];
        return '<div class="og-order-admin"><div class="og-spread"><div><b>' + W(it.name || "بدون اسم") + "</b>" +
          '<div class="og-small og-muted">' + W(it.type || "") + " · رقم <span dir=\"ltr\" data-latin>" + W(it.ref || "—") + "</span>" +
          (it.phone ? " · " + W(it.phone) : "") + "</div></div>" +
          '<span class="og-pill">' + (paid > 0 ? "اتدفع " + et(paid) : "لسه") + "</span></div>" +
          (it.note ? '<div class="og-small" style="margin-top:6px">' + W(it.note) + "</div>" : "") +
          (last ? '<div class="og-small og-muted" style="margin-top:4px">آخر دفعة ' + et(last.amount) + " — " + W(last.by || "") + "</div>" : "") +
          '<form class="og-form og-debt-pay" data-amana-id="' + W(it.id) + '" style="margin-top:8px"><div class="og-debt-payrow">' +
          '<input class="og-input" data-ap-amount type="text" inputmode="decimal" placeholder="مبلغ الدفع"><button class="og-btn og-btn--ghost og-btn--sm" type="submit">تسجيل دفع</button>' +
          (isMgr ? '<button class="og-mini-btn og-mini-btn--del" type="button" data-act="amana-del" data-id="' + W(it.id) + '">مسح</button>' : "") +
          "</div></form></div>";
      }).join("") + "</div>";
    }
    html += '<a class="og-btn og-btn--ghost" href="#/' + ("manager" === (ses.role || "") ? "manager" : "staff") + '" style="margin-top:12px">رجوع</a>';
    html += "</div></main>";
    return html;
  }
  function moneyRows() {
    var q = String(OG_MQ || "").trim().toLowerCase(),
      agg = Qn().list.slice();
    return agg.filter(function (r) {
      if (!q) return !0;
      return String(r.code || "").toLowerCase().indexOf(q) > -1 || String(r.name || "").toLowerCase().indexOf(q) > -1;
    });
  }
  function renderMoney() {
    var ses = h() || {},
      rows = moneyRows(),
      all = Qn(),
      html = mt({ back: !0 });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">المديونيات</h1><p class="og-sub">دوّر بالكود أو بالاسم، وسجّل مديونية أو سلفة.</p>';
    html += '<div class="og-stats"><div class="og-stat"><span>إجمالي المديونيات</span><b style="font-size:15px">' + et(all.total) + "</b></div>" +
      '<div class="og-stat"><span>المتبقي</span><b style="font-size:15px">' + et(all.remaining) + "</b></div></div>";
    html += '<form class="og-form" id="money-search" novalidate style="margin-top:12px"><div class="og-field"><label for="mq">بحث بالكود أو الاسم</label>' +
      '<input class="og-input" id="mq" type="search" value="' + W(OG_MQ) + '" placeholder="مثال: 15 أو عصام"></div>' +
      '<button class="og-btn og-btn--ghost og-btn--sm" type="submit">ابحث</button></form>';
    html += '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">تسجيل مديونية أو سلفة</h2>' +
      '<form class="og-form" id="money-add" novalidate>' +
      '<div class="og-field"><label for="m_kind">النوع</label><select class="og-select" id="m_kind"><option value="debt">مديونية على عميل</option><option value="loan">سلفة</option></select></div>' +
      '<div class="og-field"><label for="m_name">اسم العميل</label><input class="og-input" id="m_name" type="text" autocomplete="off"></div>' +
      '<div class="og-field"><label for="m_code">كود العميل (اختياري)</label><input class="og-input" id="m_code" type="text" dir="ltr" inputmode="numeric" placeholder="سيبها فاضية لو ملوش كود"></div>' +
      '<div class="og-field"><label for="m_phone">رقم الموبايل (اختياري)</label><input class="og-input" id="m_phone" type="tel" dir="ltr" inputmode="numeric"></div>' +
      '<div class="og-field"><label for="m_amount">المبلغ</label><input class="og-input" id="m_amount" type="text" inputmode="decimal"></div>' +
      '<div class="og-field"><label for="m_date">التاريخ</label><input class="og-input" id="m_date" type="date" value="' + dt().slice(0, 10) + '"></div>' +
      '<div class="og-field"><label for="m_note">ملاحظة</label><input class="og-input" id="m_note" type="text"></div>' +
      '<div class="og-err" id="err_money" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">حفظ</button></form></div>';
    html += '<div class="og-section-title" style="margin-top:18px"><h2>' + (OG_MQ ? "نتيجة البحث (" + K(rows.length) + ")" : "كل المديونيات") + "</h2></div>";
    if (!rows.length) html += '<div class="og-empty">مفيش نتائج.</div>';
    else {
      html += '<div class="og-list">' + rows.map(function (r) {
        return '<div class="og-order-admin"><div class="og-spread"><div><b>' + ("loan" === r.kind ? "سلفة — " : "") + W(r.name || "بدون اسم") +
          '</b><div class="og-small og-muted">كود <span dir="ltr" data-latin>' + W(r.code || "—") + "</span></div></div>" +
          '<span class="og-pill' + (r.remaining <= 0.01 ? " og-pill--done" : "") + '">' + (r.remaining <= 0.01 ? "متسدد" : "متبقي " + et(r.remaining)) + "</span></div>" +
          '<div class="og-small" style="margin-top:6px">الإجمالي ' + et(r.amount) + " · اتسدد " + et(r.paid) + "</div></div>";
      }).join("") + "</div>";
    }
    html += '<a class="og-btn og-btn--ghost" href="#/' + ("manager" === (ses.role || "") ? "manager" : "staff") + '" style="margin-top:12px">رجوع</a>';
    html += "</div></main>";
    return html;
  }
  function debtsForDay(day) {
    var mk = function () { return { took: [], paid: [], open: [], totalTook: 0, totalPaid: 0, totalOpen: 0 }; },
      out = { debt: mk(), loan: mk() };
    (Wn() || []).forEach(function (d) {
      var bucket = out["loan" === d.kind ? "loan" : "debt"],
        dDay = d.date || dayOf(d.ts) || "",
        amt = Number(d.amount || 0),
        pays = d.payments || [];
      if (dDay === day) (bucket.took.push({ name: d.name || "", code: d.code || "", amount: money2(amt), note: d.note || "" }), (bucket.totalTook += amt));
      pays.forEach(function (p) {
        if (dayOf(p.ts) === day) (bucket.paid.push({ name: d.name || "", code: d.code || "", amount: money2(p.amount), by: p.by || "", method: p.method || "" }), (bucket.totalPaid += Number(p.amount || 0)));
      });
      var paidToDay = pays.reduce(function (a, p) { return a + (dayOf(p.ts) <= day ? Number(p.amount || 0) : 0); }, 0),
        rem = money2((dDay && dDay <= day ? amt : 0) - paidToDay);
      if (rem > 0.009) (bucket.open.push({ name: d.name || "", code: d.code || "", remaining: rem }), (bucket.totalOpen += rem));
    });
    ["debt", "loan"].forEach(function (k) {
      var b = out[k];
      (b.open.sort(function (x, y) { return y.remaining - x.remaining; }),
        (b.totalTook = money2(b.totalTook)), (b.totalPaid = money2(b.totalPaid)), (b.totalOpen = money2(b.totalOpen)));
    });
    return out;
  }
  function reportData(day) {
    var list = m().filter(function (o) { return dayOf(o.at || o.ts) === day; }),
      sold = list.filter(function (o) { return "done" === o.status; }),
      cancel = list.filter(function (o) { return "cancel" === o.status; }),
      open = list.filter(function (o) { return "done" !== o.status && "cancel" !== o.status; }),
      sum = function (a) { return money2(a.reduce(function (t, o) { return t + Number(o.total || o.amount || 0); }, 0)); },
      items = {}, order = [];
    sold.forEach(function (o) {
      var k = o.serviceName || "خدمة";
      items[k] || ((items[k] = { name: k, count: 0, total: 0 }), order.push(k));
      (items[k].count++, (items[k].total = money2(items[k].total + Number(o.total || o.amount || 0))));
    });
    var ses = h() || {},
      sh = shiftForDay(day),
      ops = (s(Ma, []) || []).filter(function (o) { return dayOf(o.ts) === day; }),
      inn = 0, out = 0;
    ops.forEach(function (o) { "in" === o.dir ? (inn += Number(o.amount || 0)) : "out" === o.dir && (out += Number(o.amount || 0)); });
    var opening = sh ? Number(sh.opening || 0) : 0,
      expected = money2(opening + inn - out),
      counted = sh && null != sh.counted ? Number(sh.counted) : null;
    return {
      day: day, total: sum(sold), cancelTotal: sum(cancel), openTotal: sum(open),
      count: list.length, soldCount: sold.length, cancelCount: cancel.length, openCount: open.length,
      items: order.map(function (k) { return items[k]; }),
      drawer: { opening: money2(opening), in: money2(inn), out: money2(out), expected: expected,
                counted: counted, diff: null == counted ? null : money2(counted - expected), ops: ops.length },
      debts: debtsForDay(day),
      device: devName(), deviceId: devId(), by: (ses.name || ""), at: new Date().toISOString()
    };
  }
  function ensurePrintCss() {
    if (document.getElementById("og-print-css")) return;
    var st = document.createElement("style");
    st.id = "og-print-css";
    st.textContent = "@media print{body>*{display:none!important}#og-print{display:block!important;position:static!important;width:100%!important}@page{size:A4;margin:14mm}}#og-print{display:none}";
    document.head.appendChild(st);
  }
  function debtsBlock(d) {
    var all = d.debts || { debt: {}, loan: {} },
      part = function (b, title, openTitle, tookTitle) {
        b = b || { took: [], paid: [], open: [], totalTook: 0, totalPaid: 0, totalOpen: 0 };
        var rows = function (list, cols) {
          if (!list.length) return '<tr><td colspan="' + cols.length + '">مفيش</td></tr>';
          return list.map(function (r) {
            return "<tr>" + cols.map(function (c) { return "<td>" + W(r[c.k] == null ? "" : r[c.k]) + "</td>"; }).join("") + "</tr>";
          }).join("");
        };
        return '<h3 style="font-size:15px;margin:16px 0 6px">' + title + "</h3>" +
          '<div class="og-small og-muted" style="margin-bottom:6px">' + openTitle + " لحد آخر اليوم: <b>" + et(b.totalOpen) + "</b></div>" +
          '<table class="og-rep-table"><thead><tr><th>' + tookTitle + '</th><th>الكود</th><th>المبلغ</th></tr></thead><tbody>' +
          rows(b.took, [{ k: "name" }, { k: "code" }, { k: "amount" }]) + "</tbody></table>" +
          '<table class="og-rep-table" style="margin-top:8px"><thead><tr><th>سدّد النهاردة</th><th>الكود</th><th>المبلغ</th><th>الموظف</th></tr></thead><tbody>' +
          rows(b.paid, [{ k: "name" }, { k: "code" }, { k: "amount" }, { k: "by" }]) + "</tbody></table>" +
          '<table class="og-rep-table" style="margin-top:8px"><thead><tr><th>اللي عليهم</th><th>الكود</th><th>المتبقي</th></tr></thead><tbody>' +
          rows(b.open, [{ k: "name" }, { k: "code" }, { k: "remaining" }]) + "</tbody></table>" +
          '<div class="og-small og-muted" style="margin-top:8px">اتاخد النهاردة: ' + et(b.totalTook) + " · اتسدد النهاردة: " + et(b.totalPaid) + "</div>";
      };
    return part(all.debt, "مديونيات النهاردة", "إجمالي المديونيات المفتوحة", "خد مديونية النهاردة") +
      part(all.loan, "سلف النهاردة", "إجمالي السلف المفتوحة", "خد سلفة النهاردة");
  }
  function reportHtml(d) {
    var rows = d.items.map(function (i) {
      return "<tr><td>" + W(i.name) + "</td><td>" + K(i.count) + "</td><td>" + et(i.total) + "</td></tr>";
    }).join("");
    if (!rows) rows = '<tr><td colspan="3">مفيش مبيعات في اليوم ده</td></tr>';
    return '<div class="og-rep" id="og-rep-body"><h2 style="font-size:17px;margin:0 0 4px">تقرير يوم ' + K(d.day) + "</h2>" +
      '<div class="og-small og-muted">' + W(u().brand) + " · " + W(d.device) + " · اتحفظ " + K(new Date().toTimeString().slice(0, 5)) + "</div>" +
      '<div class="og-stats" style="grid-template-columns:repeat(2,1fr);margin-top:12px">' +
      '<div class="og-stat"><span>إجمالي المبيعات</span><b>' + et(d.total) + "</b></div>" +
      '<div class="og-stat"><span>عدد الطلبات</span><b>' + K(d.count) + "</b></div>" +
      '<div class="og-stat"><span>منفّذ</span><b>' + K(d.soldCount) + "</b></div>" +
      '<div class="og-stat"><span>ملغي</span><b>' + K(d.cancelCount) + "</b></div>" +
      "</div>" +
      '<h3 style="font-size:15px;margin:16px 0 6px">الأصناف والكميات</h3>' +
      '<table class="og-rep-table"><thead><tr><th>الخدمة</th><th>العدد</th><th>الإجمالي</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<h3 style="font-size:15px;margin:16px 0 6px">الدرج — ' + W(d.device) + "</h3>" +
      '<table class="og-rep-table"><tbody>' +
      "<tr><td>فتح الوردية</td><td>" + et(d.drawer.opening) + "</td></tr>" +
      "<tr><td>داخل</td><td>" + et(d.drawer.in) + "</td></tr>" +
      "<tr><td>خارج</td><td>" + et(d.drawer.out) + "</td></tr>" +
      "<tr><td><b>الكاش المتوقع</b></td><td><b>" + et(d.drawer.expected) + "</b></td></tr>" +
      "<tr><td>المعدود</td><td>" + (null == d.drawer.counted ? "—" : et(d.drawer.counted)) + "</td></tr>" +
      "<tr><td>الفرق</td><td>" + (null == d.drawer.diff ? "—" : et(d.drawer.diff)) + "</td></tr>" +
      "</tbody></table>" +
      '<div class="og-small og-muted" style="margin-top:10px">ملحوظة: الدرج بيتحسب من الجهاز ده بس (' + W(d.device) + ").</div>" +
      debtsBlock(d) + "</div>";
  }
  /* ---------------- v158: إعداد أول مرة (للنسخ الفاضية) ---------------- */
  function renderSetup() {
    var html = mt({});
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + z("gear") + '</span><div><h1 class="og-h1">إعداد المحل</h1><p class="og-sub">مرة واحدة في أول تشغيل: اسم المحل، رقم الواتساب، وحساب المدير.</p></div></div>';
    html += '<form class="og-form" id="setup-form" novalidate>' +
      '<div class="og-field"><label for="su_brand">اسم المحل</label><input class="og-input" id="su_brand" type="text" value="' + W(u().brand || "") + '"></div>' +
      '<div class="og-field"><label for="su_wa">رقم الواتساب (محلي أو دولي)</label><input class="og-input" id="su_wa" type="tel" dir="ltr" value="' + W(u().whatsapp || "") + '"></div>' +
      '<div class="og-field"><label for="su_logo">رابط اللوجو (اختياري)</label><input class="og-input" id="su_logo" type="text" dir="ltr" value="' + W((window.OG_CONFIG || {}).logo || "") + '"></div>' +
      '<div class="og-field"><label for="su_code">كود المدير (٤ أرقام أو أكتر)</label><input class="og-input" id="su_code" type="tel" inputmode="numeric" dir="ltr" placeholder="••••"></div>' +
      '<div class="og-field"><label for="su_pass">باسورد المدير (٦ حروف أو أرقام على الأقل)</label><input class="og-input" id="su_pass" type="password" dir="ltr"></div>' +
      '<div class="og-err" id="err_setup" hidden></div>' +
      '<button class="og-btn og-btn--primary" type="submit">تمّم الإعداد</button></form>';
    html += '<div class="og-note">' + z("info") + '<span>بعد الإعداد هتدخل كمدير وتضيف موظفينك من «الموظفين والأكواد».</span></div>';
    html += "</div></main>";
    return html;
  }
  var REP_REMOTE = {}, REP_TRIED = "";
  function remoteRows(day) {
    var ids = Object.keys(REP_REMOTE[day] || {});
    if (!ids.length) return "";
    var html = '<h3 style="font-size:15px;margin:16px 0 6px">كل الأجهزة — ' + K(day) + '</h3><table class="og-rep-table"><thead><tr><th>الجهاز</th><th>الطلبات</th><th>المبيعات</th><th>الفرق</th></tr></thead><tbody>';
    ids.forEach(function (k) {
      var d = REP_REMOTE[day][k] || {};
      html += "<tr><td>" + W(d.device || "جهاز") + "</td><td>" + K(d.count || 0) + "</td><td>" + et(d.total || 0) + "</td><td>" +
        (d.drawer && null != d.drawer.diff ? et(d.drawer.diff) : "—") + "</td></tr>";
    });
    return html + "</tbody></table>";
  }
  function loadRemoteReports(day) {
    if (!window.OGCloud || !window.OGCloud.pullReport) return;
    if (REP_TRIED === day) return;
    REP_TRIED = day;
    window.OGCloud.pullReport(day).then(function (doc) {
      if (doc && doc.devices && Object.keys(doc.devices).length) {
        REP_REMOTE[day] = doc.devices;
        try { Gn(); } catch (e) {}
      }
    }).catch(function () {});
  }
  function autoSaveReport(day) {
    if (!window.OGCloud || !window.OGCloud.saveReport) return;
    try {
      var d = reportData(day);
      window.OGCloud.saveReport(d.day, d);
    } catch (e) {}
  }
  function renderReports(day) {
    day = /^\d{4}-\d{2}-\d{2}$/.test(day || "") ? day : todayKey();
    REP_DAY = day;
    var d = reportData(day),
      html = mt({ back: !0 });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + z("chart") + '</span><div><h1 class="og-h1">التقارير اليومية</h1><p class="og-sub">تقرير كل يوم بيتحفظ لوحده، وتقدر ترجع لأي يوم فات.</p></div></div>';
    html += '<form class="og-form" id="rep-form" novalidate><div class="og-field"><label for="rep_day">اختار اليوم</label><input class="og-input" id="rep_day" type="date" dir="ltr" value="' + day + '"></div><div class="og-field"><label for="rep_dev">اسم الجهاز (بيظهر في التقرير)</label><input class="og-input" id="rep_dev" type="text" value="' + W(devName()) + '"></div><button class="og-btn og-btn--ghost og-btn--sm" type="submit">اعرض التقرير</button></form>';
    html += '<div class="og-card og-pad" style="margin-top:14px">' + reportHtml(d) + remoteRows(day) + "</div>";
    html += '<div class="og-spread" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="og-btn og-btn--primary" data-act="rep-print" type="button">طباعة</button><button class="og-btn og-btn--ghost" data-act="rep-csv" type="button">تصدير ملف</button><button class="og-btn og-btn--ghost" data-act="rep-drawer-csv" type="button">تصدير حركات الدرج</button></div>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager" style="margin-top:10px">رجوع للوحة المدير</a>';
    html += "</div></main>";
    setTimeout(function () {
      (autoSaveReport(day), loadRemoteReports(day));
    }, 60);
    return html;
  }
  function repCsv(d) {
    var t = [["تقرير يوم " + d.day], ["المحل", u().brand], ["الجهاز", d.device], []];
    t.push(["إجمالي المبيعات", d.total], ["عدد الطلبات", d.count], ["منفذ", d.soldCount], ["ملغي", d.cancelCount], ["قيمة الملغي", d.cancelTotal], []);
    t.push(["الخدمة", "العدد", "الإجمالي"]);
    d.items.forEach(function (i) { t.push([i.name, i.count, i.total]); });
    t.push([], ["فتح الوردية", d.drawer.opening], ["داخل", d.drawer.in], ["خارج", d.drawer.out],
      ["الكاش المتوقع", d.drawer.expected], ["المعدود", null == d.drawer.counted ? "" : d.drawer.counted],
      ["الفرق", null == d.drawer.diff ? "" : d.drawer.diff]);
    var dbAll = d.debts || { debt: {}, loan: {} },
      dbBlock = function (b, label) {
        b = b || { took: [], paid: [], open: [], totalTook: 0, totalPaid: 0, totalOpen: 0 };
        (t.push([], [label], ["خد " + label + " النهاردة", "الكود", "المبلغ"]),
          b.took.forEach(function (r) { t.push([r.name, r.code, r.amount]); }),
          t.push(["إجمالي اللي اتاخد النهاردة", "", b.totalTook], [], ["سدّد النهاردة", "الكود", "المبلغ", "الموظف"]),
          b.paid.forEach(function (r) { t.push([r.name, r.code, r.amount, r.by]); }),
          t.push(["إجمالي اللي اتسدد النهاردة", "", b.totalPaid], [], ["اللي عليهم فلوس لحد آخر اليوم", "الكود", "المتبقي"]),
          b.open.forEach(function (r) { t.push([r.name, r.code, r.remaining]); }),
          t.push(["إجمالي المفتوح", "", b.totalOpen]));
      };
    (dbBlock(dbAll.debt, "المديونيات"), dbBlock(dbAll.loan, "السلف"));
    var csv = "\ufeff" + t.map(function (r) { return r.map(function (c) { return Ze(c); }).join(","); }).join("\r\n"),
      blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omar-report-" + d.day + ".csv";
    (document.body.appendChild(a), a.click(), document.body.removeChild(a),
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000));
    rt("تم تصدير تقرير " + d.day);
  }
  function drawerCsv(d) {
    var ses = h() || {},
      sh = shiftForDay(d.day),
      ops = (s(Ma, []) || [])
        .filter(function (o) { return dayOf(o.ts) === d.day; })
        .sort(function (a, b) { return new Date(a.ts) - new Date(b.ts); }),
      rows = [["التاريخ والوقت", "الجهاز", "الموظف", "النوع", "الاتجاه", "المبلغ", "الرصيد بعد العملية", "ملاحظة"]],
      bal = sh ? Number(sh.opening || 0) : 0;
    function hm(v) {
      var t = new Date(v);
      if (!v || isNaN(t)) return String(v || "").replace("T", " ").slice(0, 16);
      try {
        return t.toLocaleString("sv-SE", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
      } catch (e) {
        return String(v).replace("T", " ").slice(0, 16);
      }
    }
    if (sh)
      rows.push([sh.startedAt ? hm(sh.startedAt) : d.day, d.device,
        sh.by || "", "فتح وردية", "بداية", money2(bal), money2(bal), ""]);
    ops.forEach(function (o) {
      var dir = "out" === o.dir ? "خارج" : "in" === o.dir ? "داخل" : "بدون اتجاه";
      ("in" === o.dir && (bal += Number(o.amount || 0)), "out" === o.dir && (bal -= Number(o.amount || 0)));
      rows.push([hm(o.ts), d.device, o.employee || "", (ja[o.type] || {}).label || o.type || "حركة", dir,
        money2(o.amount), money2(bal),
        o.note || (o.customer ? o.customer + (o.service ? " — " + o.service : "") : "")]);
    });
    if (sh && null != sh.counted)
      rows.push([sh.closedAt ? hm(sh.closedAt) : d.day, d.device, sh.by || "", "قفل وردية", "معدود", money2(sh.counted), money2(sh.counted),
        "الفرق: " + money2(sh.counted - bal)]);
    if (rows.length < 2) rows.push([d.day, d.device, "", "مفيش حركات درج في اليوم ده", "", "", "", ""]);
    var csv = "\ufeff" + rows.map(function (r) { return r.map(function (c) { return Ze(c); }).join(","); }).join("\r\n"),
      blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omar-drawer-" + d.day + ".csv";
    (document.body.appendChild(a), a.click(), document.body.removeChild(a),
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000));
    rt("تم تصدير حركات الدرج — " + d.day + " (" + K(Math.max(0, rows.length - 1)) + " سطر)");
  }
  function repPrint(d) {
    ensurePrintCss();
    var old = document.getElementById("og-print");
    if (old) old.parentNode.removeChild(old);
    var box = document.createElement("div");
    box.id = "og-print";
    box.innerHTML = reportHtml(d);
    document.body.appendChild(box);
    setTimeout(function () { window.print(); }, 120);
  }
  var je = null,
    qe = "og_auth_v1";
  function De() {
    var t = s(qe, null);
    return (
      t || (t = {}),
      t.managerCode || (t.managerCode = ""),
      t.managerHash || (t.managerHash = ""),
      t.managerSalt || (t.managerSalt = ""),
      t.employees ||
        (t.employees = [
          {
            code: "655660",
            name: "محمد",
            role: "staff",
            salt: "og2026x",
            hash: "8012a7e5ece3160fe8b72271b412adc454c7ab48d390e2f21e9513dfd25f8bd3",
            active: !0,
            temp: !0,
          },
        ]),
      (t.employees = t.employees.filter(function (t) {
        return !(t.temp && "موظف تجريبي" === t.name);
      })),
      t
    );
  }
  function Te(t) {
    var e = Object.assign(De(), t || {});
    return (r(qe, e), e);
  }
  function Ge() {
    var t = new Uint8Array(8);
    crypto.getRandomValues(t);
    for (var e = "", a = 0; a < t.length; a++)
      e += ("0" + t[a].toString(16)).slice(-2);
    return e;
  }
  function Le(t, e) {
    return (
      (a = e + ":" + t),
      (n = new TextEncoder().encode(a)),
      crypto.subtle.digest("SHA-256", n).then(function (t) {
        for (var e = new Uint8Array(t), a = "", n = 0; n < e.length; n++)
          a += ("0" + e[n].toString(16)).slice(-2);
        return a;
      })
    );
    var a, n;
  }
  function He(t) {
    return String(t || "")
      .replace(/[\u0660-\u0669]/g, function (t) {
        return String(Z.indexOf(t));
      })
      .replace(/[^0-9]/g, "");
  }
  function ze() {
    return De().employees || [];
  }
  function Fe(t) {
    Te({ employees: t });
    if (window.OGCloud && window.OGCloud.pushStaff)
      try {
        var d = De();
        window.OGCloud.pushStaff(t, {
          managerCode: d.managerCode || "",
          managerSalt: d.managerSalt || "",
          managerHash: d.managerHash || "",
        });
      } catch (e) {}
  }
  function Pe(t) {
    if (!t || !t.length) return !1;
    var e = ze().slice(),
      a = {};
    e.forEach(function (t) {
      a[String(t.code)] = t;
    });
    var n = !1;
    return (
      t.forEach(function (t) {
        if (t && t.code && t.hash) {
          var e = String(t.code),
            o = a[e];
          (o &&
            o.hash === t.hash &&
            o.name === t.name &&
            (!1 !== o.active) == (!1 !== t.active)) ||
            ((a[e] = {
              code: e,
              name: t.name || (o && o.name) || "",
              role: t.role || "staff",
              salt: t.salt || "",
              hash: t.hash,
              active: !1 !== t.active,
            }),
            (n = !0));
        }
      }),
      n &&
        Te({
          employees: Object.keys(a).map(function (t) {
            return a[t];
          }),
        }),
      n
    );
  }
  function PeDoc(d) {
    if (!d) return !1;
    var c = Pe(d.employees || []),
      mc = String(d.managerCode || ""),
      mh = String(d.managerHash || ""),
      ms = String(d.managerSalt || "");
    if (mc && mc !== De().managerCode) ((Te({ managerCode: mc })), (c = !0));
    if (mh && (mh !== De().managerHash || ms !== De().managerSalt))
      ((Te({ managerHash: mh, managerSalt: ms })), (c = !0));
    return c;
  }
  function Re(t) {
    for (var e = ze(), a = He(t), n = 0; n < e.length; n++)
      if (String(e[n].code) === a) return e[n];
    return null;
  }
  function Ve() {
    for (var t = {}, e = ze(), a = 0; a < e.length; a++)
      t[String(e[a].code)] = 1;
    for (var n = 0; n < 50; n++) {
      var o = String(Math.floor(1e5 + 9e5 * Math.random()));
      if (!t[o] && o !== String(De().managerCode)) return o;
    }
    return String(Math.floor(1e5 + 9e5 * Math.random()));
  }
  function Ue(t) {
    var e = "supervisor" === t,
      a = mt({ right: ft() });
    return (
      (a += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (a +=
        '<div class="og-review-head"><span class="og-tile-ic">' +
        z(e ? "receipt" : "user") +
        '</span><div><h1 class="og-h1">دخول ' +
        (e ? "المسؤول" : "الموظف") +
        '</h1><p class="og-sub">الكود والباسورد اللي المدير عملك.</p></div></div>'),
      (a +=
        '<form class="og-form" id="emp-form" data-role="' +
        t +
        '" novalidate><div class="og-field"><label for="emp_code">الكود</label><input class="og-input" id="emp_code" type="tel" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="••••••"></div><div class="og-field"><label for="emp_pass">الباسورد</label><input class="og-input" id="emp_pass" type="password" autocomplete="current-password" dir="ltr"></div><div class="og-err" id="err_emp" hidden></div><button class="og-btn og-btn--dark" type="submit">دخول</button></form>'),
      (a +=
        '<div class="og-note">' +
        z("info") +
        "<span>مش عندك كود؟ المدير هو اللي بيعمل الأكواد من حسابه.</span></div>"),
      (a +=
        '<div class="og-roles"><a href="#/">' +
        z("back") +
        "رجوع لدخول العملاء</a></div>"),
      (a += "</div></main>")
    );
  }
  function Ye(t, e, a, n, o) {
    return (
      '<a class="og-tile' +
      (o ? " og-tile--primary" : "") +
      '" href="' +
      t +
      '"><span class="og-tile-ic">' +
      z(e) +
      "</span><span><b>" +
      W(a) +
      "</b><span>" +
      n +
      "</span></span></a>"
    );
  }
  function $e(t, e) {
    return (
      '<div class="og-sect"><h2 class="og-sect-h">' +
      W(t) +
      '</h2><div class="og-navtiles">' +
      e +
      "</div></div>"
    );
  }
  function We(t) {
    return "done" === t
      ? "تم التسليم"
      : "inprogress" === t
        ? "قيد التنفيذ"
        : "cancel" === t
          ? "ملغي"
          : "new" === t
            ? "جديد"
            : t || "";
  }
  function Je(t) {
    var e = (function (t) {
        return !1 !== t.paid || t.settledAt
          ? !1 === t.paid && t.settledAt
            ? { cls: "done", label: "آجل، مسدد" }
            : Tt(t.status)
          : { cls: "credit", label: "آجل" };
      })(t),
      a = e.cls,
      n = e.label,
      o = an() ? "#/manager" : "#/staff",
      i =
        '<div class="og-oc-more" hidden><div class="og-oc-line"><span>العميل</span><b>' +
        W(t.customer.name) +
        '</b></div><div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' +
        W(t.customer.phone || "-") +
        "</b></div>" +
        (t.takenByName
          ? '<div class="og-oc-line"><span>بيتنفذ بواسطة</span><b>' +
            W(t.takenByName) +
            "</b></div>"
          : "") +
        ((t.fields || []).length
          ? '<dl class="og-rows">' +
            (t.fields || [])
              .map(function (t) {
                return (
                  '<div class="og-rowline"><dt>' +
                  W(t.label) +
                  "</dt><dd>" +
                  W(t.value) +
                  "</dd></div>"
                );
              })
              .join("") +
            "</dl>"
          : "") +
        (null != t.amount
          ? '<div class="og-oc-line"><span>المبلغ</span><b>' +
            et(t.amount) +
            "</b></div>"
          : "") +
        (t.commission > 0
          ? '<div class="og-oc-line"><span>العمولة</span><b>' +
            et(t.commission) +
            "</b></div>"
          : "") +
        '<div class="og-oc-acts"><a class="og-mini-btn" href="' +
        o +
        "/ord/" +
        W(t.docId) +
        '">فتح الطلب</a>' +
        (!1 !== u().waOrders && vt()
          ? '<a class="og-mini-btn" href="' +
            W(gt(ct(t))) +
            '" target="_blank" rel="noopener">إرسال على واتساب</a>'
          : "") +
        (an() && t.docId
          ? '<a class="og-mini-btn" href="#/manager/order/' +
            W(t.id) +
            '">تعديل الطلب</a>'
          : "") +
        '</div><div class="og-status-btns"><button class="og-chip' +
        ("inprogress" === t.status ? " is-on" : "") +
        '" data-act="ostatus" data-doc="' +
        W(t.docId) +
        '" data-val="inprogress">قيد التنفيذ</button><button class="og-chip' +
        ("done" === t.status ? " is-on" : "") +
        '" data-act="ostatus" data-doc="' +
        W(t.docId) +
        '" data-val="done">تم التسليم</button><button class="og-chip' +
        ("cancel" === t.status ? " is-on" : "") +
        '" data-act="ostatus" data-doc="' +
        W(t.docId) +
        '" data-val="cancel">ملغي</button></div></div>';
    return (
      '<div class="og-oc"><div class="og-oc-row"><b class="og-oc-t">' +
      W(t.serviceName) +
      '</b><span class="og-oc-meta">' +
      at(t.id) +
      " · " +
      st(t.ts) +
      '</span><span class="og-pill og-pill--' +
      a +
      ' og-oc-pill">' +
      n +
      '</span><b class="og-oc-amt">' +
      (null != t.total ? et(t.total) : "حسب المحل") +
      '</b><button class="og-oc-btn" data-act="oc-more">التفاصيل</button></div>' +
      i +
      "</div>"
    );
  }
  var Xe = { filter: "all", q: "" };
  function Ze(t) {
    var e = String(null == t ? "" : t);
    return (/[",\n]/.test(e) && (e = '"' + e.replace(/"/g, '""') + '"'), e);
  }
  function Ke() {
    var e = m(),
      a = e.filter(function (t) {
        return "new" === t.status;
      }).length,
      n = e.filter(function (t) {
        return "done" === t.status;
      }),
      o = n.reduce(function (t, e) {
        return t + Number(e.commission || 0);
      }, 0),
      i = m()
        .slice()
        .sort(function (t, e) {
          return new Date(e.ts) - new Date(t.ts);
        })
        .filter(function (t) {
          return !(
            ("all" !== Xe.filter && t.status !== Xe.filter) ||
            (Xe.q &&
              -1 ===
                (
                  t.id +
                  " " +
                  t.customer.name +
                  " " +
                  t.customer.phone +
                  " " +
                  t.serviceName +
                  " " +
                  t.catTitle +
                  " " +
                  (t.executedBy || "")
                )
                  .toLowerCase()
                  .indexOf(Xe.q.toLowerCase()))
          );
        }),
      s = u(),
      r = mt({
        right:
          '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' +
          z("user") +
          "</button>",
      });
    return (
      (r += '<main class="og-main"><div class="og-wrap">'),
      (r +=
        '<div class="og-spread"><div><h1 class="og-h1">لوحة المدير</h1><p class="og-sub">كل الطلبات اللي جت واتنفذت، ومين نفّذها.</p></div><span style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/orders">' +
        z("orders") +
        "طلبات العملاء" +
        (A() ? '<i class="og-bell-n">' + K(A()) + "</i>" : "") +
        '</a><a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/notifs">' +
        z("info") +
        'تنبيهات الإدارة</a><a class="og-btn og-btn--ghost og-btn--sm" href="#/reset">' +
        z("refresh") +
        'إعادة تهيئة</a><a class="og-btn og-btn--ghost og-btn--sm" href="#/reports">' +
        z("chart") +
        'التقارير اليومية</a><button class="og-btn og-btn--ghost og-btn--sm" data-act="export-excel" type="button">' +
        z("chart") +
        'تصدير Excel</button><a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/settings">' +
        z("gear") +
        "الإعدادات</a></span></div>"),
      (r +=
        '<div class="og-banner" style="margin-top:14px">' +
        z("info") +
        "<div>الطلبات بتوصل جوه الأبليكيشن لكل الموظفين والمدير لحظياً. الواتساب احتياطي" +
        (!1 !== s.waOrders ? " (شغال)" : " (مقفول)") +
        ": <code data-latin>+" +
        W(X(s.whatsapp)) +
        "</code>" +
        (X(s.whatsapp) === X(t.whatsapp || "")
          ? "، الرقم مؤقت (من إعدادات التطبيق)."
          : "، متغيّر على الجهاز ده.") +
        "</div></div>"),
      (r +=
        '<div class="og-stats"><div class="og-stat"><span>إجمالي الطلبات</span><b>' +
        e.length +
        '</b></div><div class="og-stat"><span>طلبات جديدة</span><b>' +
        a +
        '</b></div><div class="og-stat"><span>قيد التنفيذ</span><b>' +
        e.filter(function (t) {
          return "inprogress" === t.status;
        }).length +
        '</b></div><div class="og-stat"><span>تم تسليمها</span><b>' +
        n.length +
        '</b></div><div class="og-stat"><span>عمولات محصّلة</span><b style="font-size:17px">' +
        et(o) +
        "</b></div></div>"),
      (r += (function () {
        var t = window.OG_FIXTURES;
        if (!t || !t.matches || !t.matches.length) return "";
        var e = Date.now() - 108e5,
          a = t.matches
            .filter(function (t) {
              return (
                new Date(
                  t.date + "T" + (t.time || "00:00") + ":00",
                ).getTime() >= e
              );
            })
            .slice(0, 5);
        if (!a.length) return "";
        var n =
          '<div class="og-fx"><div class="og-fx-head"><b>مباريات الزمالك</b><span>بيتحدث</span></div>';
        return (
          a.forEach(function (t) {
            var e = new Date(t.date + "T00:00:00");
            n +=
              '<div class="og-fx-row"><div class="og-fx-date"><b>' +
              K(e.getDate()) +
              " " +
              kt[e.getMonth()] +
              "</b><span>" +
              It[e.getDay()] +
              '</span></div><div class="og-fx-mid"><b>' +
              W(t.home) +
              " × " +
              W(t.away) +
              "</b><span>" +
              W(t.comp) +
              (t.venue ? " · " + W(t.venue) : "") +
              '</span></div><div class="og-fx-time">' +
              (t.time ? Ct(t.time) : "—") +
              "</div></div>";
          }),
          (n +=
            '<div class="og-fx-foot">آخر تحديث ' +
            K("15/12/2026") +
            " · " +
            W(t.note || "") +
            "</div></div>")
        );
      })()),
      (r += (function () {
        if (!an()) return "";
        Wt();
        var t = Xt(),
          e = !1 !== Yt().on;
        return (
          '<div class="og-prayer"><div class="og-prayer-main"><span>الصلاة الجاية</span><b>' +
          (t ? W(t.name) + " · " + Ct(t.hm) : "بنحدّث المواعيد…") +
          '</b><i>توقيت القاهرة</i></div><div class="og-prayer-side"><label class="og-check"><input type="checkbox" id="st_adhan"' +
          (e ? " checked" : "") +
          '> الأذان</label><button class="og-mini-btn" data-act="adhan-test" type="button">تجربة</button></div></div>'
        );
      })()),
      (r += $e(
        "الإدارة",
        Ye(
          "#/manager/employees",
          "staff",
          "الموظفين والأكواد",
          "إضافة موظف وباسورداته",
        ) +
          Ye("#/manager/accounts", "orders", "الحسابات", "بند بند: كاش وآجل") +
          Ye("#/manager/audit", "lock", "سجل التعديلات", "كل تعديل ومين عمله") +
          Ye(
            "#/manager/disputes",
            "bell",
            "اعتراضات العملاء",
            pa().filter(function (t) {
              return "open" === t.status;
            }).length + " مستني رد",
          ) +
          Ye(
            "#/manager/payments",
            "transfer",
            "تحويلات العملاء",
            ce().length + " بانتظار التأكيد",
          ) +
          Ye(
            "#/manager/paynumbers",
            "phone",
            "أرقام السداد",
            "تعديل أرقام فودافون كاش وإنستاباي",
          ) +
          Ye(
            "#/manager/debts",
            "receipt",
            "المديونيات",
            Kn() > 0 ? "متبقي " + et(Kn()) : "مفيش مديونيات",
          ) +
          Ye("#/manager/link", "user", "ربط عميل بكود", "كود واحد للعميل") +
          Ye(
            "#/manager/merge",
            "transfer",
            "دمج كودين",
            "لو العميل ظهر بكودين",
          ),
      )),
      (r += $e(
        "الكاش والعهد",
        Ye("#/manager/handover", "coins", "تسليم نقد", "عهدة للمحل") +
          Ye("#/handovers", "clipboard", "العهد", "تأكيد الاستلام"),
      )),
      (r += $e(
        "الخدمات والأرصدة",
        Ye("#/machines", "bolt", "أرصدة الماكينات", "تحديث الأرصدة"),
      )),
      (r +=
        '<div class="og-search" style="margin:6px 0 12px">' +
        z("search") +
        '<input id="aq" type="search" placeholder="دوّر برقم الطلب أو اسم العميل أو الموظف" value="' +
        W(Xe.q) +
        '"></div>'),
      (r +=
        '<div class="og-filters">' +
        [
          ["all", "الكل"],
          ["new", "جديد"],
          ["inprogress", "قيد التنفيذ"],
          ["done", "تم"],
          ["cancel", "ملغي"],
        ]
          .map(function (t) {
            return (
              '<button class="og-chip' +
              (Xe.filter === t[0] ? " is-on" : "") +
              '" data-act="filter" data-val="' +
              t[0] +
              '">' +
              t[1] +
              "</button>"
            );
          })
          .join("") +
        "</div>"),
      i.length
        ? (r += i.map(Je).join(""))
        : (r +=
            '<div class="og-empty">' +
            z("orders") +
            "مفيش طلبات في الفلتر ده.</div>"),
      (r += "</div></main>")
    );
  }
  function Qe() {
    var t,
      e = u(),
      a = mt({
        right:
          '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    return (
      (a += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (a +=
        '<h1 class="og-h1">إعدادات المدير</h1><p class="og-sub">كل الأرقام والنسب هنا، مفيش أي حاجة متحسبة من التطبيق لوحده.</p>'),
      (a += '<form class="og-settings" id="set-form">'),
      (a +=
        '<div class="og-field"><label>رقم واتساب استقبال الطلبات</label><input class="og-input" id="st_wa" type="tel" inputmode="numeric" dir="ltr" value="' +
        W(e.whatsapp) +
        '"><div class="og-err" id="err_wa" hidden></div><div class="og-hint">اكتبه محلي <span dir="ltr" data-latin>01227372220</span> أو دولي <span dir="ltr" data-latin>201227372220</span> — التطبيق بيحوّله لوحده للصيغة الدولية. افتح نفس الرقم على واتساب الويب في المحل عشان الإشعار ييجي على الكمبيوتر. الرقم الافتراضي لكل الأجهزة في <b>config.js</b>.</div></div>'),
      (a +=
        '<div class="og-field"><label>رسالة واتساب مع كل طلب (احتياطي)</label><label class="og-check"><input type="checkbox" id="st_waorders"' +
        (!1 !== e.waOrders ? " checked" : "") +
        '> شغّل الواتساب كمان كنسخة احتياطية</label><div class="og-hint">الطلبات بتوصل للموظفين والمدير جوه الأبليكيشن لحظياً على كل الأجهزة. لو الخيار ده مقفول، مفيش رسالة واتساب هتفتح للعميل.</div></div>'),
      (a +=
        '<div class="og-field"><label>نسبة العمولة على المدفوعات (٪)</label><input class="og-input" id="st_pct" type="text" inputmode="decimal" value="' +
        W(K(e.commissionPercent)) +
        '"><div class="og-hint">٠ = مفيش عمولة. لو كتبت نسبة، بتتحسب على مبلغ الطلب وتظهر في المراجعة.</div></div>'),
      (a +=
        '<div class="og-field"><label>عمولة ثابتة لكل طلب (ج.م)</label><input class="og-input" id="st_fixed" type="text" inputmode="decimal" value="' +
        W(K(e.commissionFixed)) +
        '"></div>'),
      (a +=
        '<div class="og-field"><label>فئات الشحن السريع (بالجنيه، مفصولة بفاصلة)</label><input class="og-input" id="st_presets" type="text" value="' +
        W(K((e.rechargePresets || []).join(","))) +
        '"></div>'),
      (a +=
        '<div class="og-field"><label>ملاحظة المنتجات</label><textarea class="og-textarea" id="st_store">' +
        W(e.storeNote) +
        "</textarea></div>"),
      (a +=
        '<div class="og-sec"><h2 class="og-h2">الخدمات والأرصدة</h2><p class="og-small og-muted">الأسماء والنسب هنا هي اللي بتظهر للموظف في العمليات والوردية.</p>'),
      _a().forEach(function (t) {
        a +=
          '<div class="og-chcard"><input class="og-input" id="ch_name_' +
          W(t.id) +
          '" type="text" value="' +
          W(t.name) +
          '"><div class="og-chcard-b"><span class="og-small og-muted">عمولة %</span><input class="og-input og-chpct" id="ch_pct_' +
          W(t.id) +
          '" type="text" inputmode="decimal" value="' +
          W(K(t.pct || 0)) +
          '"><span class="og-small og-muted">عمولة ثابتة (ج.م)</span><input class="og-input og-chpct" id="ch_fee_' +
          W(t.id) +
          '" type="text" inputmode="decimal" value="' +
          W(K(t.fee || 0)) +
          '"><button type="button" class="og-mini-btn og-mini-btn--del" data-act="ch-del" data-id="' +
          W(t.id) +
          '">حذف</button></div></div>';
      }),
      (a +=
        '<div class="og-chrow og-chrow--new"><input class="og-input" id="ch_new" type="text" placeholder="اسم خدمة جديدة"><select class="og-select og-chpct" id="ch_new_kind"><option value="machine">ماكينة</option><option value="wallet">محفظة/شريحة</option></select><button type="button" class="og-mini-btn" data-act="ch-add">إضافة</button></div>'),
      (a +=
        '<div class="og-hint">نسبة العمولة (٪) بتتحسب لوحدها على عمليات فودافون كاش لهذه الخدمة. ٠ = مفيش عمولة.</div></div>'),
      (a +=
        '<div class="og-sec"><h2 class="og-h2">خدمات الكتالوج</h2><p class="og-small og-muted">غيّر اسم أي خدمة أو اخفيها من الكتالوج. الأسعار مش ثابتة في التطبيق، السعر بيتحدد وقت الطلب.</p>'),
      P.forEach(function (t) {
        var e = t.services.filter(function (t) {
          return !t.soon;
        });
        e.length &&
          ((a +=
            '<div class="og-catblock"><div class="og-catblock-t">' +
            W(t.title) +
            "</div>"),
          e.forEach(function (e) {
            var n = t.id + "|" + e.id,
              o = (fa()[n] && fa()[n].name) || e.name,
              i = ha().indexOf(n) >= 0;
            a +=
              '<div class="og-svcrow"><input class="og-input" id="svn_' +
              W(n.replace("|", "__")) +
              '" data-sv="' +
              W(n) +
              '" type="text" value="' +
              W(o) +
              '"><label class="og-check og-svchide"><input type="checkbox" data-svhide="' +
              W(n) +
              '"' +
              (i ? " checked" : "") +
              "> مخفي</label></div>";
          }),
          (a += "</div>"));
      }),
      (a += "</div>"),
      (a +=
        '<div class="og-field"><label>تشغيل القرآن مع فتح التطبيق</label><label class="og-check"><input type="checkbox" id="st_quran"' +
        (!1 !== yn().on ? " checked" : "") +
        '> شغّل التلاوة أول ما التطبيق يفتح</label><div class="og-hint">المتصفحات والأندرويد بتمنع الصوت من غير لمسة من المستخدم، فالتلاوة بتبدأ مع أول لمسة لو المتصفح رفض التشغيل التلقائي.</div></div>'),
      (a +=
        '<div class="og-field"><label for="st_ads">الإعلانات (سطر لكل إعلان: العنوان | الوصف | الرابط | a أو b)</label><textarea class="og-input" id="st_ads" rows="4" dir="rtl" placeholder="مثال: مذكرات الزمكان | مذكرات ومراجعات | https://thespacetime.basata.shop | a">' +
        W(
          "string" == typeof (t = u().ads)
            ? t
            : t && t.length
              ? t
                  .map(function (t) {
                    return "string" == typeof t
                      ? t
                      : [t.t || "", t.d || "", t.url || "", t.c || "a"].join(
                          " | ",
                        );
                  })
                  .join("\n")
              : "",
        ) +
        '</textarea><div class="og-hint">سيبها فاضية لاستخدام الإعلانات الافتراضية من ملف الإعداد. ممنوع أي أسعار في الإعلانات.</div></div>'),
      (a +=
        '<button class="og-btn og-btn--primary" type="submit">حفظ الإعدادات</button>'),
      (a +=
        '<a class="og-btn og-btn--ghost" href="#/manager">رجوع للوحة المدير</a>'),
      (a += "</form>"),
      (a += catAdminHtml()),
      (a += '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">تغيير باسورد المدير</h2><form class="og-form" id="mgr-pass-form" novalidate><div class="og-field"><label for="mp_old">الباسورد الحالي</label><input class="og-input" id="mp_old" type="password" autocomplete="current-password" dir="ltr"></div><div class="og-field"><label for="mp_1">الباسورد الجديد</label><input class="og-input" id="mp_1" type="password" autocomplete="new-password" dir="ltr"></div><div class="og-field"><label for="mp_2">اكتب الجديد تاني</label><input class="og-input" id="mp_2" type="password" autocomplete="new-password" dir="ltr"></div><div class="og-hint">٦ حروف أو أرقام على الأقل. الباسورد بيتخزن مشفّر، ومحدش يقدر يشوفه.</div><div class="og-err" id="err_mp" hidden></div><button class="og-btn og-btn--dark" type="submit">حفظ الباسورد الجديد</button></form></div>'),
      (a += "</div></main>")
    );
  }
  var ta = {
      handovers: "og_handovers_v1",
      machines: "og_machines_v1",
      mlog: "og_mlog_v1",
    },
    ea = [
      { id: "vf1", name: "فودافون كاش، شريحة ١", balance: 0 },
      { id: "vf2", name: "فودافون كاش، شريحة ٢", balance: 0 },
      { id: "saib", name: "سايب باي", balance: 0 },
      { id: "talqa", name: "طلقة", balance: 0 },
      { id: "fawry", name: "فوري", balance: 0 },
      { id: "basata", name: "بساطة", balance: 0 },
    ];
  function aa() {
    return s(ta.handovers, []) || [];
  }
  function na(t) {
    r(ta.handovers, t);
  }
  function oa() {
    var t = s(ta.machines, null);
    return (
      (t && t.length) ||
        ((t = ea.map(function (t) {
          return Object.assign({}, t, { updatedAt: "", updatedBy: "" });
        })),
        r(ta.machines, t)),
      t
    );
  }
  function ia() {
    return s(ta.mlog, []) || [];
  }
  function sa() {
    return "OG-" + (1001 + m().length);
  }
  function ra() {
    return m().filter(function (t) {
      return !1 === t.paid;
    });
  }
  function la() {
    return ra().filter(function (t) {
      return !t.settledAt;
    });
  }
  function da(t) {
    return (t.payments || []).reduce(function (t, e) {
      return t + Number(e.amount || 0);
    }, 0);
  }
  function ca(t) {
    return Math.round(100 * (Number(t.amount || 0) - da(t))) / 100;
  }
  var ua = "og_disputes_v1";
  function pa() {
    return s(ua, []) || [];
  }
  function ga(t) {
    r(ua, t);
  }
  function va(t) {
    for (var e = pa(), a = 0; a < e.length; a++)
      if (e[a].orderId === t) return e[a];
    return null;
  }
  function ma() {
    var t = X((h() || {}).phone || "");
    return t
      ? ra().filter(function (e) {
          return X((e.customer || {}).phone || "") === t;
        })
      : [];
  }
  function fa() {
    return u().svcEdits || {};
  }
  function ha() {
    return u().svcHidden || [];
  }
  function ba(t) {
    var e = [],
      a = fa(),
      n = ha();
    return (
      P.forEach(function (o) {
        o.services.forEach(function (i) {
          if (!i.soon) {
            var s = o.id + "|" + i.id;
            if (t || !(n.indexOf(s) >= 0)) {
              var r = (a[s] && a[s].name) || i.name;
              e.push({ cat: o, svc: i, key: s, label: o.title + "، " + r });
            }
          }
        });
      }),
      e
    );
  }
  function ya(t) {
    for (var e = ba(), a = 0; a < e.length; a++)
      if (e[a].key === t) return e[a];
    return null;
  }
  var wa = [
    { id: "drawer", name: "كاش الدرج", kind: "cash", pct: 0 },
    { id: "vf1", name: "فودافون كاش شريحة ١", kind: "wallet", pct: 0 },
    { id: "vf2", name: "فودافون كاش شريحة ٢", kind: "wallet", pct: 0 },
    { id: "ip1", name: "إنستاباي", kind: "wallet", pct: 0 },
    { id: "superpay", name: "سوبر باي", kind: "machine", pct: 0 },
    { id: "talqa", name: "طلقة", kind: "machine", pct: 0 },
    { id: "basata", name: "بساطة", kind: "machine", pct: 0 },
    { id: "fawry", name: "فوري", kind: "machine", pct: 0 },
  ];
  function _a() {
    var t = u().channels,
      e =
        t && t.length
          ? t.slice()
          : wa.map(function (t) {
              return Object.assign({}, t);
            });
    return (
      e.some(function (t) {
        return "ip1" === t.id;
      }) ||
        (e.push({ id: "ip1", name: "إنستاباي", kind: "wallet", pct: 0 }),
        p({ channels: e })),
      e
    );
  }
  function xa(t) {
    p({ channels: t });
  }
  function Ea(t) {
    for (var e = _a(), a = 0; a < e.length; a++) if (e[a].id === t) return e[a];
    return null;
  }
  function ka(t) {
    var e = Ea(t);
    return e ? e.name : "";
  }
  function Ia(t, e) {
    return _a()
      .filter(function (t) {
        return !e || t.kind === e;
      })
      .map(function (e) {
        return (
          '<option value="' +
          W(e.id) +
          '"' +
          (e.id === t ? " selected" : "") +
          ">" +
          W(e.name) +
          "</option>"
        );
      })
      .join("");
  }
  function Ba(t, e, a, n) {
    return (
      '<div class="og-field"><label>' +
      (e || "الخدمة / الماكينة") +
      ' <span style="color:#C0392B">*</span></label><select class="og-select" id="' +
      t +
      '">' +
      Ia(a, n) +
      "</select></div>"
    );
  }
  function Ca(t) {
    var e = t && t.bal ? Object.assign({}, t.bal) : {};
    return (
      t &&
        !t.bal &&
        (null != t.opening && (e.drawer = Number(t.opening) || 0),
        null != t.vf1 && (e.vf1 = Number(t.vf1) || 0),
        null != t.vf2 && (e.vf2 = Number(t.vf2) || 0)),
      e
    );
  }
  function Na(t, e) {
    var a = Number(t.amount || 0);
    return "drawer" === e
      ? null != t.cashDelta
        ? Number(t.cashDelta)
        : "drawer" === t.channel
          ? Number(t.channelDelta || 0)
          : "in" === t.dir
            ? a
            : "out" === t.dir
              ? -a
              : 0
      : t.channel === e
        ? Number(t.channelDelta || 0)
        : 0;
  }
  function Oa(t, e) {
    var a = e ? Ra()[Va(e)] || null : Ua(),
      n = Number(Ca(a)[t] || 0),
      o = 0;
    return (
      La(new Date())
        .filter(function (t) {
          return !e || t.employeeCode === e;
        })
        .forEach(function (e) {
          o += Na(e, t);
        }),
      { open: n, delta: o, now: Math.round(100 * (n + o)) / 100 }
    );
  }
  function Sa() {
    return Oa("drawer").now;
  }
  function Aa(t) {
    rt(t + " · كاش الدرج بقى " + et(Sa()));
  }
  var Ma = "og_ops_v1",
    ja = {
      credit: { label: "شحن آجل", dir: "none" },
      settle: { label: "تسجيل سداد", dir: "in" },
      service: { label: "خدمات عامة", dir: "in" },
      advance: { label: "تحصيل سلفة", dir: "in" },
      cashout: { label: "مصروفات يومية", dir: "out" },
      vf: { label: "فودافون كاش", dir: "in" },
      vfbuy: { label: "فودافون كاش (شراء)", dir: "out" },
      vfsell: { label: "فودافون كاش (بيع)", dir: "in" },
      ipbuy: { label: "إنستاباي (شراء)", dir: "out" },
      ipsell: { label: "إنستاباي (بيع)", dir: "in" },
    },
    qa = [
      "تحويل كاش لعميل (فودافون كاش/محفظة)",
      "مصروف محل",
      "رد مبلغ لعميل",
      "سلفة لموظف",
      "أخرى",
    ];
  function Da() {
    return s(Ma, []) || [];
  }
  function Ta(t) {
    r(Ma, t);
  }
  function Ga(t) {
    var e = h() || {},
      a = Object.assign(
        {
          id: "OP-" + Date.now(),
          ts: dt(),
          employee: e.name || "",
          employeeCode: e.code || "",
          dir: (ja[t.type] || {}).dir || "in",
        },
        t,
      );
    null == a.channel && "credit" !== a.type && (a.channel = "drawer");
    var n = Number(a.amount || 0),
      o = Ea(a.channel),
      i = !o || "cash" === o.kind;
    (null == a.cashDelta &&
      (a.cashDelta = i ? ("out" === a.dir ? -n : "in" === a.dir ? n : 0) : 0),
      null == a.channelDelta &&
        (a.channelDelta = i
          ? 0
          : "out" === a.dir
            ? -n
            : "in" === a.dir
              ? n
              : 0));
    var s = Da();
    (s.unshift(a), Ta(s));
    try {
      if (window.OG_SHEET) {
        var r = 0;
        ("credit" === a.type ? (r = n) : "settle" === a.type && (r = -n),
          window.OG_SHEET.op({
            id: a.id,
            ts: a.ts,
            opType: a.type,
            customerName: a.customer || "",
            customerPhone: J(a.phone),
            payNumber: J(a.payNumber || ""),
            amount: n,
            fee: Number(a.commission || 0),
            drawerDelta: Number(a.cashDelta || 0),
            walletDelta: Number(a.channelDelta || 0),
            deferredDelta: r,
            staffName: a.employee || "",
            note: a.note || "",
          }),
          window.OG_SHEET.balance({
            drawer: Oa("drawer").now,
            wallet: _a()
              .filter(function (t) {
                return "cash" !== t.kind;
              })
              .reduce(function (t, e) {
                return t + Oa(e.id).now;
              }, 0),
            deferred: m().reduce(function (t, e) {
              return t + (!1 === e.paid ? ca(e) : 0);
            }, 0),
          }));
      }
    } catch (t) {}
    return a;
  }
  function La(t) {
    return Da().filter(function (e) {
      return (
        (a = e.ts),
        (n = t),
        (o = new Date(a)),
        (i = n || new Date()),
        o.getFullYear() === i.getFullYear() &&
          o.getMonth() === i.getMonth() &&
          o.getDate() === i.getDate()
      );
      var a, n, o, i;
    });
  }
  function Ha(t) {
    var e = { in: 0, out: 0, credit: 0, commission: 0 };
    return (
      t.forEach(function (t) {
        var a = Number(t.amount || 0);
        (("vf" !== t.type &&
          "vfbuy" !== t.type &&
          "vfsell" !== t.type &&
          "ipbuy" !== t.type &&
          "ipsell" !== t.type) ||
          (e.commission += Number(t.commission || 0)),
          "none" !== t.dir
            ? "out" === t.dir
              ? (e.out += a)
              : (e.in += a)
            : (e.credit += a));
      }),
      (e.net = e.in - e.out),
      e
    );
  }
  function za(t) {
    return (ja[t] || {}).label || t;
  }
  function Fa(t) {
    var e = new Date(t);
    if (!t || isNaN(e.getTime())) return "—";
    var a = ot(e),
      n = a.h < 12 ? "ص" : "م",
      o = a.h % 12;
    return (
      0 === o && (o = 12),
      K(o + ":" + (a.mi < 10 ? "0" + a.mi : a.mi)) + " " + n
    );
  }
  var Pa = "og_shifts_v1";
  function Ra() {
    return s(Pa, {}) || {};
  }
  function Va(t) {
    var e = new Date(),
      a = e.getFullYear() + "-" + (e.getMonth() + 1) + "-" + e.getDate();
    return (t || (h() || {}).code || "x") + "|" + a;
  }
  function Ua() {
    return Ra()[Va()] || null;
  }
  function Ya(t) {
    var e = Ra();
    return ((e[Va()] = t), r(Pa, e), t);
  }
  function $a(t) {
    return La(new Date()).filter(function (e) {
      return !t || e.employeeCode === t;
    });
  }
  function Wa(t) {
    var e = t ? Ra()[Va(t)] || null : Ua(),
      a = Ha($a(t)),
      n = e ? Number(e.opening || 0) : 0;
    return {
      shift: e,
      totals: a,
      opening: n,
      expected: Math.round(100 * (n + a.in - a.out)) / 100,
      counted: e && null != e.counted ? Number(e.counted) : null,
      diff:
        e && null != e.counted
          ? Math.round(100 * (Number(e.counted) - (n + a.in - a.out))) / 100
          : null,
    };
  }
  var Ja = "og_audit_v1",
    Xa = "og_corr_v1";
  function Za() {
    return s(Ja, []) || [];
  }
  function Ka(t) {
    var e = Za();
    (e.unshift(Object.assign({ ts: dt(), by: (h() || {}).name || "" }, t)),
      (function (t) {
        r(Ja, t);
      })(e.slice(0, 300)));
  }
  function Qa() {
    return s(Xa, []) || [];
  }
  function tn(t) {
    r(Xa, t);
  }
  function en(t) {
    for (var e = Da(), a = 0; a < e.length; a++) if (e[a].id === t) return e[a];
    return null;
  }
  function an() {
    return "manager" === (h() || {}).role;
  }
  function nn(t) {
    return [za(t.type), t.customer || "", et(t.amount)]
      .filter(function (t) {
        return t;
      })
      .join(" · ");
  }
  function on(t) {
    var e = "manager" === t,
      a = La(new Date());
    e && (a = Da());
    var n = La(new Date()),
      o = Ha(n),
      i = mt({
        right:
          '<a class="og-iconbtn" href="' +
          (e ? "#/manager" : "#/staff") +
          '" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    ((i += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (i +=
        '<h1 class="og-h1">عمليات الكاش</h1><p class="og-sub">' +
        (e ? "كل الموظفين" : "حركتك النهاردة") +
        " · " +
        it(dt()) +
        "</p>"),
      e ||
        (i +=
          '<a class="og-btn og-btn--primary" href="#/staff/op-new" style="margin-bottom:14px">عملية جديدة</a><a class="og-btn og-btn--ghost" href="#/money" style="margin-bottom:14px;margin-inline-start:8px">المديونيات والسلف</a><a class="og-btn og-btn--ghost" href="#/amana" style="margin-bottom:14px;margin-inline-start:8px">أمانات العملاء</a>'),
      (i +=
        '<div class="og-cash"><div class="og-cash-cell"><span>داخل</span><b>' +
        et(o.in) +
        '</b></div><div class="og-cash-cell"><span>خارج</span><b>' +
        et(o.out) +
        '</b></div><div class="og-cash-cell og-cash-cell--net"><span>صافي الحركة</span><b>' +
        et(o.net) +
        '</b></div></div><div class="og-cash-credit">شحن آجل النهاردة: <b>' +
        et(o.credit) +
        '</b> <span>(دين على العملاء، مش حركة كاش ومش داخل في الصافي)</span></div><div class="og-cash-credit">عمولات فودافون كاش النهاردة: <b>' +
        et(o.commission) +
        "</b> <span>(ربح، مش حركة درج)</span></div>"));
    var s = (function (t) {
        var e = {};
        return (
          _a().forEach(function (a) {
            var n = 0;
            (t.forEach(function (t) {
              n += Na(t, a.id);
            }),
              n && (e[a.id] = Math.round(100 * n) / 100));
          }),
          e
        );
      })(n),
      r = _a()
        .filter(function (t) {
          return s[t.id];
        })
        .map(function (t) {
          return (
            '<div class="og-cash-credit">حركة ' +
            W(t.name) +
            ": <b>" +
            et(s[t.id]) +
            "</b></div>"
          );
        })
        .join("");
    r && (i += r);
    var l = Wa();
    if (
      ((i +=
        '<div class="og-expect"><div class="og-expect-line"><span>الافتتاحي</span><b>' +
        et(l.opening) +
        '</b></div><div class="og-expect-line"><span>المتوقع في الدرج</span><b>' +
        et(l.expected) +
        '</b></div><div class="og-expect-hint">الافتتاحي + داخل − خارج</div>'),
      e ||
        (i +=
          '<form class="og-expect-form" id="count-form"><div class="og-field"><label>عدّ الدرج آخر اليوم</label><input class="og-input" id="ct_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ اللي عدّيته" value="' +
          (null != l.counted ? K(l.counted) : "") +
          '"></div><button class="og-btn og-btn--ghost og-btn--sm" type="submit">حساب الفرق</button></form>'),
      null != l.counted)
    ) {
      var d = 0 === l.diff ? "ok" : l.diff > 0 ? "plus" : "minus";
      i +=
        '<div class="og-diff og-diff--' +
        d +
        '"><span>' +
        (0 === l.diff ? "مطابق" : l.diff > 0 ? "زيادة" : "عجز") +
        "</span><b>" +
        et(Math.abs(l.diff)) +
        "</b></div>";
    }
    if (
      ((i += "</div>"),
      e ||
        (i +=
          '<div class="og-ops-actions"><a class="og-op-btn" href="#/staff/service"><b>خدمات عامة</b><span>فاتورة كهربا/مياه/غاز أو خدمة حكومية</span></a><a class="og-op-btn" href="#/staff/advance"><b>تحصيل سلفة</b><span>فلوس رجعت من سلفة</span></a><a class="og-op-btn" href="#/staff/cashout"><b>الخارج</b><span>كاش خرج من الدرج بسبب</span></a><a class="og-op-btn" href="#/staff/credit"><b>شحن آجل</b><span>بضاعة بفلوس لسه</span></a><a class="og-op-btn" href="#/staff/settle"><b>تسجيل سداد</b><span>عميل بيدفع اللي عليه</span></a></div>'),
      a.length)
    ) {
      if (e) {
        var c = {};
        (n.forEach(function (t) {
          var e = t.employee || "غير معروف";
          (c[e] || (c[e] = { in: 0, out: 0, n: 0, code: t.employeeCode || "" }),
            "out" === t.dir
              ? (c[e].out += Number(t.amount || 0))
              : "in" === t.dir && (c[e].in += Number(t.amount || 0)),
            c[e].n++);
        }),
          (i +=
            '<div class="og-section-title"><h2>كل الموظفين النهاردة</h2></div>'),
          Object.keys(c).forEach(function (t) {
            var e = c[t],
              a = Wa(e.code),
              n = Math.round(100 * (a.opening + e.in - e.out)) / 100;
            i +=
              '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' +
              W(t) +
              '</b><span class="og-pill og-pill--done">' +
              e.n +
              ' عملية</span></div><div class="og-mini"><span>افتتاحي<b>' +
              et(a.opening) +
              "</b></span><span>داخل<b>" +
              et(e.in) +
              "</b></span><span>خارج<b>" +
              et(e.out) +
              '</b></span></div><div class="og-mini"><span>المتوقع<b>' +
              et(n) +
              "</b></span><span>الفرق<b>" +
              (null != a.counted
                ? et(Math.round(100 * (a.counted - n)) / 100)
                : "—") +
              "</b></span></div></div>";
          }),
          (i += '<div class="og-section-title"><h2>آخر العمليات</h2></div>'));
      }
      i += a
        .slice(0, 60)
        .map(function (t) {
          return (
            '<div class="og-op-row"><span class="og-op-badge og-op-badge--' +
            ("out" === t.dir ? "out" : "in") +
            '">' +
            W(za(t.type)) +
            '</span><span class="og-op-main"><b>' +
            W(t.customer || "") +
            '</b><span class="og-small og-muted">' +
            W(t.service || "") +
            (e && t.employee ? " · " + W(t.employee) : "") +
            '</span></span><span class="og-op-amt ' +
            ("out" === t.dir
              ? "is-out"
              : "none" === t.dir
                ? "is-credit"
                : "is-in") +
            '">' +
            ("out" === t.dir ? "-" : "none" === t.dir ? "" : "+") +
            et(t.amount) +
            "</span>" +
            (t.channel
              ? '<span class="og-op-ch">' + W(ka(t.channel)) + "</span>"
              : "") +
            '<span class="og-op-time">' +
            Fa(t.ts) +
            "</span></div>" +
            (e
              ? '<div class="og-op-tools"><button class="og-mini-btn" data-act="op-edit" data-id="' +
                W(t.id) +
                '">تعديل</button><button class="og-mini-btn og-mini-btn--del" data-act="op-del" data-id="' +
                W(t.id) +
                '">حذف</button></div>'
              : '<div class="og-op-tools"><button class="og-mini-btn" data-act="op-fix" data-id="' +
                W(t.id) +
                '">طلب تصحيح</button></div>')
          );
        })
        .join("");
    } else
      i += '<div class="og-empty">' + z("receipt") + "مفيش عمليات لسه.</div>";
    return (i += "</div></main>");
  }
  function sn() {
    return _a().filter(function (t) {
      return "cash" === t.kind || "wallet" === t.kind;
    });
  }
  function rn(t) {
    return Math.round(100 * t) / 100;
  }
  function ln(t) {
    var e = Ca(t || Ua()),
      a = sn(),
      n = 0,
      o = 0,
      i = 0;
    a.forEach(function (t) {
      n += Number(e[t.id] || 0);
    });
    var s = $a();
    return (
      a.forEach(function (t) {
        s.forEach(function (e) {
          var a = Na(e, t.id);
          a > 0 ? (o += a) : a < 0 && (i -= a);
        });
      }),
      { open: rn(n), in: rn(o), out: rn(i), now: rn(n + o - i) }
    );
  }
  function dn() {
    var t = Ua(),
      e = Ca(t),
      a = ln(t),
      n = sn(),
      o = mt({
        right:
          '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    ((o += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (o +=
        '<h1 class="og-h1">بداية الوردية</h1><p class="og-sub">اكتب اللي بتستلمه النهاردة في كل مصدر، والإجمالي بيتجمع ويحدّث لوحده.</p>'),
      (o += '<form id="shift-form">'),
      (o += '<div class="og-drawer-grid">'),
      (o +=
        '<section class="og-dcard og-src-card"><div class="og-dcard-h"><b>كاش الدرج</b><span>مقسوم على المصادر</span></div>'),
      n.forEach(function (t) {
        var a = e[t.id];
        o +=
          '<label class="og-src-row"><span class="og-src-n">' +
          W(t.name) +
          '</span><input class="og-input og-src-in" id="shb_' +
          W(t.id) +
          '" data-ch="' +
          W(t.id) +
          '" type="text" inputmode="decimal" placeholder="0" value="' +
          (null != a ? W(K(a)) : "") +
          '"><span class="og-src-u">ج.م</span></label>';
      }));
    var i = (t && t.sims && t.sims[0]) || "",
      s = (t && t.sims && t.sims[1]) || "";
    if (
      ((o +=
        '<div class="og-src-sims"><label><span>شريحة ١</span><input class="og-input" id="sh_sim1" dir="ltr" inputmode="numeric" placeholder="رقم الشريحة" value="' +
        W(i) +
        '"></label><label><span>شريحة ٢</span><input class="og-input" id="sh_sim2" dir="ltr" inputmode="numeric" placeholder="رقم الشريحة" value="' +
        W(s) +
        '"></label></div>'),
      (o += "</section>"),
      (o +=
        '<section class="og-dcard og-tot-card"><span class="og-tot-lbl">إجمالي الفلوس في الدرج</span><b class="og-tot-num" id="sh_total_now">' +
        et(t ? a.now : 0) +
        '</b><div class="og-tot-rows"><div><span>' +
        (t ? "الافتتاحي" : "المسجّل") +
        "</span><b>" +
        et(a.open) +
        '</b></div><div><span>الداخل</span><b class="og-in">' +
        et(a.in) +
        '</b></div><div><span>الخارج</span><b class="og-out">' +
        et(a.out) +
        '</b></div></div><span class="og-tot-note">' +
        (t
          ? "بيتحسب من مجموع المصادر، وبيتحدّث مع كل تحصيل أو مصروف أو تحويل."
          : "الرقم الكبير مجموع اللي كتبته دلوقتي — بيتسجل كافتتاحي لما تدوس تسجيل.") +
        "</span></section>"),
      (o += "</div>"),
      (o += '<div class="og-err" id="sh_err" hidden></div>'),
      (o +=
        '<button class="og-btn og-btn--primary" type="submit">' +
        (t ? "تحديث الافتتاحي" : "تسجيل وبدء الوردية") +
        "</button>"),
      (o += '<a class="og-btn og-btn--ghost" href="#/staff">رجوع</a></form>'),
      t)
    ) {
      var r = t && t.startedAt ? new Date(t.startedAt) : null;
      r &&
        !isNaN(r.getTime()) &&
        (o +=
          '<div class="og-note">' +
          z("info") +
          "<span>الوردية بدأت " +
          W(
            (function (t) {
              var e = new Date(t);
              if (isNaN(e.getTime())) return "";
              var a = ot(e);
              return K(nt(a.d) + "/" + nt(a.m) + "/" + a.y);
            })(t.startedAt),
          ) +
          " على " +
          W(Fa(t.startedAt)) +
          ".</span></div>");
    }
    return (o += "</div></main>");
  }
  var cn = "settle",
    un = [
      { id: "settle", label: "تسجيل سداد" },
      { id: "service", label: "خدمات عامة" },
      { id: "credit", label: "شحن آجل" },
      { id: "advance", label: "تحصيل سلفة" },
      { id: "cashout", label: "مصروفات يومية" },
    ];
  function pn() {
    var t = an(),
      e = mt({
        right:
          '<a class="og-iconbtn" href="' +
          (t ? "#/manager" : "#/staff") +
          '" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    return (
      (e += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (e +=
        '<h1 class="og-h1">أرصدة الخدمات</h1><p class="og-sub">الرصيد الحالي لكل خدمة بعد حركة النهاردة.</p>'),
      _a().forEach(function (a) {
        var n = Oa(a.id, t ? null : (h() || {}).code);
        e +=
          '<div class="og-balrow"><div class="og-balrow-t"><b>' +
          W(a.name) +
          '</b><span class="og-small og-muted">افتتاحي ' +
          et(n.open) +
          " · حركة " +
          et(n.delta) +
          '</span></div><div class="og-balrow-v">' +
          et(n.now) +
          "</div></div>";
      }),
      (e +=
        '<a class="og-btn og-btn--ghost" href="' +
        (t ? "#/manager" : "#/staff") +
        '">رجوع</a>'),
      (e += "</div></main>")
    );
  }
  var gn = { method: "vfcash", dir: "buy" };
  function vn() {
    var t,
      e = gn.method,
      a = "buy" === gn.dir,
      n =
        ((t = e),
        _a().filter(function (e) {
          return (
            "wallet" === e.kind &&
            ("instapay" === t ? "ip1" === e.id : "ip1" !== e.id)
          );
        })),
      o = mt({
        right:
          '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    return (
      (o += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
      (o +=
        '<h1 class="og-h1">فودافون كاش وإنستاباي</h1><p class="og-sub">شراء وبيع. المحفظة بتتحرك على خانتها، والكاش اللي بيتحرك بيتسجل على الدرج في نفس العملية.</p>'),
      (o +=
        '<div class="og-sim-bal">' +
        n
          .map(function (t) {
            return (
              "<span>" + W(t.name) + "<b>" + et(Oa(t.id).now) + "</b></span>"
            );
          })
          .join("") +
        "</div>"),
      (o +=
        '<div class="og-field"><label>المحفظة <span style="color:#C0392B">*</span></label><div class="og-typechips"><button type="button" class="og-typechip' +
        ("vfcash" === e ? " is-on" : "") +
        '" data-act="vf-method" data-m="vfcash">فودافون كاش</button><button type="button" class="og-typechip' +
        ("instapay" === e ? " is-on" : "") +
        '" data-act="vf-method" data-m="instapay">إنستاباي</button></div></div>'),
      (o +=
        '<div class="og-field"><label>نوع العملية <span style="color:#C0392B">*</span></label><div class="og-typechips"><button type="button" class="og-typechip' +
        (a ? " is-on" : "") +
        '" data-act="vf-dir" data-d="buy">شراء</button><button type="button" class="og-typechip' +
        (a ? "" : " is-on") +
        '" data-act="vf-dir" data-d="sell">بيع</button></div><div class="og-hint">' +
        (a
          ? "شراء: العميل يحوّل لنا الرصيد، وإحنا بنديله كاش. المحفظة تزيد، والدرج ينقص بالمبلغ ناقص العمولة."
          : "بيع: العميل يدينا كاش، وإحنا بنحوّل له رصيد. المحفظة تنقص، والدرج يزيد بالمبلغ زائد العمولة.") +
        "</div></div>"),
      (o +=
        '<form class="og-settings" id="vf-form" data-m="' +
        e +
        '" data-d="' +
        gn.dir +
        '">'),
      n.length > 1
        ? (o +=
            '<div class="og-field"><label>الشريحة <span style="color:#C0392B">*</span></label><select class="og-select" id="vf_sim">' +
            n
              .map(function (t) {
                return (
                  '<option value="' + W(t.id) + '">' + W(t.name) + "</option>"
                );
              })
              .join("") +
            "</select></div>")
        : (o +=
            '<input type="hidden" id="vf_sim" value="' +
            W(n[0] ? n[0].id : "ip1") +
            '">'),
      (o +=
        '<div class="og-field"><label>اسم العميل</label><input class="og-input" id="vf_who" type="text" placeholder="اسم العميل"></div>'),
      (o +=
        '<div class="og-field"><label>مبلغ التحويل <span style="color:#C0392B">*</span></label><input class="og-input" id="vf_amount" type="text" inputmode="decimal" placeholder="مثال: ١٠٠٠"></div>'),
      (o +=
        '<div class="og-field"><label>العمولة</label><input class="og-input" id="vf_fee" type="text" inputmode="decimal" placeholder="مثال: ١٠"></div>'),
      (o += '<div class="og-calc" id="vf_calc">المحفظة: — · الدرج: —</div>'),
      (o += '<div class="og-err" id="vf_err" hidden></div>'),
      (o +=
        '<button class="og-btn og-btn--primary" type="submit">تسجيل التحويل</button>'),
      (o +=
        '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>')
    );
  }
  function mn() {
    function t(t) {
      var e = document.getElementById(t);
      return e ? Number(e.value || 0) : 0;
    }
    var e =
        200 * t("hv_n200") +
        100 * t("hv_n100") +
        50 * t("hv_n50") +
        20 * t("hv_n20") +
        10 * t("hv_n10") +
        5 * t("hv_n5"),
      a = t("hv_coins");
    return {
      notes: e,
      coins: a,
      sum: Math.round(100 * (e + a)) / 100,
      total: t("hv_total"),
    };
  }
  function fn() {
    var t = m(),
      e = {};
    t.forEach(function (t) {
      if ("cancel" !== t.status) {
        var a,
          n =
            ((a = t.catTitle || "أخرى"),
            e[a] ||
              (e[a] = { name: a, cash: 0, credit: 0, settled: 0, open: 0 }),
            e[a]);
        if (!1 === t.paid) {
          n.credit += Number(t.amount || 0);
          var o = da(t);
          ((n.settled += o), (n.open += ca(t)), (n.cash += o));
        } else n.cash += Number(null != t.total ? t.total : t.amount || 0);
      }
    });
    var a = Object.keys(e).map(function (t) {
        return e[t];
      }),
      n = a.reduce(function (t, e) {
        return t + e.cash;
      }, 0),
      o = a.reduce(function (t, e) {
        return t + e.open;
      }, 0),
      i = a.reduce(function (t, e) {
        return t + e.credit;
      }, 0),
      s = mt({
        right:
          '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
          z("back") +
          "</a>",
      });
    return (
      (s += '<main class="og-main"><div class="og-wrap">'),
      (s +=
        '<h1 class="og-h1">الحسابات</h1><p class="og-sub">كل مبلغ داخل متصنّف ببنده، كاش، آجل، والمتبقي على العملاء.</p>'),
      (s +=
        '<div class="og-stats"><div class="og-stat"><span>كاش داخل</span><b style="font-size:17px">' +
        et(n) +
        '</b></div><div class="og-stat"><span>آجل اتسجل</span><b style="font-size:17px">' +
        et(i) +
        '</b></div><div class="og-stat"><span>آجل مفتوح</span><b style="font-size:17px">' +
        et(o) +
        '</b></div><div class="og-stat"><span>عدد الطلبات</span><b>' +
        t.filter(function (t) {
          return "cancel" !== t.status;
        }).length +
        "</b></div></div>"),
      a.length
        ? (s +=
            '<div class="og-card og-pad" style="overflow-x:auto"><table class="og-table"><thead><tr><th>البند</th><th>كاش</th><th>آجل</th><th>متبقي على العميل</th></tr></thead><tbody>' +
            a
              .map(function (t) {
                return (
                  "<tr><td>" +
                  W(t.name) +
                  "</td><td>" +
                  et(t.cash) +
                  "</td><td>" +
                  et(t.credit) +
                  "</td><td>" +
                  et(t.open) +
                  "</td></tr>"
                );
              })
              .join("") +
            "</tbody><tfoot><tr><td><b>الإجمالي</b></td><td><b>" +
            et(n) +
            "</b></td><td><b>" +
            et(i) +
            "</b></td><td><b>" +
            et(o) +
            "</b></td></tr></tfoot></table></div>")
        : (s +=
            '<div class="og-empty">' + z("orders") + "مفيش حركة لسه.</div>"),
      (s +=
        '<div class="og-note">' +
        z("info") +
        "<span>العمولة مش محسوبة هنا، دي هامش المحل. الأرقام دي للمبالغ اللي دخلت أو اتسجلت آجل.</span></div>"),
      (s += "</div></main>")
    );
  }
  var hn = "og_quran_v1",
    bn = {
      audio: null,
      pre: null,
      playing: !1,
      blocked: !1,
      err: !1,
      alt: !1,
      armed: !1,
      buffering: !1,
      autoResumes: 0,
    };
  function yn() {
    return s(hn, null) || { surah: 1, on: !0 };
  }
  function wn(t) {
    r(hn, Object.assign(yn(), t));
  }
  function _n() {
    return window.OG_SURAHS || [];
  }
  function xn(t) {
    for (var e = _n(), a = 0; a < e.length; a++)
      if (e[a].n === Number(t)) return e[a].name;
    return "";
  }
  function En(t) {
    return (
      Number(
        (function (t) {
          for (var e = _n(), a = 0; a < e.length; a++)
            if (Number(e[a].n) === Number(t)) return e[a];
          return e[0] || { n: 1, name: "الفاتحة", ayat: 7 };
        })(t).ayat,
      ) || 7
    );
  }
  function kn(t, e, a) {
    return a
      ? "https://everyayah.com/data/Alafasy_128kbps/" +
          ("00" + Number(t)).slice(-3) +
          ("00" + Number(e)).slice(-3) +
          ".mp3"
      : "https://cdn.islamic.network/quran/audio/128/ar.alafasy/" +
          (function (t, e) {
            for (
              var a = _n(), n = 0, o = 0;
              o < a.length && Number(a[o].n) !== Number(t);
              o++
            )
              n += Number(a[o].ayat || 0);
            return n + Number(e);
          })(t, e) +
          ".mp3";
  }
  function In(t, e) {
    return (
      (t = Number(t) || 1),
      (e = Number(e) + 1) > En(t) && ((t += 1), (e = 1)),
      t > 114 && ((t = 1), (e = 1)),
      { s: t, a: e }
    );
  }
  function Bn(t) {
    var e = document.createElement("audio");
    return (
      (e.id = t),
      (e.preload = "auto"),
      e.setAttribute("playsinline", ""),
      e.addEventListener("ended", function () {
        var t, a;
        e === bn.audio &&
          ((t = yn()),
          On((a = In(Number(t.surah) || 1, Number(t.ayah) || 1)).s, a.a, !0));
      }),
      e.addEventListener("play", function () {
        e === bn.audio &&
          ((bn.playing = !0),
          (bn.blocked = !1),
          (bn.err = !1),
          (bn.buffering = !1),
          jn());
      }),
      e.addEventListener("playing", function () {
        e === bn.audio && ((bn.buffering = !1), jn());
      }),
      e.addEventListener("waiting", function () {
        e === bn.audio && ((bn.buffering = !0), jn());
      }),
      e.addEventListener("stalled", function () {
        e === bn.audio && ((bn.buffering = !0), jn());
      }),
      e.addEventListener("pause", function () {
        if (e === bn.audio) {
          bn.playing = !1;
          var t = Date.now() - (bn.userToggleAt || 0);
          (!e.ended &&
            e.currentTime > 0.3 &&
            t > 1500 &&
            (bn.autoResumes || 0) < 2 &&
            ((bn.autoResumes = (bn.autoResumes || 0) + 1),
            setTimeout(function () {
              if (e.paused && !e.ended && e === bn.audio) {
                var t = e.play();
                t && t.catch && t.catch(function () {});
              }
            }, 250)),
            jn());
        }
      }),
      e.addEventListener("timeupdate", function () {
        e === bn.audio &&
          (function () {
            var t = document.getElementById("og-quran-bar");
            if (!t) return;
            var e = bn.audio;
            if (!e) return;
            var a = e.currentTime || 0,
              n = e.duration || 0,
              o = t.querySelector(".og-qbar-prog i");
            o && n && (o.style.width = Math.min(100, (a / n) * 100) + "%");
            var i = t.querySelector(".og-qbar-s");
            i && n && (i.textContent = Bt(a) + " / " + Bt(n));
          })();
      }),
      e.addEventListener("error", function () {
        e === bn.audio &&
          (function () {
            var t = yn(),
              e = Number(t.surah) || 1,
              a = Number(t.ayah) || 1;
            if (bn.alt)
              ((bn.err = !0), (bn.playing = !1), (bn.buffering = !1), jn());
            else {
              bn.alt = !0;
              var n = bn.audio.currentTime || 0;
              bn.audio.src = kn(e, a, !0);
              try {
                n > 0.3 && (bn.audio.currentTime = n);
              } catch (t) {}
              var o = bn.audio.play();
              (o &&
                o.catch &&
                o.catch(function () {
                  bn.blocked = !0;
                }),
                jn());
            }
          })();
      }),
      document.body.appendChild(e),
      e
    );
  }
  function Cn() {
    return (
      bn.audio || (bn.audio = Bn("og-quran-audio")),
      bn.pre || ((bn.pre = Bn("og-quran-pre")), (bn.pre.volume = 0)),
      bn.audio
    );
  }
  function Nn(t, e) {
    if (bn.pre) {
      var a = In(t, e);
      bn.pre.src = kn(a.s, a.a, !1);
      try {
        bn.pre.load();
      } catch (t) {}
    }
  }
  function On(t, e, a) {
    (Cn(),
      (t = Number(t) || 1),
      (e = Number(e) || 1) > En(t) && ((t += 1), (e = 1)),
      t > 114 && ((t = 1), (e = 1)),
      (bn.alt = !1),
      (bn.err = !1),
      (bn.buffering = !1),
      (bn.audio.src = kn(t, e, !1)),
      wn({ surah: t, ayah: e }),
      Nn(t, e),
      a && Sn(),
      jn());
  }
  function Sn() {
    Cn();
    var t = yn(),
      e = Number(t.surah) || 1,
      a = Number(t.ayah) || 1,
      n = kn(e, a, !1);
    (bn.audio.getAttribute("src") !== n && (bn.audio.src = n),
      (bn.startedAt = Date.now()));
    var o = bn.audio.play();
    (o &&
      o.catch &&
      o.catch(function () {
        ((bn.blocked = !0), jn());
      }),
      Nn(e, a));
  }
  function An() {
    ((bn.userToggleAt = Date.now()), (bn.autoResumes = 0));
    var t = bn.audio,
      e = bn.startedAt && Date.now() - bn.startedAt < 900,
      a = t && !t.paused && !t.ended;
    a || e
      ? a && (bn.audio && bn.audio.pause(), bn.pre && bn.pre.pause())
      : Sn();
  }
  function Mn() {
    if (document.getElementById("og-quran-bar")) jn();
    else {
      var t = document.createElement("span");
      ((t.id = "og-quran-bar"),
        (t.className = "og-qbar"),
        document.body.appendChild(t),
        jn());
    }
  }
  function jn() {
    var t = document.getElementById("og-quran-bar");
    if (t) {
      var e,
        a = yn(),
        n = Number(a.surah) || 1,
        o = Number(a.ayah) || 1;
      e = bn.err
        ? "تعذّر التشغيل"
        : bn.blocked
          ? "تشغيل التلاوة"
          : bn.buffering
            ? "بيحمّل… " + xn(n)
            : "القرآن · " + xn(n) + " · آية " + K(o);
      var i = bn.audio,
        s = (i && i.currentTime) || 0,
        r = (i && i.duration) || 0,
        l = r ? Math.min(100, Math.round((s / r) * 100)) : 0,
        d = bn.playing || s > 0 ? Bt(s) + " / " + Bt(r) : "";
      t.innerHTML =
        '<button class="og-qbar-btn' +
        (bn.playing ? " is-on" : "") +
        '" data-act="q-toggle" aria-label="تشغيل/إيقاف">' +
        (bn.playing ? z("pause") : z("play")) +
        '</button><a class="og-qbar-mid" href="#/quran"><span class="og-qbar-t">' +
        W(e) +
        '</span><span class="og-qbar-s">' +
        (d || "القرآن") +
        '</span><span class="og-qbar-prog"><i style="width:' +
        l +
        '%"></i></span></a>';
    }
  }
  var qn = document.getElementById("app"),
    Dn = "";
  function Tn() {
    return (location.hash || "")
      .replace(/^#\/?/, "")
      .split("/")
      .filter(Boolean);
  }
  function Gn() {
    var e,
      a = Tn(),
      n = a[0] || "home",
      o = h(),
      r = o ? o.role || "customer" : null;
    if ("setup" === n) e = renderSetup();
    else if ("reports" === n)
      e =
        "manager" === r || "staff" === r || "supervisor" === r
          ? renderReports(a[1] || todayKey())
          : (function () {
              location.hash = "#/";
              return "";
            })();
    else if ("reset" === n)
      e =
        "manager" === r
          ? (function () {
              h();
              var t = Yn(),
                e = mt({ back: !0 });
              ((e +=
                '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                (e += '<h1 class="og-h1">إعادة تهيئة</h1>'),
                (e +=
                  '<p class="og-sub">بترجّع كل حسابات التطبيق لأصفار نضيفة قبل بداية الشغل.</p>'),
                1 === Pn
                  ? ((e +=
                      '<div class="og-note og-resetwarn"><b>تحذير قبل ما تكمّل</b>العملية دي بتصفّر كل حاجة جوه التطبيق: قايمة العمليات، دفتر الآجل، رصيد الدرج، أرصدة المحافظ والخدمات، والطلبات المعلقة. مفيش رجوع بعد التأكيد، والصفوف القديمة بتفضل محفوظة في الشيت. ملاحظة: الطلبات المحفوظة في السحابة بتفضل موجودة للرجوع ليها في «طلبات العملاء».</div>'),
                    (e +=
                      '<div class="og-stats"><div class="og-stat"><span>عمليات</span><b>' +
                      K(t.ops) +
                      '</b></div><div class="og-stat"><span>طلبات</span><b>' +
                      K(t.orders) +
                      '</b></div><div class="og-stat"><span>درج</span><b style="font-size:16px">' +
                      et(t.drawer) +
                      '</b></div><div class="og-stat"><span>محافظ</span><b style="font-size:16px">' +
                      et(t.wallets) +
                      "</b></div></div>"),
                    (e +=
                      '<button class="og-btn og-btn--primary" data-act="reset-step2" type="button" style="margin-top:14px">فاهم، كمّل</button>'))
                  : ((e +=
                      '<div class="og-note og-resetwarn">الخطوة الأخيرة: اكتب كلمة <b>تصفير</b> في الخانة اللي تحت، وبعدها اضغط الزرار الأحمر.</div>'),
                    (e +=
                      '<div class="og-field"><label>كلمة التأكيد</label><input class="og-input" id="rst_word" autocomplete="off" placeholder="تصفير"><div class="og-err" id="err_rst" hidden></div></div>'),
                    (e +=
                      '<button class="og-btn og-btn--primary" data-act="reset-do" type="button" style="background:linear-gradient(140deg,#C42439,#9E1B2E)!important;border-color:transparent">إعادة تهيئة نهائية</button>'),
                    (e +=
                      '<button class="og-btn og-btn--ghost" data-act="reset-cancel" type="button" style="margin-top:8px">إلغاء</button>')));
              return ((e += "</div></main>"), e);
            })()
          : (function () {
              location.hash = "#/staff";
              return "";
            })();
    else if ("amana" === n)
      e = "manager" === r || "staff" === r || "supervisor" === r
        ? renderAmana()
        : (function () { location.hash = "#/"; return ""; })();
    else if ("money" === n)
      e = "manager" === r || "staff" === r || "supervisor" === r
        ? renderMoney()
        : (function () { location.hash = "#/"; return ""; })();
    else if ("quran" === n)
      e = (function () {
        var t = Number(yn().surah) || 1,
          e = _n(),
          a = mt({
            right:
              '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' +
              z("back") +
              "</a>",
          });
        return (
          (a += '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
          (a +=
            '<h1 class="og-h1">المصحف</h1><p class="og-sub">تلاوة كاملة بصوت الشيخ مشاري راشد العفاسي.</p>'),
          (a +=
            '<div class="og-qnow"><div class="og-qnow-t">سورة ' +
            W(xn(t)) +
            ' <span class="og-qnow-n">(' +
            K(t) +
            ')</span></div><div class="og-qnow-a">' +
            (bn.playing ? "شغّال" : "واقف") +
            " · آية " +
            K(Number(yn().ayah) || 1) +
            " من " +
            K(En(t)) +
            '</div><div class="og-qnow-btns"><button class="og-btn og-btn--primary og-btn--sm" data-act="q-toggle">' +
            (bn.playing ? "إيقاف" : "تشغيل") +
            '</button><button class="og-btn og-btn--ghost og-btn--sm" data-act="q-next">السورة اللي بعدها</button></div></div>'),
          (a +=
            '<div class="og-field"><input class="og-input" id="qs" type="search" placeholder="دوّر على سورة…" autocomplete="off"></div>'),
          (a += '<div class="og-qlist" id="og-qlist">'),
          e.forEach(function (e) {
            a +=
              '<button class="og-qrow' +
              (e.n === t ? " is-on" : "") +
              '" data-act="q-pick" data-n="' +
              e.n +
              '"><span class="og-qrow-n">' +
              K(e.n) +
              '</span><span class="og-qrow-t">' +
              W(e.name) +
              "</span></button>";
          }),
          (a += "</div></div></main>")
        );
      })();
    else if ("manager" === n || "admin" === n)
      e =
        "manager" !== r
          ? "setpass" === a[1] && je
            ? (function () {
                var t = mt({});
                return (
                  (t +=
                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                  (t +=
                    '<div class="og-review-head"><span class="og-tile-ic">' +
                    z("lock") +
                    '</span><div><h1 class="og-h1">اعمل الباسورد بتاعك</h1><p class="og-sub">مرة واحدة بس. مفيش باسورد افتراضي، ومحدش هيعرفه غيرك.</p></div></div>'),
                  (t +=
                    '<form class="og-form" id="sp-form" novalidate><div class="og-field"><label for="sp_1">الباسورد الجديد</label><input class="og-input" id="sp_1" type="password" autocomplete="new-password" dir="ltr"></div><div class="og-field"><label for="sp_2">اكتبه تاني للتأكيد</label><input class="og-input" id="sp_2" type="password" autocomplete="new-password" dir="ltr"></div><div class="og-hint">٦ حروف أو أرقام على الأقل.</div><div class="og-err" id="err_sp" hidden></div><button class="og-btn og-btn--dark" type="submit">حفظ الباسورد والدخول</button></form>'),
                  t + "</div></main>"
                );
              })()
            : (function () {
                var t = !De().managerHash,
                  e = mt({ right: ft() });
                return (
                  (e +=
                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                  (e +=
                    '<div class="og-review-head"><span class="og-tile-ic">' +
                    z("gear") +
                    '</span><div><h1 class="og-h1">دخول المدير</h1><p class="og-sub">' +
                    (t
                      ? "اكتب كود المدير والباسورد. لو الجهاز جديد هنجيب بياناتك من السحابة، ولو مفيش باسورد لسه هتعمل واحد."
                      : "الكود والباسورد بتوعك.") +
                    "</p></div></div>"),
                  (e +=
                    '<form class="og-form" id="mgr-form" novalidate><div class="og-field"><label for="mgr_code">كود المدير</label><input class="og-input" id="mgr_code" type="tel" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="••••••"></div>'),
                  (e +=
                    '<div class="og-field"><label for="mgr_pass">الباسورد</label><input class="og-input" id="mgr_pass" type="password" autocomplete="current-password" dir="ltr"><div class="og-hint">لو أول مرة على الجهاز ده، سيب الباسورد فاضي واضغط «تأكيد الكود» وهتعمل واحد جديد.</div></div>'),
                  (e +=
                    ''),
                  (e +=
                    '<div class="og-err" id="err_mgr" hidden></div><button class="og-btn og-btn--dark" type="submit">' +
                    (t ? "تأكيد الكود" : "دخول") +
                    "</button></form>"),
                  (e +=
                    '<div class="og-roles"><a href="#/">' +
                    z("back") +
                    "رجوع لدخول العملاء</a></div>"),
                  e + "</div></main>"
                );
              })()
          : "employees" === a[1]
            ? (function () {
                var t = ze(),
                  e = mt({
                    right:
                      '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                      z("back") +
                      "</a>",
                  });
                return (
                  (e +=
                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                  (e +=
                    '<h1 class="og-h1">الموظفين والأكواد</h1><p class="og-sub">إنت الوحيد اللي بتضيف موظف أو تغيّر باسورده.</p>'),
                  (e += '<div class="og-card og-pad" style="margin-top:14px">'),
                  t.length ||
                    (e +=
                      '<div class="og-small og-muted">مفيش موظفين لسه.</div>'),
                  t.forEach(function (t, a) {
                    e +=
                      '<div class="og-order-admin" style="margin-bottom:10px"><div class="og-spread"><div><b>' +
                      W(t.name || "بدون اسم") +
                      '</b><div class="og-small og-muted">كود <span dir="ltr" data-latin>' +
                      W(t.code) +
                      "</span> · " +
                      ("supervisor" === t.role ? "مسؤول" : "موظف") +
                      (!1 === t.active ? " · موقوف" : "") +
                      (t.temp ? " · تجريبي" : "") +
                      '</div></div><button class="og-btn og-btn--ghost og-btn--sm" data-act="emp-toggle" data-code="' +
                      W(t.code) +
                      '">' +
                      (!1 === t.active ? "تشغيل" : "إيقاف") +
                      '</button></div><div class="og-emprow"><input class="og-input" id="en_' +
                      a +
                      '" type="text" value="' +
                      W(t.name || "") +
                      '" placeholder="اسم الموظف"><button type="button" class="og-mini-btn" data-act="emp-rename" data-code="' +
                      W(t.code) +
                      '" data-idx="' +
                      a +
                      '">حفظ الاسم</button></div><form class="og-form" data-emp="' +
                      W(t.code) +
                      '" style="margin-top:10px"><div class="og-field"><label for="np_' +
                      a +
                      '">باسورد جديد للكود ده</label><input class="og-input" id="np_' +
                      a +
                      '" type="text" autocomplete="off" dir="ltr" placeholder="اكتب باسورد جديد"></div><button class="og-btn og-btn--ghost og-btn--sm" type="submit">حفظ الباسورد</button></form></div>';
                  }),
                  (e += "</div>"),
                  (e +=
                    '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">إضافة موظف</h2><form class="og-form" id="emp-add" novalidate><div class="og-field"><label for="na_name">اسم الموظف</label><input class="og-input" id="na_name" type="text" autocomplete="off"></div><div class="og-field"><label for="na_role">الصلاحية</label><select class="og-input" id="na_role"><option value="staff">موظف</option><option value="supervisor">مسؤول</option></select></div><div class="og-field"><label for="na_code">الكود (فاضي = كود تلقائي)</label><input class="og-input" id="na_code" type="tel" inputmode="numeric" dir="ltr" placeholder="' +
                    W(Ve()) +
                    '"></div><div class="og-field"><label for="na_pass">الباسورد</label><input class="og-input" id="na_pass" type="text" autocomplete="off" dir="ltr"></div><div class="og-err" id="err_emp_add" hidden></div><button class="og-btn og-btn--primary" type="submit">إضافة الموظف</button></form></div>'),
                  (e +=
                    '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">كود المدير</h2><p class="og-small og-muted">الكود اللي بتدخل بيه على حساب المدير. تقدر تغيّره من هنا في أي وقت، ومش مكتوب جوه البرنامج.</p><form class="og-form" id="mgr-code-form" novalidate><div class="og-field"><label for="mc_code">كود المدير</label><input class="og-input" id="mc_code" type="tel" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="••••••" value="' +
                    W(De().managerCode || "") +
                    '"></div><div class="og-err" id="err_mc" hidden></div><button class="og-btn og-btn--ghost og-btn--sm" type="submit">حفظ كود المدير</button></form></div>'),
                  (e +=
                    '<a class="og-btn og-btn--ghost" href="#/manager" style="margin-top:12px">رجوع للوحة المدير</a>'),
                  (e += "</div></main>")
                );
              })()
            : "ops" === a[1]
              ? on("manager")
              : "op" === a[1]
                ? (function (t) {
                    var e = en(t);
                    if (!e) return Mt();
                    var a = mt({
                      right:
                        '<a class="og-iconbtn" href="#/manager/ops" aria-label="رجوع">' +
                        z("back") +
                        "</a>",
                    });
                    return (
                      (a +=
                        '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                      (a +=
                        '<h1 class="og-h1">تعديل عملية</h1><p class="og-sub">' +
                        W(za(e.type)) +
                        " · " +
                        W(e.customer || "") +
                        "</p>"),
                      (a +=
                        '<form class="og-settings" id="op-edit-form" data-id="' +
                        W(e.id) +
                        '">'),
                      (a +=
                        '<div class="og-field"><label>المبلغ</label><input class="og-input" id="oe_amount" type="text" inputmode="decimal" value="' +
                        W(K(e.amount)) +
                        '"></div>'),
                      (a +=
                        '<div class="og-field"><label>الاسم</label><input class="og-input" id="oe_who" type="text" value="' +
                        W(e.customer || "") +
                        '"></div>'),
                      (a +=
                        '<div class="og-field"><label>البيان / الملاحظات</label><textarea class="og-textarea" id="oe_note">' +
                        W(e.note || "") +
                        "</textarea></div>"),
                      (a += '<div class="og-err" id="oe_err" hidden></div>'),
                      (a +=
                        '<button class="og-btn og-btn--primary" type="submit">حفظ التعديل</button>'),
                      a +
                        '<a class="og-btn og-btn--ghost" href="#/manager/ops">رجوع</a></form></div></main>'
                    );
                  })(a[2])
                : "audit" === a[1]
                  ? (function () {
                      var t = Za(),
                        e = Qa(),
                        a = mt({
                          right:
                            '<a class="og-iconbtn" href="#/manager/ops" aria-label="رجوع">' +
                            z("back") +
                            "</a>",
                        });
                      return (
                        (a +=
                          '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                        (a +=
                          '<h1 class="og-h1">سجل التعديلات</h1><p class="og-sub">كل تعديل أو حذف على عمليات الكاش.</p>'),
                        (a +=
                          '<div class="og-section-title"><h2>طلبات تصحيح من الموظفين</h2></div>'),
                        e.length ||
                          (a +=
                            '<div class="og-empty">' +
                            z("check") +
                            "مفيش طلبات.</div>"),
                        e.slice(0, 30).forEach(function (t) {
                          a +=
                            '<div class="og-op-row"><span class="og-op-badge">' +
                            ("done" === t.status ? "تم" : "مفتوح") +
                            '</span><span class="og-op-main"><b>' +
                            W(t.opLabel || t.opId) +
                            '</b><span class="og-small og-muted">' +
                            W(t.text || "") +
                            " · " +
                            W(t.by || "") +
                            "</span></span>" +
                            ("done" === t.status
                              ? ""
                              : '<button class="og-mini-btn" data-act="corr-done" data-id="' +
                                W(t.id) +
                                '">تم</button>') +
                            "</div>";
                        }),
                        (a +=
                          '<div class="og-section-title"><h2>السجل</h2></div>'),
                        t.length ||
                          (a +=
                            '<div class="og-empty">' +
                            z("receipt") +
                            "مفيش تعديلات.</div>"),
                        t.slice(0, 60).forEach(function (t) {
                          ((a +=
                            '<div class="og-op-row"><span class="og-op-badge">' +
                            ("delete" === t.action ? "حذف" : "تعديل") +
                            '</span><span class="og-op-main"><b>' +
                            W(t.label || t.opId) +
                            '</b><span class="og-small og-muted">' +
                            W(t.by || "") +
                            " · " +
                            W(it(t.ts)) +
                            "</span></span></div>"),
                            void 0 !== t.before &&
                              (a +=
                                '<div class="og-small og-muted" style="margin:-4px 0 10px 12px">قبل: ' +
                                W(t.before) +
                                " ← بعد: " +
                                W(t.after) +
                                "</div>"));
                        }),
                        (a += "</div></main>")
                      );
                    })()
                  : "disputes" === a[1]
                    ? (function () {
                        var t = pa()
                            .slice()
                            .sort(function (t, e) {
                              return new Date(e.ts) - new Date(t.ts);
                            }),
                          e = t.filter(function (t) {
                            return "open" === t.status;
                          }),
                          a = mt({
                            right:
                              '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                              z("back") +
                              "</a>",
                          });
                        return (
                          (a += '<main class="og-main"><div class="og-wrap">'),
                          (a +=
                            '<h1 class="og-h1">اعتراضات العملاء</h1><p class="og-sub">كل اعتراض على عملية آجل، ومين اتحل ومين لسه.</p>'),
                          (a +=
                            '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)"><div class="og-stat"><span>مستني رد</span><b>' +
                            e.length +
                            '</b></div><div class="og-stat"><span>إجمالي الاعتراضات</span><b>' +
                            t.length +
                            "</b></div></div>"),
                          t.length
                            ? (a += t
                                .map(function (t) {
                                  var e =
                                    "done" === t.status
                                      ? '<span class="og-pill og-pill--done">اتحل</span>'
                                      : "reject" === t.status
                                        ? '<span class="og-pill og-pill--cancel">مرفوض</span>'
                                        : '<span class="og-pill og-pill--new">مستني رد</span>';
                                  return (
                                    '<div class="og-order-admin"><div class="og-order-top"><div><b>' +
                                    W(t.name || "") +
                                    '</b><div class="og-small og-muted">' +
                                    at(t.orderId) +
                                    " · " +
                                    st(t.ts) +
                                    "</div></div>" +
                                    e +
                                    '</div><div class="og-oc-line"><span>الموبايل</span><b dir="ltr" data-latin>' +
                                    W(t.phone || "-") +
                                    '</b></div><div class="og-oc-line"><span>المبلغ</span><b>' +
                                    et(t.amount || 0) +
                                    "</b></div>" +
                                    (t.note
                                      ? '<div class="og-oc-line"><span>الاعتراض</span><b>' +
                                        W(t.note) +
                                        "</b></div>"
                                      : "") +
                                    ("open" === t.status
                                      ? '<div class="og-status-btns"><button class="og-chip" data-act="dispute-done" data-id="' +
                                        W(t.id) +
                                        '">تم الحل</button><button class="og-chip" data-act="dispute-reject" data-id="' +
                                        W(t.id) +
                                        '">رفض</button></div>'
                                      : "") +
                                    "</div>"
                                  );
                                })
                                .join(""))
                            : (a +=
                                '<div class="og-empty" style="margin-top:20px">' +
                                z("check") +
                                "مفيش اعتراضات.</div>"),
                          a + "</div></main>"
                        );
                      })()
                    : "paynumbers" === a[1]
                      ? (function () {
                          var t = ie(),
                            e = mt({
                              right:
                                '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                                z("back") +
                                "</a>",
                            });
                          ((e += '<main class="og-main"><div class="og-wrap">'),
                            (e +=
                              '<h1 class="og-h1">أرقام السداد</h1><p class="og-sub">الأرقام اللي العميل بيحوّل عليها. أي تعديل بيتسجل باسمك ووقته.</p>'));
                          var a = (t.vfcash || []).length,
                            n = (t.instapay || []).length;
                          ((e +=
                            '<div class="og-banner" style="margin:12px 0">' +
                            z("info") +
                            "<div>عندك <b>" +
                            K(a) +
                            "</b> رقم فودافون كاش و<b>" +
                            K(n) +
                            "</b> رقم إنستاباي. أي تعديل بيتسجل باسمك ووقته، وبيتزامن مع أجهزة المدير.</div></div>"),
                            ["vfcash", "instapay"].forEach(function (a) {
                              ((e +=
                                '<div class="og-sec"><h2 class="og-h2">' +
                                pe(a) +
                                "</h2>"),
                                (e +=
                                  '<form class="og-settings" id="paynum_' +
                                  a +
                                  '" data-kind="' +
                                  a +
                                  '">'),
                                (t[a] || []).forEach(function (t, n) {
                                  e +=
                                    '<div class="og-payrow"><input class="og-input" data-pn="' +
                                    a +
                                    "|" +
                                    n +
                                    '" dir="ltr" inputmode="numeric" type="tel" value="' +
                                    W(t.n) +
                                    '" aria-label="الرقم"><input class="og-input" data-pl="' +
                                    a +
                                    "|" +
                                    n +
                                    '" type="text" value="' +
                                    W(t.label || "") +
                                    '" placeholder="الاسم اللي يظهر"><input class="og-input" data-pd="' +
                                    a +
                                    "|" +
                                    n +
                                    '" type="text" value="' +
                                    W(t.device || "") +
                                    '" placeholder="الجهاز"><input class="og-input" data-pe="' +
                                    a +
                                    "|" +
                                    n +
                                    '" type="text" value="' +
                                    W(t.emp || "") +
                                    '" placeholder="الموظف المخصص"><label class="og-check"><input type="checkbox" data-pon="' +
                                    a +
                                    "|" +
                                    n +
                                    '"' +
                                    (!1 !== t.on ? " checked" : "") +
                                    '> شغال</label><button class="og-mini-btn og-mini-btn--del" type="button" data-act="paynum-del" data-kind="' +
                                    a +
                                    '" data-i="' +
                                    n +
                                    '" aria-label="حذف">حذف</button></div>';
                                }),
                                (e +=
                                  '<div class="og-payrow og-payrow--new"><input class="og-input" id="pn_new_' +
                                  a +
                                  '" dir="ltr" inputmode="numeric" type="tel" placeholder="رقم جديد"><input class="og-input" id="pl_new_' +
                                  a +
                                  '" type="text" placeholder="الاسم اللي يظهر"><input class="og-input" id="pd_new_' +
                                  a +
                                  '" type="text" placeholder="الجهاز"><input class="og-input" id="pe_new_' +
                                  a +
                                  '" type="text" placeholder="الموظف المخصص"><button class="og-mini-btn" type="button" data-act="paynum-add" data-kind="' +
                                  a +
                                  '">إضافة</button></div>'),
                                (e +=
                                  '<button class="og-btn og-btn--primary" type="submit">حفظ ' +
                                  pe(a) +
                                  "</button></form></div>"));
                            }));
                          var o = Za()
                            .filter(function (t) {
                              return "أرقام السداد" === t.action;
                            })
                            .slice(0, 12);
                          return (
                            o.length &&
                              (e +=
                                '<div class="og-sec"><h2 class="og-h2">سجل التعديلات</h2>' +
                                o
                                  .map(function (t) {
                                    return (
                                      '<div class="og-small og-muted" style="padding:7px 0;border-bottom:1px dashed #EDF1EC">' +
                                      W(t.by || "") +
                                      " · " +
                                      st(t.ts) +
                                      "<br>" +
                                      W(t.before || "") +
                                      " ← " +
                                      W(t.after || "") +
                                      "</div>"
                                    );
                                  })
                                  .join("") +
                                "</div>"),
                            (e += "</div></main>")
                          );
                        })()
                      : "payments" === a[1]
                        ? me()
                        : "order" === a[1]
                          ? (function (t) {
                              for (
                                var e = m(), a = null, n = 0;
                                n < e.length;
                                n++
                              )
                                e[n].id === t && (a = e[n]);
                              if (!a) return Mt();
                              var o = mt({
                                right:
                                  '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                                  z("back") +
                                  "</a>",
                              });
                              return (
                                (o +=
                                  '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                                (o +=
                                  '<h1 class="og-h1">تعديل طلب</h1><p class="og-sub">' +
                                  at(a.id) +
                                  " · " +
                                  W(a.serviceName || "") +
                                  "</p>"),
                                (o +=
                                  '<form class="og-settings" id="order-edit-form" data-id="' +
                                  W(a.id) +
                                  '">'),
                                (o +=
                                  '<div class="og-field"><label>المبلغ</label><input class="og-input" id="or_amount" type="text" inputmode="decimal" value="' +
                                  W(null != a.amount ? K(a.amount) : "") +
                                  '"></div>'),
                                (o +=
                                  '<div class="og-field"><label>اسم العميل</label><input class="og-input" id="or_name" type="text" value="' +
                                  W((a.customer && a.customer.name) || "") +
                                  '"></div>'),
                                (o +=
                                  '<div class="og-field"><label>رقم الموبايل</label><input class="og-input" id="or_phone" type="tel" inputmode="numeric" value="' +
                                  W((a.customer && a.customer.phone) || "") +
                                  '"></div>'),
                                (o +=
                                  '<div class="og-field"><label>الحالة</label><select class="og-select" id="or_status">' +
                                  [
                                    ["new", "جديد"],
                                    ["done", "تم التنفيذ"],
                                    ["cancel", "ملغي"],
                                  ]
                                    .map(function (t) {
                                      return (
                                        '<option value="' +
                                        t[0] +
                                        '"' +
                                        (a.status === t[0] ? " selected" : "") +
                                        ">" +
                                        t[1] +
                                        "</option>"
                                      );
                                    })
                                    .join("") +
                                  "</select></div>"),
                                (o +=
                                  '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="or_note">' +
                                  W(a.note || "") +
                                  "</textarea></div>"),
                                (o +=
                                  '<div class="og-err" id="or_err" hidden></div>'),
                                (o +=
                                  '<button class="og-btn og-btn--primary" type="submit">حفظ التعديل</button>'),
                                o +
                                  '<a class="og-btn og-btn--ghost" href="#/manager">رجوع</a></form></div></main>'
                              );
                            })(a[2])
                          : "balances" === a[1]
                            ? pn()
                            : "settings" === a[1]
                              ? Qe()
                              : "accounts" === a[1]
                                ? fn()
                                : "notifs" === a[1]
                                  ? (function () {
                                      var t = Rn();
                                      ((e = Rn()),
                                        (a = !1),
                                        e.forEach(function (t) {
                                          t.read || ((t.read = !0), (a = !0));
                                        }),
                                        a && Vn(e));
                                      var e, a;
                                      var n = mt({ back: !0 });
                                      ((n +=
                                        '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                                        (n +=
                                          '<h1 class="og-h1">الإشعارات</h1>'),
                                        (n +=
                                          '<p class="og-sub">كل إشعارات الإدارة، وبتتزامن مع أجهزة المدير.</p>'),
                                        t.length
                                          ? (n +=
                                              '<div class="og-list">' +
                                              t
                                                .map(function (t) {
                                                  return (
                                                    '<div class="og-notif"><b>' +
                                                    W(t.title || "") +
                                                    "</b><span>" +
                                                    W(t.body || "") +
                                                    "</span><i>" +
                                                    Un(t.ts) +
                                                    "</i></div>"
                                                  );
                                                })
                                                .join("") +
                                              "</div>")
                                          : (n +=
                                              '<div class="og-empty">مفيش إشعارات لحد دلوقتي.</div>'));
                                      return ((n += "</div></main>"), n);
                                    })()
                                  : "orders" === a[1]
                                    ? Gt()
                                    : "ord" === a[1]
                                      ? Lt(a[2])
                                      : "debts" === a[1]
                                        ? (function () {
                                            Wn()
                                              .slice()
                                              .sort(function (t, e) {
                                                return (
                                                  new Date(e.ts || 0) -
                                                  new Date(t.ts || 0)
                                                );
                                              });
                                            var t = Qn("debt"),
                                              tln = Qn("loan"),
                                              e = mt({ back: !0 });
                                            ((e +=
                                              '<main class="og-main"><div class="og-wrap">'),
                                              (e +=
                                                '<h1 class="og-h1">المديونيات</h1><p class="og-sub">مديونية كل عميل، اللي اتدفع، واللي فاضل عليه.</p>'),
                                              (e +=
                                                '<div class="og-stats"><div class="og-stat"><span>إجمالي المديونيات</span><b style="font-size:16px">' +
                                                et(t.total) +
                                                '</b></div><div class="og-stat"><span>اتسدد</span><b style="font-size:16px">' +
                                                et(t.paid) +
                                                '</b></div><div class="og-stat"><span>متبقي المديونيات</span><b style="font-size:16px">' +
                                                et(t.remaining) +
                                                '</b></div><div class="og-stat"><span>متبقي السلف</span><b style="font-size:16px">' +
                                                et(tln.remaining) +
                                                "</b></div></div>"),
                                              (e +=
                                                '<div class="og-card og-pad" style="margin-top:14px"><h2 class="og-h2" style="font-size:15px">تسجيل مديونية أو سلفة</h2><form class="og-form" id="debt-add" novalidate><div class="og-field"><label for="db_kind">النوع</label><select class="og-select" id="db_kind"><option value="debt">مديونية على عميل</option><option value="loan">سلفة</option></select></div><div class="og-field"><label for="db_name">اسم العميل</label><input class="og-input" id="db_name" type="text" autocomplete="off"></div><div class="og-field"><label for="db_code">كود العميل</label><input class="og-input" id="db_code" type="text" dir="ltr" inputmode="numeric" placeholder="مثال: 13"></div><div class="og-field"><label for="db_phone">رقم الموبايل (اختياري، يظهر في حساب العميل)</label><input class="og-input" id="db_phone" type="tel" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div><div class="og-field"><label for="db_amount">المبلغ</label><input class="og-input" id="db_amount" type="text" inputmode="decimal" placeholder="10000"></div><div class="og-field"><label for="db_date">التاريخ</label><input class="og-input" id="db_date" type="date" value="' +
                                                dt().slice(0, 10) +
                                                '"></div><div class="og-field"><label for="db_note">ملاحظة</label><input class="og-input" id="db_note" type="text" placeholder="تفاصيل المديونية"></div><div class="og-hint">السلفة بتتسجل لوحدها ومش بتتحسب على الدرج لحد ما يتحدد اتجاهها.</div><div class="og-err" id="err_debt" hidden></div><button class="og-btn og-btn--primary" type="submit">حفظ</button></form></div>'),
                                              t.list.length + tln.list.length
                                                ? ((e +=
                                                    '<div class="og-section-title" style="margin-top:18px"><h2>مديونيات العملاء</h2></div>'),
                                                  t.list.concat(tln.list).forEach(function (t) {
                                                    ((e +=
                                                      '<div class="og-order-admin"><div class="og-spread"><div><b>' +
                                                      ("loan" === t.kind ? "سلفة — " : "") +
                                                      W(t.name || "بدون اسم") +
                                                      '</b><div class="og-small og-muted">كود <span dir="ltr" data-latin>' +
                                                      W(t.code || "—") +
                                                      '</span></div></div><span class="og-pill' +
                                                      (t.remaining <= 0.01
                                                        ? " og-pill--done"
                                                        : "") +
                                                      '">' +
                                                      (t.remaining <= 0.01
                                                        ? "متسدد بالكامل"
                                                        : "متبقي " +
                                                          et(t.remaining)) +
                                                      '</span></div><div class="og-small" style="margin-top:6px">الإجمالي ' +
                                                      et(t.amount) +
                                                      " · اتسدد " +
                                                      et(t.paid) +
                                                      "</div>"),
                                                      t.remaining > 0.01 &&
                                                        (e +=
                                                          '<form class="og-form og-debt-pay" data-debt-code="' +
                                                          W(t.code) +
                                                          '" style="margin-top:8px"><div class="og-debt-payrow"><input class="og-input" data-dp-amount type="text" inputmode="decimal" placeholder="مبلغ السداد"><select class="og-select" data-dp-method>' +
                                                          Ia("drawer") +
                                                          '</select><button class="og-mini-btn" type="submit">تسجيل سداد</button></div></form>'),
                                                      (e += "</div>"));
                                                  }))
                                                : (e +=
                                                    '<div class="og-empty" style="margin-top:14px">مفيش مديونيات مسجلة.</div>'));
                                            return ((e += "</div></main>"), e);
                                          })()
                                        : "link" === a[1]
                                          ? (function () {
                                              var t = he()
                                                  .slice()
                                                  .sort(function (t, e) {
                                                    return String(
                                                      t.name || "",
                                                    ).localeCompare(
                                                      String(e.name || ""),
                                                    );
                                                  }),
                                                e = Be(),
                                                a = mt({
                                                  right:
                                                    '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                                                    z("back") +
                                                    "</a>",
                                                });
                                              ((a +=
                                                '<main class="og-main"><div class="og-wrap">'),
                                                (a +=
                                                  '<h1 class="og-h1">ربط عميل بكود</h1><p class="og-sub">اختار حساب عميل مسجل، واختار كوده من الدفتر، فيبقى كود واحد ورصيد واحد.</p>'),
                                                (a +=
                                                  '<div class="og-note">' +
                                                  z("info") +
                                                  "<span>أي مديونية على كود تاني للعميل ده هتتنقل على الكود اللي تختاره، والكود القديم يبقى مرجع ليه.</span></div>"),
                                                t.length
                                                  ? ((a +=
                                                      '<div class="og-card og-pad" style="margin-top:14px"><div class="og-field"><label>كود الدفتر اللي هيرتبط</label><select class="og-select og-code-ltr" id="lk_code" dir="ltr">' +
                                                      (e.length
                                                        ? e
                                                            .map(function (t) {
                                                              return (
                                                                '<option value="' +
                                                                W(t) +
                                                                '" data-latin dir="ltr">' +
                                                                W(t) +
                                                                "</option>"
                                                              );
                                                            })
                                                            .join("")
                                                        : '<option value="">مفيش أكواد في الدفتر</option>') +
                                                      '</select></div><div class="og-field"><label>أو اكتب كود جديد</label><input class="og-input og-code-ltr" id="lk_code_manual" type="text" dir="ltr" placeholder="OG_0015"></div></div>'),
                                                    t.forEach(function (t) {
                                                      var e = Oe(t);
                                                      a +=
                                                        '<div class="og-order-admin"><div class="og-spread"><div><b>' +
                                                        W(
                                                          t.name || "بدون اسم",
                                                        ) +
                                                        '</b><div class="og-small og-muted"><span dir="ltr" data-latin>' +
                                                        W(X(t.phone)) +
                                                        '</span> · كود: <span dir="ltr" data-latin>' +
                                                        W(e || "—") +
                                                        '</span></div></div><button class="og-mini-btn" data-act="link-code" data-phone="' +
                                                        W(t.phone) +
                                                        '">اربط بالكود</button></div></div>';
                                                    }))
                                                  : (a +=
                                                      '<div class="og-empty">مفيش عملاء مسجلين في التطبيق لسه.</div>'));
                                              return (
                                                (a += "</div></main>"),
                                                a
                                              );
                                            })()
                                          : "merge" === a[1]
                                            ? (function () {
                                                var t = Be(),
                                                  e = xe(),
                                                  a = mt({
                                                    right:
                                                      '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                                                      z("back") +
                                                      "</a>",
                                                  });
                                                if (
                                                  ((a +=
                                                    '<main class="og-main"><div class="og-wrap">'),
                                                  (a +=
                                                    '<h1 class="og-h1">دمج كودين</h1><p class="og-sub">لو نفس العميل ظهر بكودين، اختار الكود اللي هيفضل والكود اللي هيتشال.</p>'),
                                                  (a +=
                                                    '<div class="og-note">' +
                                                    z("info") +
                                                    "<span>المبالغ والمدفوعات وكل الحركات بتتنقل على الكود اللي هيفضل، ومفيش حاجة بتضيع.</span></div>"),
                                                  t.length < 2)
                                                )
                                                  a +=
                                                    '<div class="og-empty">محتاج كودين على الأقل في الدفتر عشان تدمج.</div>';
                                                else {
                                                  var n = t
                                                    .map(function (t) {
                                                      return (
                                                        '<option value="' +
                                                        W(t) +
                                                        '" data-latin dir="ltr">' +
                                                        W(t) +
                                                        "</option>"
                                                      );
                                                    })
                                                    .join("");
                                                  a +=
                                                    '<div class="og-card og-pad" style="margin-top:14px"><div class="og-field"><label>الكود اللي هيفضل</label><select class="og-select" id="mg_to">' +
                                                    n +
                                                    '</select></div><div class="og-field"><label>الكود اللي هيتشال</label><select class="og-select" id="mg_from">' +
                                                    n +
                                                    '</select></div><button class="og-btn og-btn--primary" data-act="merge-codes" type="button">ادمج الكودين</button></div>';
                                                }
                                                var o = Object.keys(e);
                                                o.length &&
                                                  ((a +=
                                                    '<div class="og-section-title"><h2>عمليات دمج سابقة</h2></div>'),
                                                  (a += o
                                                    .map(function (t) {
                                                      return (
                                                        '<div class="og-order-admin"><div class="og-spread"><b><span dir="ltr" data-latin>' +
                                                        W(t) +
                                                        '</span></b><span class="og-pill og-pill--done">اتدمج في <span dir="ltr" data-latin>' +
                                                        W(ke(t)) +
                                                        "</span></span></div></div>"
                                                      );
                                                    })
                                                    .join("")));
                                                return (
                                                  (a += "</div></main>"),
                                                  a
                                                );
                                              })()
                                            : "handover" === a[1]
                                              ? (function () {
                                                  var t = mt({
                                                    right:
                                                      '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' +
                                                      z("back") +
                                                      "</a>",
                                                  });
                                                  return (
                                                    (t +=
                                                      '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                                                    (t +=
                                                      '<h1 class="og-h1">تسليم نقد للمحل</h1><p class="og-sub">اكتب المبلغ اللي سايبه والتفصيل، المسؤول يأكد الاستلام.</p>'),
                                                    (t +=
                                                      '<form class="og-settings" id="handover-form">'),
                                                    (t +=
                                                      '<div class="og-field"><label>المبلغ الإجمالي <span style="color:#C0392B">*</span></label><input class="og-input" id="hv_total" type="text" inputmode="decimal" min="0" step="0.5" placeholder="مثال: 5000"></div>'),
                                                    (t +=
                                                      '<div class="og-field"><label>التفصيل (عدد الأوراق)</label><div class="og-hv-grid">' +
                                                      [
                                                        ["n200", "200"],
                                                        ["n100", "100"],
                                                        ["n50", "50"],
                                                        ["n20", "20"],
                                                        ["n10", "10"],
                                                        ["n5", "5"],
                                                      ]
                                                        .map(function (t) {
                                                          return (
                                                            '<label class="og-hv-cell"><span>فئة ' +
                                                            t[1] +
                                                            '</span><input class="og-input" id="hv_' +
                                                            t[0] +
                                                            '" type="number" inputmode="numeric" min="0" step="1" data-hv="' +
                                                            t[0] +
                                                            '" placeholder="0"></label>'
                                                          );
                                                        })
                                                        .join("") +
                                                      "</div></div>"),
                                                    (t +=
                                                      '<div class="og-field"><label>الفضة (جنيه)</label><input class="og-input" id="hv_coins" type="text" inputmode="decimal" min="0" step="0.5" data-hv="coins" placeholder="مثال: 30"></div>'),
                                                    (t +=
                                                      '<div class="og-total" style="background:#F1F5F0;color:#021E18"><span style="color:#5C6B64">مجموع التفصيل</span><b id="hv_sum">0 ج.م</b></div>'),
                                                    (t +=
                                                      '<div class="og-small og-muted" id="hv_diff" style="margin-top:6px"></div>'),
                                                    (t +=
                                                      '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="hv_note" placeholder="أي تفاصيل"></textarea></div>'),
                                                    (t +=
                                                      '<div class="og-err" id="hv_err" hidden></div>'),
                                                    (t +=
                                                      '<button class="og-btn og-btn--primary" type="submit">تسجيل التسليم</button>'),
                                                    t +
                                                      '<a class="og-btn og-btn--ghost" href="#/manager">رجوع</a></form></div></main>'
                                                  );
                                                })()
                                              : Ke();
    else if ("supervisor" === n)
      e =
        "supervisor" !== r && "manager" !== r
          ? Ue("supervisor")
          : (function () {
              var t = h() || {},
                e = aa(),
                a = e.filter(function (t) {
                  return "confirmed" !== t.status;
                }),
                n = e
                  .filter(function (t) {
                    return "confirmed" === t.status;
                  })
                  .reduce(function (t, e) {
                    return t + Number(e.total || 0);
                  }, 0),
                o = la().reduce(function (t, e) {
                  return t + ca(e);
                }, 0),
                i = mt({
                  right:
                    '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' +
                    z("user") +
                    "</button>",
                });
              return (
                (i += '<main class="og-main"><div class="og-wrap">'),
                (i +=
                  '<h1 class="og-h1">المسؤول</h1><p class="og-sub">أهلاً ' +
                  W(t.name || "") +
                  "، العهد والماكينات تحت إيدك.</p>"),
                (i +=
                  '<div class="og-stats"><div class="og-stat"><span>عهد مستلمة</span><b style="font-size:17px">' +
                  et(n) +
                  '</b></div><div class="og-stat"><span>مستني تأكيد</span><b>' +
                  a.length +
                  '</b></div><div class="og-stat"><span>آجل مفتوح</span><b style="font-size:17px">' +
                  et(o) +
                  '</b></div><div class="og-stat"><span>طلبات جديدة</span><b>' +
                  m().filter(function (t) {
                    return "new" === t.status;
                  }).length +
                  "</b></div></div>"),
                (i +=
                  '<div class="og-navtiles"><a class="og-tile" href="#/handovers"><span class="og-tile-ic">' +
                  z("receipt") +
                  "</span><span><b>العهد النقدية</b><span>" +
                  (a.length ? a.length + " مستني تأكيد" : "كلها مؤكدة") +
                  '</span></span></a><a class="og-tile" href="#/machines"><span class="og-tile-ic">' +
                  z("bolt") +
                  "</span><span><b>أرصدة الماكينات</b><span>" +
                  oa().length +
                  ' ماكينة</span></span></a><a class="og-tile" href="#/staff"><span class="og-tile-ic">' +
                  z("orders") +
                  "</span><span><b>طلبات العملاء</b><span>متابعة التنفيذ</span></span></a></div>"),
                a.length &&
                  ((i +=
                    '<div class="og-section-title"><h2>تسليمات مستنية تأكيدك</h2></div>'),
                  (i += a
                    .map(function (t) {
                      return (
                        '<div class="og-order-admin"><div class="og-order-top"><b>' +
                        et(t.total) +
                        '</b><span class="og-pill og-pill--new">مستني تأكيد</span></div><div class="og-small og-muted">' +
                        st(t.ts) +
                        '</div><div class="og-status-btns"><button class="og-chip" data-act="confirm-handover" data-id="' +
                        W(t.id) +
                        '">تأكيد الاستلام</button></div></div>'
                      );
                    })
                    .join(""))),
                i + "</div></main>"
              );
            })();
    else if ("handovers" === n)
      e =
        "supervisor" !== r && "manager" !== r
          ? Ue("supervisor")
          : (function () {
              var t = aa()
                  .slice()
                  .sort(function (t, e) {
                    return new Date(e.ts) - new Date(t.ts);
                  }),
                e = (h() || {}).role,
                a = t
                  .filter(function (t) {
                    return "confirmed" === t.status;
                  })
                  .reduce(function (t, e) {
                    return t + Number(e.total || 0);
                  }, 0),
                n = mt({
                  right:
                    '<a class="og-iconbtn" href="#/' +
                    ("manager" === e ? "manager" : "supervisor") +
                    '" aria-label="رجوع">' +
                    z("back") +
                    "</a>",
                });
              return (
                (n +=
                  '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                (n +=
                  '<h1 class="og-h1">العهد النقدية</h1><p class="og-sub">المبالغ اللي المدير سلّمها للمحل.</p>'),
                (n +=
                  '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)"><div class="og-stat"><span>مستلم ومؤكد</span><b style="font-size:17px">' +
                  et(a) +
                  '</b></div><div class="og-stat"><span>في انتظار التأكيد</span><b>' +
                  t.filter(function (t) {
                    return "confirmed" !== t.status;
                  }).length +
                  "</b></div></div>"),
                t.length
                  ? (n += t
                      .map(function (t) {
                        var e = t.breakdown || {},
                          a = [];
                        (e.n200 && a.push("٢٠٠×" + e.n200),
                          e.n100 && a.push("١٠٠×" + e.n100),
                          e.n50 && a.push("٥٠×" + e.n50),
                          e.n20 && a.push("٢٠×" + e.n20),
                          e.n10 && a.push("١٠×" + e.n10),
                          e.n5 && a.push("٥×" + e.n5),
                          e.coins && a.push("فضة " + et(e.coins)));
                        var n = "confirmed" === t.status;
                        return (
                          '<div class="og-order-admin"><div class="og-order-top"><div><b>' +
                          et(t.total) +
                          '</b><div class="og-small og-muted">' +
                          W(t.id) +
                          " · " +
                          st(t.ts) +
                          '</div></div><span class="og-pill ' +
                          (n ? "og-pill--done" : "og-pill--new") +
                          '">' +
                          (n ? "مستلم" : "مستني تأكيد") +
                          "</span></div>" +
                          (a.length
                            ? '<div class="og-small" style="margin-top:6px">التفصيل: ' +
                              W(a.join(" · ")) +
                              "</div>"
                            : "") +
                          (t.note
                            ? '<div class="og-small og-muted" style="margin-top:4px">' +
                              W(t.note) +
                              "</div>"
                            : "") +
                          (n
                            ? '<div class="og-small og-muted" style="margin-top:6px">أكّد الاستلام: ' +
                              W(t.confirmedBy || "") +
                              " · " +
                              st(t.confirmedAt) +
                              "</div>"
                            : '<div class="og-status-btns"><button class="og-chip" data-act="confirm-handover" data-id="' +
                              W(t.id) +
                              '">تأكيد الاستلام</button></div>') +
                          "</div>"
                        );
                      })
                      .join(""))
                  : (n +=
                      '<div class="og-empty">' +
                      z("orders") +
                      "مفيش تسليمات نقد لسه.</div>"),
                n + "</div></main>"
              );
            })();
    else if ("machines" === n)
      e =
        "supervisor" !== r && "manager" !== r
          ? Ue("supervisor")
          : (function () {
              var t = (h() || {}).role,
                e = oa(),
                a = ia().slice(0, 8),
                n = mt({
                  right:
                    '<a class="og-iconbtn" href="#/' +
                    ("manager" === t ? "manager" : "supervisor") +
                    '" aria-label="رجوع">' +
                    z("back") +
                    "</a>",
                });
              return (
                (n +=
                  '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                (n +=
                  '<h1 class="og-h1">أرصدة الماكينات</h1><p class="og-sub">سجّل الرصيد الحالي لكل ماكينة، بيتحفظ في السجل.</p>'),
                (n += e
                  .map(function (t) {
                    return (
                      '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' +
                      W(t.name) +
                      '</b><b style="font-size:16px">' +
                      et(t.balance) +
                      '</b></div><div class="og-small og-muted">' +
                      (t.updatedAt
                        ? "آخر تحديث " +
                          st(t.updatedAt) +
                          "، " +
                          W(t.updatedBy || "")
                        : "لسه ما اتسجلش") +
                      "</div></div>"
                    );
                  })
                  .join("")),
                (n +=
                  '<form class="og-settings" id="machine-form" style="margin-top:16px">'),
                (n +=
                  '<div class="og-field"><label>الماكينة</label><select class="og-select" id="mc_id">' +
                  e
                    .map(function (t) {
                      return (
                        '<option value="' +
                        W(t.id) +
                        '">' +
                        W(t.name) +
                        "</option>"
                      );
                    })
                    .join("") +
                  "</select></div>"),
                (n +=
                  '<div class="og-field"><label>الرصيد الحالي (ج.م)</label><input class="og-input" id="mc_bal" type="text" inputmode="decimal" min="0" step="0.5" placeholder="الرصيد"></div>'),
                (n +=
                  '<button class="og-btn og-btn--primary" type="submit">تحديث الرصيد</button></form>'),
                a.length &&
                  (n +=
                    '<div class="og-section-title"><h2>آخر التحديثات</h2></div>' +
                    a
                      .map(function (t) {
                        return (
                          '<div class="og-small og-muted" style="padding:6px 0;border-bottom:1px dashed #EDF1EC">' +
                          W(t.name) +
                          " → " +
                          et(t.balance) +
                          " · " +
                          st(t.ts) +
                          " · " +
                          W(t.by || "") +
                          "</div>"
                        );
                      })
                      .join("")),
                n + "</div></main>"
              );
            })();
    else if ("staff" === n)
      e =
        "staff" !== r && "manager" !== r && "supervisor" !== r
          ? Ue("staff")
          : "credit" === a[1]
            ? (function () {
                var t = h() || {},
                  e = ba()
                    .map(function (t) {
                      return (
                        '<option value="' +
                        W(t.key) +
                        '">' +
                        W(t.label) +
                        "</option>"
                      );
                    })
                    .join(""),
                  a = mt({
                    right:
                      '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' +
                      z("back") +
                      "</a>",
                  });
                return (
                  (a +=
                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                  (a +=
                    '<h1 class="og-h1">شحن / طلب آجل</h1><p class="og-sub">العميل ميستلمش فلوس دلوقتي، الطلب بيتسجل آجل باسم اللي خده.</p>'),
                  (a += '<form class="og-settings" id="credit-form">'),
                  (a +=
                    '<div class="og-field"><label>اسم العميل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_name" type="text" placeholder="اسم العميل"></div>'),
                  (a +=
                    '<div class="og-field"><label>رقم الموبايل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_phone" type="tel" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx"></div>'),
                  (a +=
                    '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="cr_svc">' +
                    e +
                    "</select></div>"),
                  (a +=
                    '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>'),
                  (a +=
                    '<div class="og-field"><label>الآجل اتصرف منين <span style="color:#C0392B">*</span></label><select class="og-select" id="cr_ch">' +
                    '<option value="drawer">كاش الدرج</option>' +
                    _a().filter(function (t) { return t && "drawer" !== t.id && "cash" !== t.kind; }).map(function (t) { return '<option value="' + W(t.id) + '">' + W(t.name) + "</option>"; }).join("") +
                    "</select><div class=\"og-hint\">الرصيد بينزل من المكان اللي اتصرف منه الآجل، والدرج ما بيتحركش لو اخترت مكنة أو محفظة.</div></div>"),
                  (a +=
                    '<div class="og-field"><label for="cr_code">كود العميل (اختياري)</label><input class="og-input" id="cr_code" type="text" dir="ltr" inputmode="numeric" placeholder="سيبها فاضية لو ملوش كود"></div>'),
                  (a +=
                    '<div class="og-field"><label>مين خد الآجل <span style="color:#C0392B">*</span></label><input class="og-input" id="cr_who" type="text" placeholder="اسم اللي خد الآجل" value="' +
                    W(t.name || "") +
                    '"></div>'),
                  (a +=
                    '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="cr_note" placeholder="أي تفاصيل"></textarea></div>'),
                  (a += '<div class="og-err" id="cr_err" hidden></div>'),
                  (a +=
                    '<button class="og-btn og-btn--primary" type="submit">تسجيل الطلب آجل</button>'),
                  a +
                    '<a class="og-btn og-btn--ghost" href="#/staff">رجوع</a></form></div></main>'
                );
              })()
            : "settle" === a[1]
              ? (function () {
                  var t = la(),
                    e = ra()
                      .filter(function (t) {
                        return !!t.settledAt;
                      })
                      .slice(0, 8),
                    a = mt({
                      right:
                        '<a class="og-iconbtn" href="#/staff" aria-label="رجوع">' +
                        z("back") +
                        "</a>",
                    });
                  return (
                    (a +=
                      '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                    (a +=
                      '<h1 class="og-h1">تسجيل سداد</h1><p class="og-sub">عميل جه يدفع اللي عليه، سجّل المبلغ ويتقفل الآجل.</p>'),
                    t.length
                      ? ((a += '<form class="og-settings" id="settle-form">'),
                        (a +=
                          '<div class="og-field"><label>الآجل <span style="color:#C0392B">*</span></label><select class="og-select" id="st_credit">' +
                          t
                            .map(function (t) {
                              return (
                                '<option value="' +
                                W(t.id) +
                                '">' +
                                W(
                                  t.id +
                                    "، " +
                                    t.customer.name +
                                    "، متبقي " +
                                    et(ca(t)),
                                ) +
                                "</option>"
                              );
                            })
                            .join("") +
                          "</select></div>"),
                        (a += Ba("se_ch", "اتحصل على إيه", "drawer")),
                        (a +=
                          '<div class="og-field"><label>الرقم اللي استلم عليه (اختياري)</label><select class="og-select" id="se_num"><option value="">بدون تحديد</option>' +
                          ie()
                            .vfcash.concat(ie().instapay)
                            .filter(function (t) {
                              return !1 !== t.on;
                            })
                            .map(function (t) {
                              return (
                                '<option value="' +
                                W(t.n) +
                                '">' +
                                W(
                                  t.n +
                                    (t.emp ? " — " + t.emp : "") +
                                    (t.device ? " · " + t.device : ""),
                                ) +
                                "</option>"
                              );
                            })
                            .join("") +
                          "</select></div>"),
                        (a +=
                          '<div class="og-field"><label>المبلغ المدفوع <span style="color:#C0392B">*</span></label><input class="og-input" id="st_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ"></div>'),
                        (a +=
                          '<div class="og-field"><label>اسم اللي سدّد (اختياري)</label><input class="og-input" id="st_by" type="text" placeholder="سيبه فاضي وهيتحسب باسم العميل"></div>'),
                        (a += '<div class="og-err" id="st_err" hidden></div>'),
                        (a +=
                          '<button class="og-btn og-btn--primary" type="submit">تسجيل السداد</button></form>'))
                      : (a +=
                          '<div class="og-empty">' +
                          z("check") +
                          "مفيش آجل مفتوح.</div>"),
                    e.length &&
                      ((a +=
                        '<div class="og-section-title"><h2>آجل اتقفل</h2></div>'),
                      (a += e
                        .map(function (t) {
                          return (
                            '<div class="og-order" style="margin-bottom:8px"><div class="og-order-top"><b>' +
                            W(t.customer.name) +
                            '</b><span class="og-pill og-pill--done">مسدد</span></div><div class="og-small og-muted">' +
                            at(t.id) +
                            " · " +
                            et(t.amount) +
                            " · " +
                            st(t.settledAt) +
                            "</div></div>"
                          );
                        })
                        .join(""))),
                    (a += "</div></main>")
                  );
                })()
              : "ops" === a[1]
                ? on("staff")
                : "service" === a[1]
                  ? (function () {
                      var t = ba()
                          .map(function (t) {
                            return (
                              '<option value="' +
                              W(t.key) +
                              '">' +
                              W(t.label) +
                              "</option>"
                            );
                          })
                          .join(""),
                        e = mt({
                          right:
                            '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
                            z("back") +
                            "</a>",
                        });
                      return (
                        (e +=
                          '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                        (e +=
                          '<h1 class="og-h1">خدمات عامة</h1><p class="og-sub">فاتورة أو خدمة حكومية خلصها المحل للعميل.</p>'),
                        (e +=
                          '<form class="og-settings" id="service-op-form">'),
                        (e +=
                          '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="so_svc">' +
                          t +
                          "</select></div>"),
                        (e += Ba("so_ch", "اتعملت من", "fawry")),
                        (e +=
                          '<div class="og-field"><label>اسم العميل (اختياري)</label><input class="og-input" id="so_name" type="text" placeholder="لو حبيت تكتبه"></div>'),
                        (e +=
                          '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="so_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>'),
                        (e +=
                          '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="so_note" placeholder="رقم العداد أو أي تفاصيل"></textarea></div>'),
                        (e += '<div class="og-err" id="so_err" hidden></div>'),
                        (e +=
                          '<button class="og-btn og-btn--primary" type="submit">تسجيل العملية</button>'),
                        e +
                          '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>'
                      );
                    })()
                  : "advance" === a[1]
                    ? (function () {
                        var t = mt({
                          right:
                            '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
                            z("back") +
                            "</a>",
                        });
                        return (
                          (t +=
                            '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                          (t +=
                            '<h1 class="og-h1">تحصيل سلفة</h1><p class="og-sub">فلوس كانت طلعت سلفة ورجعت تاني.</p>'),
                          (t +=
                            '<form class="og-settings" id="advance-op-form">'),
                          (t +=
                            '<div class="og-field"><label>اسم الشخص (اختياري)</label><input class="og-input" id="ad_name" type="text" placeholder="اسم اللي رجّع السلفة"></div>'),
                          (t += Ba("ad_ch", "اتحصلت على إيه", "drawer")),
                          (t +=
                            '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="ad_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>'),
                          (t +=
                            '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="ad_note" placeholder="أي تفاصيل"></textarea></div>'),
                          (t +=
                            '<div class="og-err" id="ad_err" hidden></div>'),
                          (t +=
                            '<button class="og-btn og-btn--primary" type="submit">تسجيل التحصيل</button>'),
                          t +
                            '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>'
                        );
                      })()
                    : "cashout" === a[1]
                      ? (function () {
                          var t = mt({
                            right:
                              '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
                              z("back") +
                              "</a>",
                          });
                          return (
                            (t +=
                              '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                            (t +=
                              '<h1 class="og-h1">الخارج</h1><p class="og-sub">كاش خرج من الدرج. لازم تكتب خرج في إيه.</p>'),
                            (t +=
                              '<form class="og-settings" id="cashout-form">'),
                            (t +=
                              '<div class="og-field"><label>خرج في إيه <span style="color:#C0392B">*</span></label><select class="og-select" id="co_reason">' +
                              qa
                                .map(function (t) {
                                  return (
                                    '<option value="' +
                                    W(t) +
                                    '">' +
                                    W(t) +
                                    "</option>"
                                  );
                                })
                                .join("") +
                              "</select></div>"),
                            (t +=
                              '<div class="og-field"><label>البيان <span style="color:#C0392B">*</span></label><input class="og-input" id="co_note" type="text" placeholder="مثال: عميل بعت ٥٠٠ فودافون كاش واديت له كاش"></div>'),
                            (t +=
                              '<div class="og-field"><label>اسم العميل أو الشخص</label><input class="og-input" id="co_who" type="text" placeholder="اختياري"></div>'),
                            (t += Ba("co_ch", "اتصرف من", "drawer")),
                            (t +=
                              '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="co_amount" type="text" inputmode="decimal" min="0" step="0.5" placeholder="المبلغ بالجنيه"></div>'),
                            (t +=
                              '<div class="og-err" id="co_err" hidden></div>'),
                            (t +=
                              '<button class="og-btn og-btn--primary" type="submit">تسجيل الخارج</button>'),
                            t +
                              '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>'
                          );
                        })()
                      : "vf" === a[1]
                        ? vn()
                        : "fix" === a[1]
                          ? (function (t) {
                              var e = en(t);
                              if (!e) return Mt();
                              var a = mt({
                                right:
                                  '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
                                  z("back") +
                                  "</a>",
                              });
                              return (
                                (a +=
                                  '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                                (a +=
                                  '<h1 class="og-h1">طلب تصحيح</h1><p class="og-sub">' +
                                  W(za(e.type)) +
                                  " · " +
                                  W(e.customer || "") +
                                  " · " +
                                  et(e.amount) +
                                  "</p>"),
                                (a +=
                                  '<form class="og-settings" id="fix-form" data-id="' +
                                  W(e.id) +
                                  '">'),
                                (a +=
                                  '<div class="og-field"><label>التصحيح المطلوب</label><textarea class="og-textarea" id="fx_text" placeholder="مثال: المبلغ الصح ٣٠٠ مش ٣٥٠"></textarea></div>'),
                                (a +=
                                  '<div class="og-err" id="fx_err" hidden></div>'),
                                (a +=
                                  '<button class="og-btn og-btn--primary" type="submit">إرسال الطلب للمدير</button>'),
                                a +
                                  '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>'
                              );
                            })(a[2])
                          : "balances" === a[1]
                            ? pn()
                            : "op-new" === a[1]
                              ? (function () {
                                  var t = cn,
                                    e = mt({
                                      right:
                                        '<a class="og-iconbtn" href="#/staff/ops" aria-label="رجوع">' +
                                        z("back") +
                                        "</a>",
                                    });
                                  ((e +=
                                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                                    (e +=
                                      '<h1 class="og-h1">عملية جديدة</h1><p class="og-sub">اختار النوع، والباقي بيتغيّر لوحده.</p>'),
                                    (e +=
                                      '<div class="og-typechips">' +
                                      un
                                        .map(function (e) {
                                          return (
                                            '<button type="button" class="og-typechip' +
                                            (e.id === t ? " is-on" : "") +
                                            '" data-act="op-type" data-t="' +
                                            e.id +
                                            '">' +
                                            W(e.label) +
                                            "</button>"
                                          );
                                        })
                                        .join("") +
                                      "</div>"),
                                    (e +=
                                      '<div class="og-note">' +
                                      z("info") +
                                      '<span>تحويلات فودافون كاش وإنستاباي (شراء وبيع) بقت في <a href="#/staff/vf">خانة فودافون كاش</a>.</span></div>'),
                                    (e +=
                                      '<form class="og-settings" id="op-new-form" data-type="' +
                                      t +
                                      '">'));
                                  var a = !1;
                                  if ("settle" === t) {
                                    var n = la();
                                    n.length
                                      ? (e +=
                                          '<div class="og-field"><label>الآجل <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_credit">' +
                                          n
                                            .map(function (t) {
                                              return (
                                                '<option value="' +
                                                W(t.id) +
                                                '">' +
                                                W(
                                                  t.id +
                                                    "، " +
                                                    t.customer.name +
                                                    "، متبقي " +
                                                    et(ca(t)),
                                                ) +
                                                "</option>"
                                              );
                                            })
                                            .join("") +
                                          "</select></div>")
                                      : ((a = !0),
                                        (e +=
                                          '<div class="og-empty">' +
                                          z("check") +
                                          "مفيش آجل مفتوح، مفيش حاجة تتسدد.</div>"));
                                  }
                                  return a
                                    ? (e +=
                                        '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form></div></main>')
                                    : (("credit" !== t && "service" !== t) ||
                                        (e +=
                                          '<div class="og-field"><label>الخدمة <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_svc">' +
                                          ba()
                                            .map(function (t) {
                                              return (
                                                '<option value="' +
                                                W(t.key) +
                                                '">' +
                                                W(t.label) +
                                                "</option>"
                                              );
                                            })
                                            .join("") +
                                          "</select></div>"),
                                      (e += Ba(
                                        "nu_ch",
                                        "service" === t
                                          ? "اتعملت من"
                                          : "cashout" === t
                                            ? "اتصرف من"
                                            : "اتحصل على إيه",
                                        "drawer",
                                      )),
                                      "credit" === t
                                        ? ((e +=
                                            '<div class="og-field"><label>اسم العميل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_name" type="text" placeholder="اسم العميل"></div>'),
                                          (e +=
                                            '<div class="og-field"><label>رقم الموبايل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx"></div>'),
                                          (e +=
                                            '<div class="og-field"><label>مين خد الآجل <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_who" type="text" value="' +
                                            W((h() || {}).name || "") +
                                            '"></div>'))
                                        : "cashout" !== t &&
                                          (e +=
                                            '<div class="og-field"><label>اسم العميل (اختياري)</label><input class="og-input" id="nu_name" type="text" placeholder="لو حبيت تكتبه"></div>'),
                                      "cashout" === t
                                        ? ((e +=
                                            '<div class="og-field"><label>خرج في إيه <span style="color:#C0392B">*</span></label><select class="og-select" id="nu_reason">' +
                                            qa
                                              .map(function (t) {
                                                return (
                                                  '<option value="' +
                                                  W(t) +
                                                  '">' +
                                                  W(t) +
                                                  "</option>"
                                                );
                                              })
                                              .join("") +
                                            "</select></div>"),
                                          (e +=
                                            '<div class="og-field"><label>البيان <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_note" type="text" placeholder="مثال: مصروف محل"></div>'))
                                        : ((e +=
                                            '<div class="og-field"><label>المبلغ <span style="color:#C0392B">*</span></label><input class="og-input" id="nu_amount" type="text" inputmode="decimal" placeholder="المبلغ بالجنيه"></div>'),
                                          ("service" !== t &&
                                            "advance" !== t) ||
                                            (e +=
                                              '<div class="og-field"><label>ملاحظات</label><textarea class="og-textarea" id="nu_note" placeholder="تفاصيل إضافية"></textarea></div>')),
                                      (e +=
                                        '<div class="og-err" id="nu_err" hidden></div>'),
                                      (e +=
                                        '<button class="og-btn og-btn--primary" type="submit">تسجيل العملية</button>'),
                                      (e +=
                                        '<a class="og-btn og-btn--ghost" href="#/staff/ops">رجوع</a></form>'),
                                      (e += "</div></main>"));
                                })()
                              : "shift" === a[1]
                                ? dn()
                                : "payments" === a[1]
                                  ? me()
                                  : "orders" === a[1]
                                    ? Gt()
                                    : "ord" === a[1]
                                      ? Lt(a[2])
                                      : (function () {
                                          var t = h() || {},
                                            e = m()
                                              .slice()
                                              .sort(function (t, e) {
                                                return (
                                                  new Date(e.ts) -
                                                  new Date(t.ts)
                                                );
                                              }),
                                            a = e.filter(function (t) {
                                              return "new" === t.status;
                                            }),
                                            n = e.filter(function (t) {
                                              return "done" === t.status;
                                            }),
                                            o = mt({
                                              right:
                                                '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' +
                                                z("user") +
                                                "</button>",
                                            });
                                          ((o +=
                                            '<main class="og-main"><div class="og-wrap">'),
                                            (o +=
                                              '<div class="og-spread"><div><h1 class="og-h1">طلبات العملاء</h1><p class="og-sub">أهلاً ' +
                                              W(t.name || "") +
                                              '، نفّذ الطلب وعلّمه «تم».</p></div><span style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">' +
                                              '<a class="og-btn og-btn--ghost og-btn--sm" href="#/reports">' +
        z("chart") +
        'التقارير</a><a class="og-btn og-btn--ghost og-btn--sm" href="#/manager">' +
                                              z("gear") +
                                              "المدير</a></span></div>"),
                                            (o +=
                                              '<a class="og-newbar' +
                                              (a.length ? " is-on" : "") +
                                              '" href="#/staff/orders"><span class="og-newbar-ic">' +
                                              z("bell") +
                                              '</span><span class="og-newbar-tx"><b>' +
                                              (a.length
                                                ? K(a.length) +
                                                  " طلب جديد مستني"
                                                : "مفيش طلبات جديدة") +
                                              "</b><small>" +
                                              (a.length
                                                ? "افتح الطلبات، أول واحد يفتح الطلب بيبقى باسمه"
                                                : "كل الطلبات المفتوحة على شاشة الطلبات") +
                                              '</small></span><span class="og-newbar-cta">كل الطلبات</span></a>'),
                                            (o +=
                                              '<div class="og-stats" style="grid-template-columns:repeat(3,1fr)"><div class="og-stat"><span>طلبات جديدة</span><b>' +
                                              a.length +
                                              '</b></div><div class="og-stat"><span>قيد التنفيذ</span><b>' +
                                              e.filter(function (t) {
                                                return (
                                                  "inprogress" === t.status
                                                );
                                              }).length +
                                              '</b></div><div class="og-stat"><span>تم تسليمها</span><b>' +
                                              n.length +
                                              "</b></div></div>"));
                                          var i = Ha(La(new Date())),
                                            s = Ua();
                                          if (s) {
                                            var r = Oa("drawer"),
                                              l = ln(s);
                                            o +=
                                              '<div class="og-shift-box"><div class="og-shift-line og-shift-line--tot"><span>إجمالي الدرج دلوقتي <small>(افتتاحي ' +
                                              et(l.open) +
                                              " · داخل " +
                                              et(l.in) +
                                              " · خارج " +
                                              et(l.out) +
                                              ")</small></span><b>" +
                                              et(l.now) +
                                              '</b></div><div class="og-shift-line"><span>كاش الدرج دلوقتي <small>(افتتاحي ' +
                                              et(r.open) +
                                              ")</small></span><b>" +
                                              et(r.now) +
                                              "</b></div>" +
                                              _a()
                                                .filter(function (t) {
                                                  return "wallet" === t.kind;
                                                })
                                                .map(function (t) {
                                                  var e = Oa(t.id),
                                                    a =
                                                      "vf1" === t.id
                                                        ? s.sims && s.sims[0]
                                                        : "vf2" === t.id
                                                          ? s.sims && s.sims[1]
                                                          : "";
                                                  return (
                                                    '<div class="og-shift-line"><span>' +
                                                    W(t.name) +
                                                    (a
                                                      ? ' · <span dir="ltr" data-latin>' +
                                                        W(a) +
                                                        "</span>"
                                                      : "") +
                                                    "</span><b>" +
                                                    et(e.now) +
                                                    "</b></div>"
                                                  );
                                                })
                                                .join("") +
                                              '<a class="og-shift-edit" href="#/staff/shift">تعديل</a></div>';
                                          } else
                                            o +=
                                              '<a class="og-shift-start" href="#/staff/shift"><b>ابدأ ورديتك</b><span>اكتب كاش الدرج ورصيد فودافون كاش قبل ما تبدأ.</span><span class="og-shift-cta">تسجيل الافتتاحي</span></a>';
                                          return (
                                            (o += $e(
                                              "البيع والطلبات",
                                              Ye(
                                                "#/staff/op-new",
                                                "fix",
                                                "عملية جديدة",
                                                "كل العمليات من شاشة واحدة",
                                                !0,
                                              ) +
                                                Ye(
                                                  "#/staff/service",
                                                  "doc",
                                                  "خدمات عامة",
                                                  "فاتورة أو خدمة حكومية",
                                                ) +
                                                Ye(
                                                  "#/staff/vf",
                                                  "sim",
                                                  "فودافون كاش",
                                                  "شراء وبيع · فودافون كاش وإنستاباي",
                                                ) +
                                                Ye(
                                                  "#/staff/credit",
                                                  "book",
                                                  "شحن آجل",
                                                  "طلب آجل باسم اللي خده",
                                                ),
                                            )),
                                            (o += $e(
                                              "الكاش والوردية",
                                              Ye(
                                                "#/staff/cashout",
                                                "wallet",
                                                "مصروفات يومية",
                                                "كاش خرج من الدرج",
                                              ) +
                                                Ye(
                                                  "#/staff/advance",
                                                  "coins",
                                                  "تحصيل سلفة",
                                                  "فلوس رجعت من سلفة",
                                                ) +
                                                Ye(
                                                  "#/staff/settle",
                                                  "receipt",
                                                  "تسجيل سداد",
                                                  la().length + " آجل مفتوح",
                                                ) +
                                                Ye(
                                                  "#/staff/payments",
                                                  "shield",
                                                  "تحويلات العملاء",
                                                  ce().length +
                                                    " بانتظار التأكيد",
                                                ),
                                            )),
                                            (o += $e(
                                              "الخدمات والأرصدة",
                                              Ye(
                                                "#/staff/balances",
                                                "chart",
                                                "أرصدة الخدمات",
                                                "رصيد كل خدمة بعد الحركة",
                                              ),
                                            )),
                                            (o +=
                                              '<a class="og-cash-tile" href="#/staff/ops"><span class="og-cash-tile-top"><b>عمليات الكاش النهاردة</b><span>' +
                                              La(new Date()).length +
                                              ' عملية</span></span><span class="og-cash-tile-nums"><span>داخل <b>' +
                                              et(i.in) +
                                              "</b></span><span>خارج <b>" +
                                              et(i.out) +
                                              "</b></span><span>الصافي <b>" +
                                              et(i.net) +
                                              "</b></span></span></a>"),
                                            e.length
                                              ? ((o +=
                                                  '<div class="og-section-title" style="margin-top:18px"><h2>آخر الطلبات</h2><a class="og-mini-btn" href="#/staff/orders">كل الطلبات</a></div>'),
                                                (o += e
                                                  .slice(0, 5)
                                                  .map(Je)
                                                  .join("")))
                                              : (o +=
                                                  '<div class="og-empty">' +
                                                  z("orders") +
                                                  "مفيش طلبات لسه.<br>أول ما عميل يعمل طلب هتلاقي إشعار فوق على طول.</div>"),
                                            o + "</div></main>"
                                          );
                                        })();
    else if ("customer" === n && "pay" === a[1])
      e = "customer" !== r ? Me("login") : ve();
    else if ("customer" === n && "account" === a[1])
      e = "customer" !== r ? Me("login") : fe();
    else if ("customer" === n) {
      if ("customer" === r) return void (location.hash = "#/");
      e = Me("new" === a[1] ? "new" : "login");
    } else if (o && "customer" === r)
      e =
        "home" === n || "login" === n
          ? Nt(Dn)
          : "cat" === n
            ? (function (t) {
                var e = V(t);
                if (!e) return Mt();
                var a = mt({ back: !0, right: ft() });
                return (
                  (a +=
                    '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                  (a +=
                    '<div class="og-review-head"><span class="og-tile-ic">' +
                    z(e.icon) +
                    '</span><div><h1 class="og-h1">' +
                    W(e.title) +
                    '</h1><p class="og-sub">' +
                    W(e.desc) +
                    "</p></div></div>"),
                  (a +=
                    '<div class="og-list">' +
                    e.services
                      .map(function (t) {
                        return t.soon
                          ? '<div class="og-item" style="opacity:.55;cursor:default"><span class="og-item-ic">' +
                              z(t.icon || e.icon) +
                              '</span><span class="og-item-txt"><b>' +
                              W(t.name) +
                              '</b></span><span class="og-pill og-pill--new">قريبًا</span></div>'
                          : '<a class="og-item" href="#/svc/' +
                              e.id +
                              "/" +
                              t.id +
                              '">' +
                              (t.img
                                ? '<span class="og-item-ic og-item-ic--logo"><img src="' +
                                  t.img +
                                  '" alt="' +
                                  W(t.name) +
                                  '"></span>'
                                : '<span class="og-item-ic">' +
                                  z(t.icon || e.icon) +
                                  "</span>") +
                              '<span class="og-item-txt"><b>' +
                              W(t.name) +
                              "</b></span>" +
                              z("chevron", "og-chev") +
                              "</a>";
                      })
                      .join("") +
                    "</div>"),
                  "store" === e.id &&
                    (a +=
                      '<div class="og-banner" style="margin-top:14px">' +
                      z("info") +
                      "<div>" +
                      W(u().storeNote) +
                      "</div></div>"),
                  a + "</div></main>"
                );
              })(a[1])
            : "svc" === n
              ? At(a[1], a[2])
              : "review" === n
                ? (function () {
                    var t = s(i, null);
                    if (!t || !t.catId)
                      return (
                        mt({ back: !0 }) +
                        '<main class="og-main"><div class="og-wrap og-wrap--narrow"><div class="og-empty">مفيش طلب في النص. <a href="#/">اختار خدمة</a></div></div></main>'
                      );
                    var e = qt(t.catId, t.svcId, t.values),
                      a = u(),
                      n = h() || { name: "", phone: "" },
                      o = mt({ back: !0 });
                    return (
                      (o +=
                        '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                      (o +=
                        '<h1 class="og-h1">مراجعة الطلب</h1><p class="og-sub">اتأكد من البيانات قبل الإرسال.</p>'),
                      (o +=
                        '<div class="og-card og-pad" style="margin-top:16px">'),
                      (o +=
                        '<div class="og-review-head"><span class="og-tile-ic">' +
                        z(e.icon) +
                        '</span><div><b style="font-size:15px">' +
                        W(e.serviceName) +
                        '</b><div class="og-small og-muted">' +
                        W(e.catTitle) +
                        "</div></div></div>"),
                      (o += '<dl class="og-rows">'),
                      (o +=
                        '<div class="og-rowline"><dt>العميل</dt><dd>' +
                        W(n.name || "-") +
                        "</dd></div>"),
                      (o +=
                        '<div class="og-rowline"><dt>رقم الموبايل</dt><dd dir="ltr" data-latin>' +
                        W(n.phone || "-") +
                        "</dd></div>"),
                      e.rows.forEach(function (t) {
                        o +=
                          '<div class="og-rowline"><dt>' +
                          W(t.label) +
                          "</dt><dd>" +
                          W(t.value) +
                          "</dd></div>";
                      }),
                      (o += "</dl>"),
                      null != e.total
                        ? (e.commission > 0 &&
                            (o +=
                              '<div class="og-rowline"><dt>العمولة</dt><dd>' +
                              et(e.commission) +
                              "</dd></div>"),
                          (o +=
                            '<div class="og-total"><span>الإجمالي المطلوب</span><b>' +
                            et(e.total) +
                            "</b></div>"))
                        : (o +=
                            '<div class="og-note">' +
                            z("info") +
                            "<span>المبلغ هيتحدد من المحل ويتبعتلك على واتساب قبل التنفيذ.</span></div>"),
                      (o += "</div>"),
                      (o +=
                        '<div class="og-note">' +
                        z("bell") +
                        "<span>الطلب بيروح للمحل جوه الأبليكيشن على طول، وكل الموظفين والمدير بيشوفوه في نفس اللحظة. تقدر تتابع حالته من «طلباتي».</span></div>"),
                      !1 !== u().waOrders &&
                        vt() &&
                        (o +=
                          '<div class="og-note">' +
                          z("wa") +
                          "<span>الواتساب شغال كاحتياطي: الرسالة هتفتح كمان في واتساب " +
                          W(a.brand) +
                          " عشان تبعتها.</span></div>"),
                      (o +=
                        '<div class="og-cta-bar"><button class="og-btn og-btn--primary" data-act="confirm">' +
                        z("check") +
                        'تأكيد الطلب</button><button class="og-btn og-btn--ghost" data-act="edit" style="margin-top:8px">تعديل البيانات</button></div>'),
                      (o += "</div></main>")
                    );
                  })()
                : "done" === n
                  ? (function (t) {
                      for (var e = m(), a = null, n = 0; n < e.length; n++)
                        e[n].id === t && (a = e[n]);
                      if (!a) return Mt();
                      var o = !1 !== u().waOrders && vt(),
                        i = mt({ right: ft() });
                      return (
                        (i +=
                          '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                        (i +=
                          '<div class="og-card og-done"><div class="og-done-ic">' +
                          z("check") +
                          '</div><h1 class="og-h1">الطلب وصل للمحل</h1><p class="og-sub">الطلب ظهر عند الموظفين والمدير على طول. تقدر تتابع حالته من «طلباتي».</p><div class="og-code">' +
                          at(a.id) +
                          "</div>" +
                          (o
                            ? '<div style="margin-top:18px"><a class="og-btn og-btn--wa" href="' +
                              W(gt(ct(a))) +
                              '" target="_blank" rel="noopener">' +
                              z("wa") +
                              "إرسال نسخة على واتساب</a></div>"
                            : "") +
                          '<div style="margin-top:8px"><a class="og-btn og-btn--primary" href="#/orders">تابع طلبك في «طلباتي»</a></div><div style="margin-top:8px"><a class="og-btn og-btn--ghost" href="#/">العودة للرئيسية</a></div></div>'),
                        i + "</div></main>"
                      );
                    })(a[1])
                  : "orders" === n
                    ? a[1]
                      ? (function (t) {
                          for (var e = null, a = T(), n = 0; n < a.length; n++)
                            ((a[n].docId || a[n].id) !== t && a[n].id !== t) ||
                              (e = a[n]);
                          var o = mt({ right: ft() });
                          if (
                            ((o +=
                              '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                            !e)
                          )
                            return (
                              o +
                              '<div class="og-empty">الطلب مش موجود. <a href="#/orders">ارجع لطلباتي</a></div></div></main>'
                            );
                          var i = Tt(e.status);
                          return (
                            (o +=
                              '<h1 class="og-h1">' +
                              W(e.serviceName) +
                              "</h1>"),
                            (o +=
                              '<p class="og-sub">' +
                              W(e.catTitle) +
                              " · " +
                              at(e.id) +
                              "</p>"),
                            (o +=
                              '<div class="og-card og-pad" style="margin-top:14px"><div class="og-spread"><span class="og-small og-muted">حالة الطلب</span><span class="og-pill og-pill--' +
                              i.cls +
                              '">' +
                              i.label +
                              "</span></div>" +
                              ("inprogress" === e.status
                                ? '<div class="og-small og-live" style="margin-top:10px">' +
                                  z("bolt") +
                                  "الموظف " +
                                  W(e.takenByName || "") +
                                  " بيشتغل على طلبك دلوقتي.</div>"
                                : "") +
                              ("done" === e.status
                                ? '<div class="og-small og-live" style="margin-top:10px">' +
                                  z("check") +
                                  "الطلب اتسلّم" +
                                  (e.doneByName
                                    ? " — " + W(e.doneByName)
                                    : "") +
                                  ".</div>"
                                : "") +
                              '<dl class="og-rows" style="margin-top:12px">' +
                              (e.fields || [])
                                .map(function (t) {
                                  return (
                                    '<div class="og-rowline"><dt>' +
                                    W(t.label) +
                                    "</dt><dd>" +
                                    W(t.value) +
                                    "</dd></div>"
                                  );
                                })
                                .join("") +
                              '<div class="og-rowline"><dt>التاريخ</dt><dd>' +
                              st(e.ts) +
                              "</dd></div></dl>" +
                              (null != e.total && e.total > 0
                                ? '<div class="og-total"><span>الإجمالي</span><b>' +
                                  et(e.total) +
                                  "</b></div>"
                                : "") +
                              "</div>"),
                            (o +=
                              '<a class="og-btn og-btn--ghost" href="#/orders" style="margin-top:12px">رجوع لطلباتي</a>'),
                            o + "</div></main>"
                          );
                        })(a[1])
                      : (function () {
                          var t = T(),
                            e = mt({ back: !0 });
                          return (
                            (e +=
                              '<main class="og-main"><div class="og-wrap og-wrap--narrow">'),
                            (e +=
                              '<h1 class="og-h1">طلباتي</h1><p class="og-sub">حالة طلباتك بتتحدّث لحظة بلحظة من المحل.</p>'),
                            t.length
                              ? (e +=
                                  '<div class="og-list" style="margin-top:16px">' +
                                  t
                                    .map(function (t) {
                                      var e = Tt(t.status);
                                      return (
                                        '<a class="og-order og-order-link" href="#/orders/' +
                                        W(t.docId || t.id) +
                                        '"><div class="og-order-top"><b>' +
                                        W(t.serviceName) +
                                        '</b><span class="og-pill og-pill--' +
                                        e.cls +
                                        '">' +
                                        e.label +
                                        '</span></div><div class="og-small">' +
                                        W(t.catTitle) +
                                        " · " +
                                        at(t.id) +
                                        '</div><div class="og-spread" style="margin-top:8px"><span class="og-small og-muted">' +
                                        st(t.ts) +
                                        '</span><b style="font-size:14px">' +
                                        (null != t.total
                                          ? et(t.total)
                                          : "حسب المحل") +
                                        "</b></div>" +
                                        ("inprogress" === t.status
                                          ? '<div class="og-small og-live">' +
                                            z("bolt") +
                                            "المحل بيشتغل على طلبك دلوقتي</div>"
                                          : "") +
                                        "</a>"
                                      );
                                    })
                                    .join("") +
                                  "</div>")
                              : (e +=
                                  '<div class="og-empty" style="margin-top:24px">' +
                                  z("orders") +
                                  'مفيش طلبات لسه.<br><a href="#/" style="color:#021E18;font-weight:700">اختار خدمة وابدأ</a></div>'),
                            e + (ht() + "</div></main>")
                          );
                        })()
                    : Mt();
    else {
      if ("staff" === r) return void (location.hash = "#/staff");
      if ("manager" === r) return void (location.hash = "#/manager");
      e = (function () {
        var e = mt({});
        return (
          (e +=
            '<main class="og-main og-main--gate"><div class="og-wrap og-wrap--narrow">'),
          (e += '<div class="og-gate">'),
          (e +=
            '<img class="og-gate-logo" src="' +
            W(t.logo || "./icons/logo-icon.png") +
            '" alt="' +
            W(u().brand) +
            '">'),
          (e +=
            '<b class="og-gate-name">' +
            W(u().brand) +
            '</b><span class="og-gate-sub">' +
            W(u().tagline || "خدمات الدفع والشحن") +
            "</span>"),
          (e +=
            '<div class="og-doors"><a class="og-door" href="#/staff"><span class="og-door-ic">' +
            z("staff") +
            '</span><b>موظف</b><span class="og-door-d">يستقبل الطلبات وينفّذها</span></a><a class="og-door" href="#/customer"><span class="og-door-ic">' +
            z("customer") +
            '</span><b>عميل</b><span class="og-door-d">يطلب ويتابع حسابه</span></a><a class="og-door" href="#/manager"><span class="og-door-ic">' +
            z("manager") +
            '</span><b>المدير</b><span class="og-door-d">متابعة الحسابات والإعدادات</span></a></div>'),
          (e +=
            '<div class="og-featbar"><div>' +
            z("phone") +
            "<b>شحن رصيد</b><span>كل الشبكات</span></div><div>" +
            z("receipt") +
            "<b>فواتير</b><span>كهربا وغاز ومياه</span></div><div>" +
            z("transfer") +
            "<b>تحويل فلوس</b><span>محافظ وبنوك</span></div><div>" +
            z("bag") +
            "<b>أجهزة</b><span>كيبورد وماوس وشواحن</span></div></div>"),
          St() ||
            (e +=
              '<button class="og-install" data-act="install" type="button">' +
              z("install") +
              "<div><b>ثبّت التطبيق على الجهاز</b><span>" +
              (Ot
                ? "دوس هنا وهيتثبت على طول، ويفتح في نافذة لوحده من غير شريط عنوان."
                : "دوس هنا وهنقولك الخطوة الأخيرة في المتصفح.") +
              "</span></div></button>"),
          e + "</div></div></main>"
        );
      })();
    }
    qn.innerHTML = e;
    try {
      c();
    } catch (t) {}
    try {
      !(function (t) {
        if (t) {
          for (
            var e,
              a = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 },
              n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, null),
              o = [];
            (e = n.nextNode());
          )
            o.push(e);
          (o.forEach(function (t) {
            var e = t.parentNode;
            if (
              e &&
              !a[e.nodeName] &&
              (!e.closest || !e.closest("[data-latin]"))
            ) {
              var n = t.nodeValue,
                o = n;
              (o = (o = (o = o.replace(
                /([0-9]),(?=[0-9]{3}(?![0-9]))/g,
                "$1,",
              )).replace(
                /([\u0660-\u0669]),(?=[\u0660-\u0669]{3}(?![\u0660-\u0669]))/g,
                "$1,",
              )).replace(/[0-9]/g, function (t) {
                return t;
              })) !== n && (t.nodeValue = o);
            }
          }),
            Array.prototype.forEach.call(
              t.querySelectorAll(
                'input[inputmode="decimal"],input[inputmode="numeric"]',
              ),
              function (t) {
                "tel" !== t.type &&
                  "date" !== t.type &&
                  (t.value && (t.value = K(t.value)),
                  t.placeholder && (t.placeholder = K(t.placeholder)));
              },
            ));
        }
      })(qn);
    } catch (t) {}
    try {
      (Mn(), jn());
      var l = document.getElementById("og-quran-bar");
      l &&
        document.documentElement.style.setProperty(
          "--qbar-h",
          l.offsetHeight + "px",
        );
    } catch (t) {}
    try {
      var d = qn.querySelector(".og-typechip.is-on");
      d &&
        d.scrollIntoView &&
        d.scrollIntoView({ block: "nearest", inline: "center" });
    } catch (t) {}
    try {
      an() && ae();
    } catch (t) {}
    document.querySelector(".og-wheel") && xt();
    var p = document.getElementById("q");
    if (p && Dn) {
      p.focus();
      try {
        p.setSelectionRange(Dn.length, Dn.length);
      } catch (t) {}
    }
    var g = document.getElementById("aq");
    if (g && Xe.q) {
      g.focus();
      try {
        g.setSelectionRange(Xe.q.length, Xe.q.length);
      } catch (t) {}
    }
  }
  function Ln(t, e) {
    var a,
      n = jt(t, e);
    if (Object.keys(n.errors).length)
      return (
        (function (t) {
          for (
            var e = document.querySelectorAll("[data-err]"), a = 0;
            a < e.length;
            a++
          )
            ((e[a].hidden = !0), (e[a].textContent = ""));
          for (
            var n = document.querySelectorAll(
                ".og-input, .og-select, .og-textarea",
              ),
              o = 0;
            o < n.length;
            o++
          )
            n[o].classList.remove("is-err");
          var i = null;
          (Object.keys(t).forEach(function (e) {
            var a = document.querySelector('[data-err="' + e + '"]');
            a && ((a.textContent = t[e]), (a.hidden = !1));
            var n = document.getElementById("f_" + e);
            n && (n.classList.add("is-err"), i || (i = n));
          }),
            i && i.focus && i.focus());
        })(n.errors),
        void rt("فيه بيانات ناقصة")
      );
    ((a = { catId: t, svcId: e, values: n.values }),
      r(i, a),
      (location.hash = "#/review"));
  }
  function Hn() {
    var t = new Date();
    return (
      "OG-" +
      String(t.getFullYear()).slice(2) +
      nt(t.getMonth() + 1) +
      nt(t.getDate()) +
      "-" +
      nt(t.getHours()) +
      nt(t.getMinutes()) +
      nt(t.getSeconds())
    );
  }
  function zn() {
    var t = s(i, null);
    if (t && t.catId) {
      var e = qt(t.catId, t.svcId, t.values),
        a = h(),
        n = m(),
        o = !1 !== u().waOrders && vt(),
        l = {
          id: Hn(),
          ts: dt(),
          customer: { name: a.name, phone: a.phone },
          catId: e.catId,
          catTitle: e.catTitle,
          serviceId: e.serviceId,
          serviceName: e.serviceName,
          fields: e.rows
            .filter(function (t) {
              return !t.strong;
            })
            .map(function (t) {
              return { label: t.label, value: t.value };
            }),
          note: e.note || "",
          amount: e.amount,
          commission: e.commission,
          total: e.total,
          status: "new",
          waMode: o ? "whatsapp" : "app",
        };
      if (
        (n.unshift(l),
        f(n),
        (function (o1) {
          try {
            window.OG_SHEET && window.OG_SHEET.order && window.OG_SHEET.order({
              ts: o1.ts, id: o1.id, customer: (o1.customer || {}).name || "", phone: (o1.customer || {}).phone || "",
              service: o1.serviceName || "", amount: o1.total || o1.amount || 0, status: "جديد",
              device: devName(), staff: ((h() || {}).name || "")
            });
          } catch (e) {}
        })(l),
        (function (t) {
          window.OGCloud &&
            window.OGCloud.addOrder &&
            (function e(a) {
              var n;
              try {
                n = window.OGCloud.addOrder(t);
              } catch (t) {
                n = Promise.reject(t);
              }
              n &&
                n.then &&
                n
                  .then(function () {})
                  .catch(function () {
                    a < 3
                      ? setTimeout(function () {
                          e(a + 1);
                        }, 1200 * a)
                      : rt(
                          "الطلب محفوظ على جهازك، وهنحاول نبعته للمحل تاني أول ما النت يرجع",
                        );
                  });
            })(1);
        })(l),
        r(i, null),
        o)
      ) {
        var d = gt(ct(l));
        try {
          window.open(d, "_blank");
        } catch (t) {}
      }
      location.hash = "#/done/" + l.id;
    } else rt("مفيش طلب");
  }
  (document.addEventListener("input", function (t) {
    if (t.target && "qs" === t.target.id) {
      var e = (t.target.value || "").trim(),
        a = e.replace(/[٠-٩]/g, function (t) {
          return String(Z.indexOf(t));
        });
      Array.prototype.forEach.call(
        document.querySelectorAll(".og-qrow"),
        function (t) {
          var n = t.innerText;
          t.style.display =
            !e || n.indexOf(e) >= 0 || n.indexOf(a) >= 0 ? "" : "none";
        },
      );
    } else {
      var n = t.target;
      if (
        n &&
        n.matches &&
        n.matches(
          'input[inputmode="decimal"], input[inputmode="numeric"].og-input',
        ) &&
        "tel" !== n.type
      ) {
        var o = n.selectionStart,
          i = n.value,
          s = i.replace(/[0-9]/g, function (t) {
            return t;
          });
        if (s !== i) {
          n.value = s;
          try {
            n.setSelectionRange(o, o);
          } catch (t) {}
        }
      }
    }
  }),
    document.addEventListener("input", function (t) {
      if (t.target && "nu_amount" === t.target.id) {
        var e = document.getElementById("nu_wallet"),
          a = e ? Ea(e.value) : null,
          n = a ? Number(a.pct || 0) : 0,
          o = document.getElementById("nu_fee");
        n > 0 &&
          o &&
          !o.dataset.touched &&
          (o.value = K(Math.round(tt("nu_amount") * n) / 100));
      }
      if (
        t.target &&
        ("nu_amount" === t.target.id || "nu_fee" === t.target.id)
      ) {
        var i = tt("nu_amount"),
          s = tt("nu_fee"),
          r = document.getElementById("nu_calc"),
          l = document.getElementById("op-new-form");
        if (r && l) {
          var d = "vfbuy" === l.getAttribute("data-type"),
            c = Math.max(0, d ? i - s : i + s);
          r.textContent =
            "النقدي: " +
            et(c) +
            (s
              ? d
                ? " (تحويل " + et(i) + " − عمولة " + et(s) + ")"
                : " (تحويل " + et(i) + " + عمولة " + et(s) + ")"
              : "");
        }
      }
      if (t.target && "vf_amount" === t.target.id) {
        var u = document.getElementById("vf_sim"),
          p = u ? Ea(u.value) : null,
          g = p ? Number(p.pct || 0) : 0,
          v = p ? Number(p.fee || 0) : 0,
          m = document.getElementById("vf_fee");
        m &&
          !m.dataset.touched &&
          (v > 0
            ? (m.value = K(v))
            : g > 0 && (m.value = K(Math.round(tt("vf_amount") * g) / 100)));
      }
      if (
        t.target &&
        ("vf_amount" === t.target.id || "vf_fee" === t.target.id)
      ) {
        var f = tt("vf_amount"),
          h = tt("vf_fee"),
          b = document.getElementById("vf_calc"),
          y = document.getElementById("vf-form"),
          w = !y || "buy" === y.getAttribute("data-d"),
          _ = w ? f : -f,
          x = w ? -(f - h) : f + h;
        b &&
          (b.textContent =
            "المحفظة " +
            (_ >= 0 ? "+" : "−") +
            et(Math.abs(_)) +
            " · الدرج " +
            (x >= 0 ? "+" : "−") +
            et(Math.abs(x)) +
            (h ? " (العمولة " + et(h) + " بتفضل في الدرج)" : ""));
      }
    }),
    document.addEventListener("change", function (t) {
      if (t.target && "st_adhan" === t.target.id)
        return (
          (e = { on: !!t.target.checked }),
          r(Ft, Object.assign(Yt(), e)),
          void rt(t.target.checked ? "الأذان شغال" : "الأذان مقفول")
        );
      var e;
      if (
        (t.target &&
          "vf_fee" === t.target.id &&
          (t.target.dataset.touched = "1"),
        t.target &&
          "nu_fee" === t.target.id &&
          (t.target.dataset.touched = "1"),
        t.target && "vf_dir" === t.target.id)
      ) {
        var a = tt("vf_amount"),
          n = tt("vf_fee"),
          o = document.getElementById("vf_calc"),
          i = "recv" === t.target.value;
        o &&
          (o.textContent =
            "النقدي: " +
            et(Math.max(0, i ? a - n : a + n)) +
            (n
              ? i
                ? " (تحويل " + et(a) + " − عمولة " + et(n) + ")"
                : " (تحويل " + et(a) + " + عمولة " + et(n) + ")"
              : ""));
      }
    }),
    document.addEventListener("click", function (t) {
      var rb = t.target.closest ? t.target.closest('[data-act="rep-print"],[data-act="rep-csv"],[data-act="rep-drawer-csv"]') : null;
      if (rb) {
        t.preventDefault();
        var rd = reportData(REP_DAY || todayKey());
        try {
          window.OGCloud && window.OGCloud.saveReport && window.OGCloud.saveReport(rd.day, rd);
        } catch (e) {}
        if ("rep-print" === rb.getAttribute("data-act")) repPrint(rd);
        else if ("rep-drawer-csv" === rb.getAttribute("data-act")) drawerCsv(rd);
        else repCsv(rd);
        return;
      }
      var e = t.target.closest("[data-seg] button");
      if (e) {
        var a = e.parentElement,
          n = a.parentElement.querySelector('input[type="hidden"]');
        return (
          Array.prototype.forEach.call(
            a.querySelectorAll("button"),
            function (t) {
              t.classList.remove("is-on");
            },
          ),
          e.classList.add("is-on"),
          void (n && (n.value = e.getAttribute("data-val")))
        );
      }
      var o = t.target.closest(
        '[data-act="adhan-test"],[data-act="adhan-play"],[data-act="adhan-stop"],[data-act="adhan-close"]',
      );
      if (o) {
        var l = o.getAttribute("data-act");
        if ("adhan-test" === l || "adhan-play" === l)
          te(Xt() ? Xt().name : "تجربة");
        else if ("adhan-stop" === l) {
          var d = document.getElementById("og-adhan-audio");
          (d && d.pause(), Qt());
        } else Qt();
      } else {
        var c = t.target.closest('[data-act="pay-method"]');
        if (c) return ((ge.method = c.getAttribute("data-m")), void Gn());
        if (t.target.closest('[data-act="pay-sent"]')) {
          var u = le(),
            p = ge.claim && ge.claim.id;
          return (
            u.forEach(function (t) {
              t.id === p && (t.sentAt = dt());
            }),
            de(u),
            rt("وصل للمحل، الحالة: بانتظار التأكيد"),
            (ge.step = 1),
            (ge.claim = null),
            (location.hash = "#/customer/account"),
            void Gn()
          );
        }
        var g = t.target.closest('[data-act="claim-ok"],[data-act="claim-no"]');
        if (g) {
          var v = le(),
            y = g.getAttribute("data-id"),
            w = null;
          if (
            (v.forEach(function (t) {
              t.id === y && (w = t);
            }),
            !w)
          )
            return;
          var _ = w.status;
          if (
            ((w.status =
              "claim-ok" === g.getAttribute("data-act")
                ? "confirmed"
                : "rejected"),
            (w.confirmedAt = dt()),
            (w.confirmedBy = (h() || {}).name || ""),
            de(v),
            "confirmed" === w.status)
          ) {
            var x = X(w.phone || ""),
              E = Number(w.amount || 0),
              k = m(),
              I = k
                .filter(function (t) {
                  return (
                    !1 === t.paid &&
                    !t.settledAt &&
                    X((t.customer || {}).phone || "") === x &&
                    ca(t) > 0.01
                  );
                })
                .sort(function (t, e) {
                  return new Date(t.ts) - new Date(e.ts);
                });
            (I.forEach(function (t) {
              if (!(E <= 0.01)) {
                var e = ca(t),
                  a = Math.min(e, E);
                ((t.payments = (t.payments || []).concat([
                  {
                    amount: a,
                    ts: dt(),
                    by: (h() || {}).name || "",
                    claim: w.ref || w.id,
                  },
                ])),
                  (E = Math.round(100 * (E - a)) / 100),
                  ca(t) <= 0.01 && (t.settledAt = dt()));
              }
            }),
              f(k));
          }
          return (
            Ka({
              action: "تأكيد تحويل",
              target: w.ref || w.id,
              before: _,
              after: w.status,
            }),
            rt(
              "confirmed" === w.status ? "اتأكد الاستلام" : "اتسجل إنه مش وصل",
            ),
            void Gn()
          );
        }
        var amDel = t.target.closest('[data-act="amana-del"]');
        if (amDel) {
          if (!an()) return rt("المسح للمدير بس");
          if (!window.confirm("مسح الأمانة نهائي؟")) return;
          var amDelId = amDel.getAttribute("data-id"),
            amKeep = amanaList().filter(function (x) { return String(x.id) !== String(amDelId); });
          return (amanaSave(amKeep), rt("اتمسحت"), void Gn());
        }
        var catBtn = t.target.closest('[data-act="cat-save"],[data-act="cat-hide"],[data-act="cat-del"]');
        if (catBtn) {
          if (!an()) return;
          var catAct = catBtn.getAttribute("data-act"),
            catI = Number(catBtn.getAttribute("data-i")),
            catL = catItems(),
            catIt = catL[catI];
          if (!catIt) return;
          if ("cat-save" === catAct) {
            var cnEl = document.getElementById("cn_" + catI),
              cpEl = document.getElementById("cp_" + catI);
            (cnEl && (catIt.name = (cnEl.value || "").trim() || catIt.name),
              cpEl && (catIt.price = Q((cpEl.value || "").trim()) || 0));
          } else if ("cat-hide" === catAct) catIt.hidden = !catIt.hidden;
          else if ("cat-del" === catAct) {
            if (!window.confirm("مسح المنتج نهائي؟")) return;
            catL.splice(catI, 1);
          }
          return (catSave(catL), syncCustomCatalog(), rt("اتحفظ"), void Gn());
        }
        var B = t.target.closest('[data-act="paynum-add"]');
        if (B) {
          if (!an()) return;
          var C = B.getAttribute("data-kind"),
            N = document.getElementById("pn_new_" + C),
            O = document.getElementById("pl_new_" + C),
            S = document.getElementById("pd_new_" + C),
            A = document.getElementById("pe_new_" + C),
            M = X(N ? N.value : "");
          if (!pt(ut(M))) return void rt("رقم غير صحيح");
          var j = ie();
          return (
            (j[C] = (j[C] || []).concat([
              {
                n: M,
                label: (O && O.value) || "",
                device: (S && S.value) || "",
                emp: (A && A.value) || "",
                on: !0,
              },
            ])),
            se(j),
            Ka({
              action: "أرقام السداد",
              target: pe(C),
              before: "—",
              after: "إضافة " + M,
            }),
            rt("اتضاف"),
            void Gn()
          );
        }
        var q = t.target.closest('[data-act="paynum-del"]');
        if (q) {
          if (!an()) return;
          var D = q.getAttribute("data-kind"),
            T = Number(q.getAttribute("data-i")),
            G = ie(),
            L = (G[D] || []).slice(),
            H = L.splice(T, 1)[0];
          return (
            (G[D] = L),
            se(G),
            Ka({
              action: "أرقام السداد",
              target: pe(D),
              before: (H && H.n) || "—",
              after: "حذف",
            }),
            rt("اتحذف"),
            void Gn()
          );
        }
        var z = t.target.closest('[data-act="dispute-new"]');
        if (z) {
          var F = document.getElementById("df_" + z.getAttribute("data-id"));
          if (F) {
            F.hidden = !1;
            var P = F.querySelector("input");
            P && P.focus();
          }
        } else {
          var R = t.target.closest(
            '[data-act="dispute-done"],[data-act="dispute-reject"]',
          );
          if (R) {
            if (!an()) return;
            var V = pa(),
              U = R.getAttribute("data-id"),
              Y = null;
            if (
              (V.forEach(function (t) {
                t.id === U && (Y = t);
              }),
              !Y)
            )
              return;
            var $ = Y.status;
            return (
              (Y.status =
                "dispute-done" === R.getAttribute("data-act")
                  ? "done"
                  : "reject"),
              (Y.resolvedAt = dt()),
              (Y.resolvedBy = (h() || {}).name || ""),
              ga(V),
              Ka({
                action: "اعتراض",
                target: Y.orderId,
                before: $,
                after: Y.status,
              }),
              rt("done" === Y.status ? "الاعتراض اتحل" : "الاعتراض اترفض"),
              void Gn()
            );
          }
          var W = t.target.closest('[data-act="oc-more"]');
          if (W) {
            var J = W.closest(".og-oc"),
              Z = J && J.querySelector(".og-oc-more");
            Z &&
              ((Z.hidden = !Z.hidden),
              (W.textContent = Z.hidden ? "التفاصيل" : "إخفاء"));
          } else {
            var Q = t.target.closest('[data-act="emp-rename"]');
            if (Q) {
              if (!an()) return;
              var tt = Q.getAttribute("data-code"),
                at = Q.getAttribute("data-idx"),
                nt = document.getElementById("en_" + at),
                ot = nt ? (nt.value || "").trim() : "";
              if (ot.length < 2) return void rt("اكتب اسم الموظف");
              var st = ze(),
                lt = "";
              return (
                st.forEach(function (t) {
                  t.code === tt && ((lt = t.name || ""), (t.name = ot));
                }),
                Fe(st),
                Ka({
                  action: "edit",
                  label: "اسم موظف (كود " + tt + ")",
                  before: lt || "—",
                  after: ot,
                }),
                rt("اسم الموظف اتعدل"),
                void Gn()
              );
            }
            var ct = t.target.closest('[data-act="op-type"]');
            if (ct) return ((cn = ct.getAttribute("data-t")), void Gn());
            if (t.target.closest('[data-act="ch-add"]')) {
              var gt = (document.getElementById("ch_new").value || "").trim();
              if (gt.length < 2) return void rt("اكتب اسم الخدمة");
              var vt = document.getElementById("ch_new_kind").value,
                mt = _a(),
                ft = "c" + Date.now().toString(36);
              return (
                mt.push({ id: ft, name: gt, kind: vt, pct: 0 }),
                xa(mt),
                Ka({
                  action: "add",
                  label: "خدمة جديدة: " + gt,
                  before: "—",
                  after: gt,
                }),
                rt("الخدمة اتضافت"),
                void Gn()
              );
            }
            var ht,
              bt,
              yt = t.target.closest('[data-act="ch-del"]');
            if (yt) {
              if (!an()) return;
              var wt = yt.getAttribute("data-id"),
                _t = Ea(wt);
              if (!_t) return;
              if (!window.confirm("حذف الخدمة «" + _t.name + "»؟")) return;
              return (
                xa(
                  _a().filter(function (t) {
                    return t.id !== wt;
                  }),
                ),
                Ka({
                  action: "delete",
                  label: "حذف خدمة: " + _t.name,
                  before: _t.name,
                  after: "محذوفة",
                }),
                rt("الخدمة اتحذفت"),
                void Gn()
              );
            }
            if (t.target.closest('[data-act="q-toggle"]'))
              return (An(), void (location.hash.indexOf("quran") >= 0 && Gn()));
            if (t.target.closest('[data-act="q-next"]'))
              return (
                (ht = yn()),
                (bt = (Number(ht.surah) || 1) + 1) > 114 && (bt = 1),
                On(bt, 1, !0),
                void (location.hash.indexOf("quran") >= 0 && Gn())
              );
            var xt = t.target.closest('[data-act="q-pick"]');
            if (xt)
              return (
                (function (t, e) {
                  On(t, 1, e);
                })(Number(xt.getAttribute("data-n")), !0),
                void Gn()
              );
            var Et = t.target.closest('[data-act="op-edit"]');
            if (Et)
              location.hash = "#/manager/op/" + Et.getAttribute("data-id");
            else {
              var kt = t.target.closest('[data-act="op-del"]');
              if (kt) {
                if (!an()) return;
                var It = en((U = kt.getAttribute("data-id")));
                if (!It) return;
                if (!window.confirm("حذف العملية نهائي؟")) return;
                return (
                  Ta(
                    Da().filter(function (t) {
                      return t.id !== U;
                    }),
                  ),
                  Ka({
                    action: "delete",
                    opId: U,
                    label: nn(It),
                    before: et(It.amount),
                    after: "محذوفة",
                  }),
                  rt("العملية اتحذفت"),
                  void Gn()
                );
              }
              var Bt = t.target.closest('[data-act="op-fix"]');
              if (Bt)
                location.hash = "#/staff/fix/" + Bt.getAttribute("data-id");
              else {
                var Ct = t.target.closest('[data-act="corr-done"]');
                if (Ct) {
                  u = Qa();
                  for (var Nt = 0; Nt < u.length; Nt++)
                    u[Nt].id === Ct.getAttribute("data-id") &&
                      (u[Nt].status = "done");
                  return (tn(u), void Gn());
                }
                var St = t.target.closest('[data-act="emp-toggle"]');
                if (St) {
                  for (
                    var At = St.getAttribute("data-code"), Mt = ze(), jt = 0;
                    jt < Mt.length;
                    jt++
                  )
                    String(Mt[jt].code) === String(At) &&
                      (Mt[jt].active = !1 === Mt[jt].active);
                  return (Fe(Mt), void Gn());
                }
                if (t.target.closest('[data-act="install"]'))
                  !(function () {
                    if (Ot) {
                      var t = Ot;
                      return (
                        (Ot = null),
                        t.prompt(),
                        void (
                          t.userChoice &&
                          t.userChoice.then &&
                          t.userChoice.then(function () {
                            try {
                              Gn();
                            } catch (t) {}
                          })
                        )
                      );
                    }
                    var e = navigator.userAgent || "",
                      a = /Edg\//.test(e);
                    rt(
                      /iPad|iPhone|iPod/.test(e)
                        ? "من سفاري: زرار المشاركة تحت، بعدين «إضافة إلى الشاشة الرئيسية»."
                        : a
                          ? "من إيدج: زرار «…» فوق على اليمين، بعدين «Apps» وبعدها «Install this site as an app»."
                          : "من كروم: أيقونة التثبيت اللي جنب العنوان فوق (شكل شاشة صغيرة)، أو من القائمة «⋮» اختار «تثبيت التطبيق».",
                      6500,
                    );
                  })();
                else {
                  var qt = t.target.closest("[data-chips] button");
                  if (qt) {
                    var Tt = qt.parentElement.getAttribute("data-chips"),
                      Gt = document.getElementById("f_" + Tt);
                    return (
                      Array.prototype.forEach.call(
                        qt.parentElement.querySelectorAll("button"),
                        function (t) {
                          t.classList.remove("is-on");
                        },
                      ),
                      qt.classList.add("is-on"),
                      void (
                        Gt &&
                        ((Gt.value = qt.getAttribute("data-val")),
                        Gt.classList.remove("is-err"))
                      )
                    );
                  }
                  var Lt = t.target.closest("[data-act]");
                  if (Lt) {
                    var Ht = Lt.getAttribute("data-act");
                    if ("back" !== Ht) {
                      if ("vf-method" === Ht)
                        return (
                          (gn.method = Lt.getAttribute("data-m")),
                          void Gn()
                        );
                      if ("vf-dir" === Ht)
                        return (
                          (gn.dir = Lt.getAttribute("data-d")),
                          void Gn()
                        );
                      if ("to-review" !== Ht)
                        if ("edit" !== Ht)
                          if ("confirm" !== Ht) {
                            if ("filter" === Ht)
                              return (
                                (Xe.filter = Lt.getAttribute("data-val")),
                                void Gn()
                              );
                            if ("oboard-filter" === Ht)
                              return (
                                (Dt = Lt.getAttribute("data-val")),
                                void Gn()
                              );
                            if ("link-code" === Ht) {
                              var zt = Lt.getAttribute("data-phone"),
                                Ft = document.getElementById("lk_code"),
                                Pt = document.getElementById("lk_code_manual"),
                                Rt = Ee(
                                  ((Pt && Pt.value) || "").trim() ||
                                    (Ft ? Ft.value : ""),
                                );
                              if (!Rt) return void rt("اختار كود أو اكتبه");
                              var Vt = he(),
                                Ut = null;
                              if (
                                (Vt.forEach(function (t) {
                                  String(X(t.phone)) === String(X(zt)) &&
                                    (Ut = t);
                                }),
                                !Ut)
                              )
                                return void rt("العميل مش موجود");
                              var Yt = ke(Ut.code || "");
                              ((Ut.code = Rt),
                                (Ut.linked = !0),
                                (Ut.linkedAt = dt()),
                                be(Vt));
                              var $t = Yt ? Se(Yt, Rt) : 0;
                              return (
                                Ae(Yt, Rt),
                                to(),
                                Ka({
                                  action: "ربط كود",
                                  target: X(zt),
                                  before: Yt || "—",
                                  after: Rt,
                                }),
                                rt(
                                  "اتربط على " +
                                    Rt +
                                    ($t ? " واتنقل " + K($t) + " سجل" : ""),
                                ),
                                void Gn()
                              );
                            }
                            if ("merge-codes" === Ht) {
                              var Wt = document.getElementById("mg_to"),
                                Jt = document.getElementById("mg_from"),
                                Zt = ke(Wt ? Wt.value : ""),
                                Kt = ke(Jt ? Jt.value : "");
                              if (!Zt || !Kt || Zt === Kt)
                                return void rt("اختار كودين مختلفين");
                              var ee = Se(Kt, Zt);
                              return (
                                Ae(Kt, Zt),
                                to(),
                                Ka({
                                  action: "دمج أكواد",
                                  target: Kt,
                                  before: Kt,
                                  after: Zt,
                                }),
                                rt(
                                  "اتدمج " +
                                    Kt +
                                    " في " +
                                    Zt +
                                    " (" +
                                    K(ee) +
                                    " سجل)",
                                ),
                                void Gn()
                              );
                            }
                            if ("ostatus" === Ht) {
                              var ae = Lt.getAttribute("data-doc"),
                                oe = Lt.getAttribute("data-val"),
                                re = null;
                              if (
                                (m().forEach(function (t) {
                                  t.docId === ae && (re = t);
                                }),
                                (function (t, e) {
                                  if (
                                    window.OGCloud &&
                                    window.OGCloud.setOrderStatus
                                  ) {
                                    var a = h() || {};
                                    window.OGCloud.setOrderStatus(t, e, {
                                      name: a.name || "",
                                      code: a.code || "",
                                    }).catch(function () {});
                                  }
                                })(ae, oe),
                                "done" === oe && re)
                              ) {
                                var ce = re.id;
                                Da().some(function (t) {
                                  return t.orderId === ce;
                                })
                                  ? rt(
                                      "العملية مسجلة قبل كده على الطلب ده، مش هتتكرر",
                                    )
                                  : Ga({
                                      type: "credit",
                                      customer:
                                        (re.customer || {}).name || "عميل",
                                      phone: (re.customer || {}).phone || "",
                                      service: re.serviceName || "",
                                      catTitle: re.catTitle || "",
                                      amount: Number(
                                        null != re.total
                                          ? re.total
                                          : re.amount || 0,
                                      ),
                                      commission: Number(re.commission || 0),
                                      note: "تنفيذ طلب " + ce,
                                      orderId: ce,
                                      dir: "none",
                                    });
                              }
                              return (
                                rt(
                                  "done" === oe
                                    ? "تم تسليم الطلب"
                                    : "cancel" === oe
                                      ? "الطلب اتلغى"
                                      : "new" === oe
                                        ? "الطلب رجع جديد"
                                        : "الطلب بقى قيد التنفيذ",
                                ),
                                void Gn()
                              );
                            }
                            if ("status" === Ht) {
                              ft = Lt.getAttribute("data-id");
                              var ue = Lt.getAttribute("data-val"),
                                ve = (h() || {}).name || "",
                                me = null;
                              if (
                                (f(
                                  (st = m().map(function (t) {
                                    return (
                                      t.id === ft &&
                                        ((t.status = ue),
                                        "done" === ue &&
                                          ((t.executedBy = ve),
                                          (t.executedAt = dt())),
                                        (me = t)),
                                      t
                                    );
                                  })),
                                ),
                                "done" === ue && me)
                              )
                                Da().some(function (t) {
                                  return t.orderId === ft;
                                })
                                  ? rt(
                                      "العملية مسجلة قبل كده على الطلب ده، مش هتتكرر",
                                    )
                                  : Ga({
                                      type: "credit",
                                      customer:
                                        (me.customer || {}).name || "عميل",
                                      phone: (me.customer || {}).phone || "",
                                      service: me.serviceName || "",
                                      catTitle: me.catTitle || "",
                                      amount: Number(
                                        null != me.total
                                          ? me.total
                                          : me.amount || 0,
                                      ),
                                      commission: Number(me.commission || 0),
                                      note: "تنفيذ طلب " + ft,
                                      orderId: ft,
                                      dir: "none",
                                    });
                              return (
                                rt(
                                  "done" === ue
                                    ? "تم تعليم الطلب كمنفّذ"
                                    : "cancel" === ue
                                      ? "الطلب اتلغى"
                                      : "الطلب رجع جديد",
                                ),
                                void Gn()
                              );
                            }
                            if ("confirm-handover" === Ht) {
                              var fe = Lt.getAttribute("data-id");
                              ve = (h() || {}).name || "";
                              return (
                                na(
                                  aa().map(function (t) {
                                    return (
                                      t.id === fe &&
                                        ((t.status = "confirmed"),
                                        (t.confirmedBy = ve),
                                        (t.confirmedAt = dt())),
                                      t
                                    );
                                  }),
                                ),
                                rt(
                                  "تم تأكيد الاستلام، العهدة بقت على مسؤوليتك",
                                ),
                                void Gn()
                              );
                            }
                            if ("export-excel" !== Ht) {
                              if ("reset-step2" === Ht)
                                return void (an() ? ((Pn = 2), Gn()) : rt("إعادة التهيئة للمدير بس"));
                              if ("reset-cancel" === Ht)
                                return (
                                  (Pn = 1),
                                  (location.hash = "#/"),
                                  void Gn()
                                );
                              if ("reset-do" !== Ht) {
                                if ("logout" === Ht) {
                                  if ((b(null), window.OGCloud))
                                    try {
                                      window.OGCloud.signOut();
                                    } catch (t) {}
                                  return (
                                    (Xe = { filter: "all", q: "" }),
                                    (location.hash = "#/login"),
                                    void Gn()
                                  );
                                }
                              } else if (!an()) rt("إعادة التهيئة للمدير بس");
                              else
                                !(function () {
                                  var t = document.getElementById("rst_word");
                                  if (
                                    "تصفير" !==
                                    (t ? String(t.value || "").trim() : "")
                                  ) {
                                    var e = document.getElementById("err_rst");
                                    return (
                                      e &&
                                        ((e.hidden = !1),
                                        (e.textContent =
                                          "اكتب كلمة التأكيد زي ما هي: تصفير")),
                                      void (
                                        t &&
                                        (t.classList.add("is-err"), t.focus())
                                      )
                                    );
                                  }
                                  var a = h() || {},
                                    n = Yn();
                                  (Ta([]),
                                    f([]),
                                    r(ne, []),
                                    r("og_shifts_v1", {}));
                                  var o = {
                                    id: "R-" + Date.now(),
                                    ts: dt(),
                                    by: a.name || "المدير",
                                    code: a.code || "",
                                    role: a.role || "manager",
                                    removedOps: n.ops,
                                    removedOrders: n.orders,
                                    drawerBefore: n.drawer,
                                    walletsBefore: n.wallets,
                                  };
                                  try {
                                    window.OG_SHEET &&
                                      window.OG_SHEET.reset &&
                                      window.OG_SHEET.reset(o);
                                  } catch (t) {}
                                  "manager" !== a.role &&
                                    (function (t) {
                                      var e = Rn(),
                                        a = Object.assign(
                                          {
                                            id:
                                              "N-" +
                                              Date.now() +
                                              "-" +
                                              Math.floor(
                                                900 * Math.random() + 100,
                                              ),
                                            ts: dt(),
                                            read: !1,
                                          },
                                          t || {},
                                        );
                                      (e.unshift(a), Vn(e));
                                    })({
                                      title:
                                        "الموظف " +
                                        (a.name || "") +
                                        " عمل إعادة تهيئة",
                                      body:
                                        "التاريخ والوقت: " +
                                        Un(o.ts) +
                                        " · رقم الموظف: " +
                                        (a.code || "—") +
                                        " · اتشال " +
                                        K(n.ops) +
                                        " عملية و" +
                                        K(n.orders) +
                                        " طلب.",
                                      kind: "reset",
                                      by: a.name || "",
                                      code: a.code || "",
                                      at: o.ts,
                                    });
                                  ((Pn = 1),
                                    rt("تمت إعادة التهيئة، كل الأرصدة بقت صفر"),
                                    (location.hash = "#/"),
                                    Gn());
                                })();
                            } else
                              !(function () {
                                var t = [];
                                (t.push([
                                  "النوع",
                                  "المعرف",
                                  "التاريخ",
                                  "العميل",
                                  "الموبايل",
                                  "الخدمة",
                                  "المبلغ",
                                  "العمولة",
                                  "الإجمالي",
                                  "الحالة",
                                  "الموظف",
                                  "ملاحظات",
                                ]),
                                  m().forEach(function (e) {
                                    t.push([
                                      "طلب",
                                      e.id,
                                      it(e.ts),
                                      (e.customer || {}).name || "",
                                      (e.customer || {}).phone || "",
                                      e.serviceName || "",
                                      e.amount || 0,
                                      e.commission || 0,
                                      e.total || 0,
                                      "done" === e.status
                                        ? "منفذ"
                                        : "cancel" === e.status
                                          ? "ملغي"
                                          : "جديد",
                                      e.executedBy || "",
                                      e.note || "",
                                    ]);
                                  }),
                                  Da().forEach(function (e) {
                                    t.push([
                                      "عملية كاش",
                                      e.id,
                                      it(e.ts),
                                      e.customer || "",
                                      e.phone || "",
                                      e.service || "",
                                      e.amount || 0,
                                      e.commission || 0,
                                      e.amount || 0,
                                      (ja[e.type] || {}).label || e.type,
                                      e.employee || "",
                                      e.note || "",
                                    ]);
                                  }));
                                var e =
                                    "\ufeff" +
                                    t
                                      .map(function (t) {
                                        return t.map(Ze).join(",");
                                      })
                                      .join("\r\n"),
                                  a = new Blob([e], {
                                    type: "text/csv;charset=utf-8;",
                                  }),
                                  n = new Date(),
                                  o =
                                    "omar-group-" +
                                    n.getFullYear() +
                                    "-" +
                                    ("0" + (n.getMonth() + 1)).slice(-2) +
                                    "-" +
                                    ("0" + n.getDate()).slice(-2) +
                                    ".csv";
                                if (
                                  window.navigator &&
                                  window.navigator.msSaveBlob
                                )
                                  window.navigator.msSaveBlob(a, o);
                                else {
                                  var i = URL.createObjectURL(a),
                                    s = document.createElement("a");
                                  ((s.href = i),
                                    (s.download = o),
                                    document.body.appendChild(s),
                                    s.click(),
                                    document.body.removeChild(s),
                                    setTimeout(function () {
                                      URL.revokeObjectURL(i);
                                    }, 4e3));
                                }
                                rt(
                                  "تم تصدير " +
                                    (t.length - 1) +
                                    " سطر لملف Excel",
                                );
                              })();
                          } else zn();
                        else {
                          var ye = s(i, null);
                          location.hash = ye
                            ? "#/svc/" + ye.catId + "/" + ye.svcId
                            : "#/";
                        }
                      else
                        Ln(
                          Lt.getAttribute("data-cat"),
                          Lt.getAttribute("data-svc"),
                        );
                    } else
                      history.length > 1
                        ? history.back()
                        : (location.hash = "#/");
                  }
                }
              }
            }
          }
        }
      }
    }),
    document.addEventListener("submit", function (t) {
      var a = t.target;
      if ((t.preventDefault(), a.id && 0 === a.id.indexOf("df_"))) {
        var n = a.getAttribute("data-order"),
          o = a.querySelector('input[name="note"]'),
          i = o ? (o.value || "").trim() : "";
        if (i.length < 3) return void rt("اكتب سبب الاعتراض");
        var s = null;
        if (
          (m().forEach(function (t) {
            t.id === n && (s = t);
          }),
          !s)
        )
          return void rt("العملية مش موجودة");
        if (va(n)) return void rt("الاعتراض اتبعت قبل كده");
        var l = pa();
        return (
          l.unshift({
            id: "D-" + (1001 + l.length),
            orderId: n,
            phone: (s.customer || {}).phone || "",
            name: (s.customer || {}).name || "",
            amount: null != s.amount ? s.amount : s.total,
            note: i,
            ts: dt(),
            status: "open",
            by: (h() || {}).name || "",
          }),
          ga(l),
          rt("وصل اعتراضك للمحل"),
          void Gn()
        );
      }
      if ("pay-form" === a.id) {
        var d = document.getElementById("pay_err"),
          c = (document.getElementById("pay_name").value || "").trim(),
          g = X(document.getElementById("pay_phone").value || ""),
          v = tt("pay_amount"),
          y = function (t) {
            ((d.textContent = t), (d.hidden = !1));
          };
        if (c.length < 2) return void y("اكتب اسمك");
        if (!lt(g)) return void y("رقم الموبايل مش صح");
        if (!v || v <= 0) return void y("اكتب المبلغ اللي هتحوّله");
        var w = {
          id: "C-" + (1001 + le().length),
          name: c,
          phone: g,
          amount: v,
          method: ge.method,
          ref: ue(),
          ts: dt(),
          status: "pending",
        };
        return (
          (Ha = le()).unshift(w),
          de(Ha),
          (ge.step = 2),
          (ge.claim = w),
          void Gn()
        );
      }
      if (a.id && 0 === a.id.indexOf("paynum_")) {
        if (!an()) return;
        var _ = a.getAttribute("data-kind"),
          x = ie(),
          E = (x[_] || [])
            .map(function (t) {
              return t.n;
            })
            .join(", "),
          k = [];
        return (
          (x[_] || []).forEach(function (t, e) {
            var a = document.querySelector('[data-pn="' + _ + "|" + e + '"]'),
              n = document.querySelector('[data-pl="' + _ + "|" + e + '"]'),
              o = document.querySelector('[data-pon="' + _ + "|" + e + '"]'),
              i = document.querySelector('[data-pd="' + _ + "|" + e + '"]'),
              s = document.querySelector('[data-pe="' + _ + "|" + e + '"]');
            k.push({
              n: J(a ? a.value : t.n),
              label: (n ? n.value : t.label) || "",
              device: (i ? i.value : t.device) || "",
              emp: (s ? s.value : t.emp) || "",
              on: !(!o || !o.checked),
            });
          }),
          (x[_] = k),
          se(x),
          Ka({
            action: "أرقام السداد",
            target: pe(_),
            before: E,
            after: k
              .map(function (t) {
                return t.n;
              })
              .join(", "),
          }),
          rt("اتحفظ"),
          void Gn()
        );
      }
      if ("debt-add" === a.id) {
        var C = (document.getElementById("db_name").value || "").trim(),
          N = (document.getElementById("db_code").value || "").trim(),
          O = J(document.getElementById("db_phone").value || ""),
          S = tt("db_amount"),
          A = document.getElementById("db_date").value || dt().slice(0, 10),
          KD = (document.getElementById("db_kind") || {}).value === "loan" ? "loan" : "debt",
          M = (document.getElementById("db_note").value || "").trim(),
          j = document.getElementById("err_debt"),
          q = function (t) {
            ((j.textContent = t), (j.hidden = !1));
          };
        if (!C) return q("اكتب اسم العميل");
        if (!N) return q("اكتب كود العميل");
        if (!S || S <= 0) return q("اكتب مبلغ صحيح");
        var D = {
            id: "D-" + Date.now(),
            ts: dt(),
            kind: KD,
            name: C,
            code: N,
            phone: O,
            amount: S,
            date: A,
            note: M,
            payments: [],
          },
          T = Wn();
        (T.unshift(D), Jn(T));
        try {
          window.OG_SHEET && window.OG_SHEET.debt && window.OG_SHEET.debt(D);
        } catch (io) {}
        return (
          to(),
          Ka({
            action: "مديونيات",
            target: N,
            before: "—",
            after: "مديونية " + et(S) + " — " + C,
          }),
          rt("debt" === KD ? "اتسجلت المديونية" : "اتسجلت السلفة"),
          void Gn()
        );
      }
      if (a.getAttribute && a.getAttribute("data-debt-code")) {
        var G = a.getAttribute("data-debt-code"),
          L = a.querySelector("[data-dp-amount]"),
          H = a.querySelector("[data-dp-method]"),
          z = Number(String((L || {}).value || "").replace(/[^0-9.]/g, ""));
        if (!z || z <= 0) return void rt("اكتب مبلغ السداد");
        for (
          var F = (H || {}).value || "drawer", R = Wn(), V = null, U = 0;
          U < R.length;
          U++
        )
          if (String(R[U].code) === String(G) && Zn(R[U]) > 0.01) {
            V = R[U];
            break;
          }
        if (!V) return void rt("مفيش مديونية مفتوحة للكود ده");
        if (z > Zn(V) + 0.01)
          return void rt("المبلغ أكبر من المتبقي (" + et(Zn(V)) + ")");
        var Y = h() || {};
        ((V.payments = V.payments || []),
          V.payments.push({
            ts: dt(),
            amount: z,
            method: F,
            by: Y.name || "المدير",
          }),
          Jn(R),
          ("loan" === V.kind ? null : Ga({
            type: "settle",
            customer: V.name || "",
            phone: V.phone || "",
            service: "سداد مديونية",
            amount: z,
            channel: F,
            note: "مديونية كود " + V.code,
          })));
        try {
          window.OG_SHEET &&
            window.OG_SHEET.debtPayment &&
            window.OG_SHEET.debtPayment({
              id: "DP-" + Date.now(),
              debtId: V.id,
              code: V.code,
              name: V.name,
              phone: V.phone || "",
              amount: z,
              method: F,
              ts: dt(),
              by: Y.name || "المدير",
            });
        } catch (so) {}
        return (
          to(),
          Ka({
            action: "مديونيات",
            target: V.code,
            before: "متبقي " + et(Zn(V) + z),
            after: "سداد " + et(z),
          }),
          rt("اتسجل السداد، " + et(z)),
          void Gn()
        );
      }
      if ("cust-form" === a.id) {
        var $ = a.getAttribute("data-mode"),
          W = document.getElementById("err_cust"),
          Z = X(document.getElementById("cu_phone").value || ""),
          at = document.getElementById("cu_pass").value || "",
          nt = function (t) {
            ((W.textContent = t), (W.hidden = !1));
          };
        if (!lt(Z)) return void nt("اكتب رقم موبايل مصري صح، مثال 01012345678");
        if ("new" === $) {
          var ot = (document.getElementById("cu_name").value || "").trim(),
            it = document.getElementById("cu_pass2").value || "";
          return ot
            ? at.length < 6
              ? void nt("الباسورد لازم ٦ حروف أو أرقام على الأقل")
              : at !== it
                ? void nt("الباسوردين مش زي بعض")
                : ye(Z)
                  ? ((_e = Z),
                    (location.hash = "#/customer"),
                    Gn(),
                    void rt(
                      "الرقم ده متسجل عندنا — اكتب باسوردك وهتدخل على حسابك ومديونيتك",
                    ))
                  : void Le(at, (mt = Ge())).then(function (t) {
                      var e,
                        a = he(),
                        n = Ce(Z) || Ne(ot),
                        o =
                          n ||
                          ((e = 100),
                          Be()
                            .concat(
                              he().map(function (t) {
                                return t.code || "";
                              }),
                            )
                            .forEach(function (t) {
                              var a = parseInt(
                                Ee(t).replace(/[^0-9]/g, ""),
                                10,
                              );
                              !isNaN(a) &&
                                a >= 101 &&
                                a <= 199 &&
                                (e = Math.max(e, a));
                            }),
                          "OG_0" + (e + 1));
                      if (
                        (a.push({
                          phone: Z,
                          name: ot,
                          salt: mt,
                          hash: t,
                          ts: dt(),
                          code: o,
                          linked: !!n,
                          linkedAt: dt(),
                        }),
                        be(a),
                        b({ role: "customer", name: ot, phone: Z }),
                        window.OGCloud && window.OGCloud.ensureCustomer)
                      )
                        try {
                          window.OGCloud.ensureCustomer(ot, Z);
                        } catch (t) {}
                      (yt(),
                        rt(
                          n
                            ? "أهلاً " + ot + " — حسابك مربوط بكود " + o
                            : "أهلاً " + ot + " — كودك " + o,
                        ),
                        (location.hash = "#/"),
                        Gn());
                    })
            : void nt("اكتب اسمك");
        }
        var st = ye(Z);
        return st
          ? void Le(at, st.salt).then(function (t) {
              if (t === st.hash) {
                if (
                  (b({ role: "customer", name: st.name, phone: st.phone }),
                  window.OGCloud && window.OGCloud.ensureCustomer)
                )
                  try {
                    window.OGCloud.ensureCustomer(st.name, st.phone);
                  } catch (t) {}
                (yt(), rt("أهلاً " + st.name), (location.hash = "#/"), Gn());
              } else nt("الرقم أو الباسورد مش مظبوط");
            })
          : void nt("الرقم أو الباسورد مش مظبوط");
      }
      if ("mgr-form" === a.id) {
        var ct = De(),
          gt = He(document.getElementById("mgr_code").value),
          vt = document.getElementById("err_mgr"),
          pwM = (document.getElementById("mgr_pass") || {}).value || "",
          badM = function () {
            ((vt.textContent = "الكود أو الباسورد مش مظبوط"), (vt.hidden = !1));
          },
          enterM = function () {
            var c = De();
            if (gt !== He(c.managerCode))
              return c.managerCode
                ? badM()
                : ((je = gt), (location.hash = "#/manager/setpass"), void Gn());
            if (!c.managerHash)
              return ((je = gt), (location.hash = "#/manager/setpass"), void Gn());
            Le(pwM, c.managerSalt).then(function (t) {
              if (t !== c.managerHash) return badM();
              ((je = null),
                b({ role: "manager", name: "المدير", phone: "" }),
                B("manager"),
                yt(),
                (Xe = { filter: "all", q: "" }),
                (location.hash = "#/manager"),
                Gn());
            });
          };
        if (!window.OGCloud || !window.OGCloud.shopSignIn) return void enterM();
        ((vt.textContent = "بنجهّز الدخول…"), (vt.hidden = !1));
        return void window.OGCloud.shopSignIn("manager")
          .then(function () {
            var pull = window.OGCloud.pullShopStaff
              ? window.OGCloud.pullShopStaff()
              : window.OGCloud.pullStaff().then(function (l) {
                  return { employees: l || [] };
                });
            return pull.then(function (d) {
              (PeDoc(d), (vt.hidden = !0), enterM());
            });
          })
          .catch(function () {
            ((vt.hidden = !0), enterM());
          });
      }
      if ("sp-form" === a.id) {
        var mt,
          ft = document.getElementById("sp_1").value || "",
          ht =
            ((it = document.getElementById("sp_2").value || ""),
            document.getElementById("err_sp"));
        return ft.length < 6
          ? ((ht.textContent = "الباسورد لازم ٦ حروف أو أرقام على الأقل"),
            void (ht.hidden = !1))
          : ft !== it
            ? ((ht.textContent = "الباسوردين مش زي بعض"), void (ht.hidden = !1))
            : void Le(ft, (mt = Ge())).then(function (t) {
                (Te({
                  managerHash: t,
                  managerSalt: mt,
                  managerCode: je || De().managerCode,
                }),
                  (je = null),
                  b({ role: "manager", name: "المدير", phone: "" }),
                  Fe(ze()),
                  B("manager"),
                  yt(),
                  (Xe = { filter: "all", q: "" }),
                  (location.hash = "#/manager"),
                  rt("الباسورد اتحفظ"),
                  Gn());
              });
      }
      if ("setup-form" === a.id) {
      var suErr = document.getElementById("err_setup"),
        suBad = function (m) { suErr && ((suErr.textContent = m), (suErr.hidden = !1)); },
        suBrand = (document.getElementById("su_brand").value || "").trim(),
        suWa = ut(document.getElementById("su_wa").value || ""),
        suLogo = (document.getElementById("su_logo").value || "").trim(),
        suCode = He(document.getElementById("su_code").value),
        suPass = document.getElementById("su_pass").value || "";
      if (suBrand.length < 2) return void suBad("اكتب اسم المحل");
      if (!pt(suWa)) return void suBad("رقم الواتساب ناقص أو مش مظبوط");
      if (suCode.length < 4) return void suBad("كود المدير لازم ٤ أرقام على الأقل");
      if (suPass.length < 6) return void suBad("باسورد المدير لازم ٦ حروف أو أرقام على الأقل");
      var suSalt = Ge();
      return void Le(suPass, suSalt).then(function (h) {
        (p({ brand: suBrand, whatsapp: suWa, logo: suLogo || u().logo }),
          Te({ managerCode: suCode, managerHash: h, managerSalt: suSalt }),
          Fe(ze()),
          b({ role: "manager", name: "المدير", phone: "" }));
        try {
          window.OGCloud && window.OGCloud.shopSignIn && window.OGCloud.shopSignIn("manager").then(function () {
            try { window.OGCloud.push({ settings: cleanSettings(s("og_settings_v1", {})) }); } catch (e) {}
          });
        } catch (e) {}
        (B("manager"), yt(), (Xe = { filter: "all", q: "" }), (location.hash = "#/manager"), rt("المحل اتهيّأ"), Gn());
      });
    }
    if (f.id === "rep-form") {
      var rdEl = document.getElementById("rep_day"),
        dvEl = document.getElementById("rep_dev"),
        rdv = rdEl ? (rdEl.value || "") : "";
      if (dvEl) setDevName((dvEl.value || "").trim() || "جهاز المحل");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(rdv)) return void rt("اختار يوم صحيح");
      location.hash = "#/reports/" + rdv;
      return void Gn();
    }
    if ("mgr-code-form" === a.id) {
        var mcEl = document.getElementById("mc_code"),
          mcVal = He(mcEl ? mcEl.value : ""),
          mcErr = document.getElementById("err_mc"),
          showMc = function (m) {
            mcErr && ((mcErr.textContent = m), (mcErr.hidden = !1));
          };
        if (mcVal.length < 4) return void showMc("اكتب ٤ أرقام على الأقل");
        if (Re(mcVal)) return void showMc("الكود ده مستخدم لموظف — اختار كود تاني");
        return (
          Te({ managerCode: mcVal }),
          Fe(ze()),
          mcErr && (mcErr.hidden = !0),
          rt("كود المدير اتغيّر"),
          void Gn()
        );
      }
      if ("emp-form" !== a.id)
        if ("emp-add" !== a.id) {
          var bt = t.target.closest("form[data-emp]");
          if (bt) {
            t.preventDefault();
            var wt = bt.getAttribute("data-emp"),
              _t = bt.querySelector("input"),
              xt = (_t && _t.value) || "";
            if (xt.length < 6)
              return void rt("الباسورد لازم ٦ حروف أو أرقام على الأقل");
            for (var Et = ze(), kt = null, It = 0; It < Et.length; It++)
              String(Et[It].code) === String(wt) && (kt = Et[It]);
            if (!kt) return;
            var Bt = Ge();
            Le(xt, Bt).then(function (t) {
              ((kt.salt = Bt),
                (kt.hash = t),
                Fe(Et),
                _t && (_t.value = ""),
                rt("باسورد الكود " + wt + " اتغيّر"));
            });
          } else {
            if ("amana-search" === a.id) {
              OG_AQ = (document.getElementById("aq").value || "").trim();
              return void Gn();
            }
            if ("amana-add" === a.id) {
              var amName = (document.getElementById("am_name").value || "").trim(),
                amPhone = J(document.getElementById("am_phone").value || ""),
                amType = (document.getElementById("am_type") || {}).value || "كهرباء",
                amRef = (document.getElementById("am_ref").value || "").trim(),
                amNote = (document.getElementById("am_note").value || "").trim(),
                amErrEl = document.getElementById("err_amana"),
                amErr = function (t) { amErrEl && ((amErrEl.textContent = t), (amErrEl.hidden = !1)); };
              if (!amName) return void amErr("اكتب اسم العميل");
              if (!amRef) return void amErr("اكتب رقم الاشتراك أو العداد");
              var amRec = { id: "A-" + Date.now(), ts: dt(), name: amName, phone: amPhone, type: amType, ref: amRef,
                note: amNote, payments: [], by: (h() || {}).name || "" },
                amAll = amanaList();
              return (amAll.unshift(amRec), amanaSave(amAll),
                Ka({ action: "أمانات", target: amRef, before: "—", after: amType + " — " + amName }),
                rt("اتحفظت الأمانة"), void Gn());
            }
            if (a.getAttribute && a.getAttribute("data-amana-id")) {
              var amId = a.getAttribute("data-amana-id"),
                amInp = a.querySelector("[data-ap-amount]"),
                amVal = Number(String((amInp || {}).value || "").replace(/[^0-9.]/g, ""));
              if (!amVal || amVal <= 0) return void rt("اكتب مبلغ الدفع");
              var amList = amanaList(), amHit = null;
              amList.forEach(function (x) { if (String(x.id) === String(amId)) amHit = x; });
              if (!amHit) return void rt("الأمانة مش موجودة");
              return ((amHit.payments = amHit.payments || []),
                amHit.payments.push({ ts: dt(), amount: amVal, by: (h() || {}).name || "" }),
                amanaSave(amList), rt("اتسجل الدفع " + et(amVal)), void Gn());
            }
            if ("money-search" === a.id) {
              OG_MQ = (document.getElementById("mq").value || "").trim();
              return void Gn();
            }
            if ("money-add" === a.id) {
              var mKind = (document.getElementById("m_kind") || {}).value === "loan" ? "loan" : "debt",
                mName = (document.getElementById("m_name").value || "").trim(),
                mCode = (document.getElementById("m_code").value || "").trim(),
                mPhone = J(document.getElementById("m_phone").value || ""),
                mAmt = tt("m_amount"),
                mDate = document.getElementById("m_date").value || dt().slice(0, 10),
                mNote = (document.getElementById("m_note").value || "").trim(),
                mErrEl = document.getElementById("err_money"),
                mErr = function (t) { mErrEl && ((mErrEl.textContent = t), (mErrEl.hidden = !1)); };
              if (!mName) return void mErr("اكتب اسم العميل");
              if (!mAmt || mAmt <= 0) return void mErr("اكتب مبلغ صحيح");
              var mRec2 = { id: "D-" + Date.now(), ts: dt(), kind: mKind, name: mName, code: mCode || "بدون كود",
                phone: mPhone, amount: mAmt, date: mDate, note: mNote, payments: [], by: (h() || {}).name || "" },
                mAll = Wn();
              return (mAll.unshift(mRec2), Jn(mAll), to(),
                Ka({ action: "مديونيات", target: mRec2.code, before: "—", after: (mKind === "loan" ? "سلفة " : "مديونية ") + et(mAmt) + " — " + mName }),
                rt(mKind === "loan" ? "اتسجلت السلفة" : "اتسجلت المديونية"), void Gn());
            }
            if ("cat-add" === a.id) {
              var caN = (document.getElementById("ca_name").value || "").trim(),
                caP = Q((document.getElementById("ca_price").value || "").trim()),
                caC = (document.getElementById("ca_cat") || {}).value || "store",
                caNew = (document.getElementById("ca_newcat").value || "").trim(),
                caErr = document.getElementById("err_cat"),
                caBad = function (m) { caErr && ((caErr.textContent = m), (caErr.hidden = !1)); };
              if (!an()) return void caBad("الإضافة للمدير بس");
              if (caN.length < 2) return void caBad("اكتب اسم المنتج");
              var caCatId = "__new" === caC ? "cat" + Date.now() : caC,
                caCatTitle = "__new" === caC ? (caNew || "منتجات المحل") : ((V(caC) || {}).title || "منتجات المحل"),
                caList = catItems();
              return (caList.push({ id: "c" + Date.now(), catId: caCatId, catTitle: caCatTitle, name: caN, price: caP > 0 ? caP : 0, hidden: !1, at: dt() }),
                catSave(caList), syncCustomCatalog(), rt("المنتج اتضاف وبيتزامن على كل الأجهزة"), void Gn());
            }
            if ("mgr-pass-form" === a.id) {
              var mOld = document.getElementById("mp_old").value || "",
                mNew = document.getElementById("mp_1").value || "",
                mNew2 = document.getElementById("mp_2").value || "",
                mErr = document.getElementById("err_mp"),
                mBad = function (m) { mErr && ((mErr.textContent = m), (mErr.hidden = !1)); };
              if (!an()) return void mBad("التغيير للمدير بس");
              if (mNew.length < 6) return void mBad("الباسورد الجديد لازم ٦ حروف أو أرقام على الأقل");
              if (mNew !== mNew2) return void mBad("الباسوردين الجداد مش زي بعض");
              var mRec = De();
              return void Le(mOld, mRec.managerSalt || "").then(function (mh) {
                if (mh !== mRec.managerHash) return void mBad("الباسورد الحالي مش مظبوط");
                var mSalt = Ge();
                Le(mNew, mSalt).then(function (nh) {
                  (Te({ managerCode: mRec.managerCode, managerHash: nh, managerSalt: mSalt }),
                    Fe(ze()),
                    rt("باسورد المدير اتغيّر"),
                    Gn());
                });
              });
            }
            if ("set-form" === a.id) {
              var Ct = document.getElementById("st_wa").value || "",
                Nt = ut(Ct),
                Ot = document.getElementById("err_wa");
              if (Ct.trim() && !pt(Nt))
                return void (
                  Ot &&
                  ((Ot.textContent =
                    "رقم الواتساب ناقص. اكتبه محلي (01227372220) أو دولي (201227372220)."),
                  (Ot.hidden = !1))
                );
              Ot && (Ot.hidden = !0);
              var St = (document.getElementById("st_presets").value || "")
                  .replace(/[\u066C\u060C]/g, ",")
                  .split(",")
                  .map(function (t) {
                    return Number(Q(String(t).trim()));
                  })
                  .filter(function (t) {
                    return t > 0;
                  }),
                At = document.getElementById("st_waorders"),
                Mt = {
                  waOrders: At ? !!At.checked : !1 !== u().waOrders,
                  whatsapp: Nt,
                  commissionPercent: tt("st_pct"),
                  commissionFixed: tt("st_fixed"),
                  rechargePresets: St.length ? St : e.rechargePresets,
                  storeNote:
                    document.getElementById("st_store").value || e.storeNote,
                },
                jt = _a().map(function (t) {
                  var e = document.getElementById("ch_name_" + t.id),
                    a = document.getElementById("ch_pct_" + t.id),
                    n = e ? (e.value || "").trim() : t.name,
                    o = a ? tt("ch_pct_" + t.id) : Number(t.pct || 0),
                    i = document.getElementById("ch_fee_" + t.id)
                      ? tt("ch_fee_" + t.id)
                      : Number(t.fee || 0);
                  return (
                    n &&
                      n !== t.name &&
                      Ka({
                        action: "edit",
                        label: "اسم خدمة: " + t.name,
                        before: t.name,
                        after: n,
                      }),
                    o !== Number(t.pct || 0) &&
                      Ka({
                        action: "edit",
                        label: "نسبة عمولة " + t.name,
                        before: K(t.pct || 0) + "%",
                        after: K(o) + "%",
                      }),
                    i !== Number(t.fee || 0) &&
                      Ka({
                        action: "edit",
                        label: "عمولة ثابتة " + t.name,
                        before: et(t.fee || 0),
                        after: et(i),
                      }),
                    Object.assign({}, t, { name: n || t.name, pct: o, fee: i })
                  );
                });
              xa(jt);
              var qt = fa(),
                Dt = ha(),
                Tt = {},
                Gt = [];
              (Array.prototype.forEach.call(
                document.querySelectorAll("[data-sv]"),
                function (t) {
                  var e = t.getAttribute("data-sv"),
                    a = (t.value || "").trim(),
                    n = (qt[e] && qt[e].name) || "",
                    o = "";
                  (P.forEach(function (t) {
                    t.services.forEach(function (a) {
                      t.id + "|" + a.id === e && (o = a.name);
                    });
                  }),
                    a &&
                      a !== o &&
                      ((Tt[e] = { name: a }),
                      a !== n &&
                        Ka({
                          action: "edit",
                          label: "اسم خدمة في الكتالوج",
                          before: o,
                          after: a,
                        })));
                },
              ),
                Array.prototype.forEach.call(
                  document.querySelectorAll("[data-svhide]"),
                  function (t) {
                    t.checked && Gt.push(t.getAttribute("data-svhide"));
                  },
                ),
                Gt.join(",") !== Dt.join(",") &&
                  Ka({
                    action: "edit",
                    label: "إخفاء خدمات من الكتالوج",
                    before: K(Dt.length) + " مخفي",
                    after: K(Gt.length) + " مخفي",
                  }),
                p({ svcEdits: Tt, svcHidden: Gt }));
              var Lt = document.getElementById("st_quran");
              wn({ on: !Lt || !!Lt.checked });
              var Ht = document.getElementById("st_ads");
              (Ht &&
                (Mt.ads = (Ht.value || "")
                  .split("\n")
                  .map(function (t) {
                    return t.trim();
                  })
                  .filter(Boolean)),
                void 0);
              return (
                p(Mt),
                rt("الإعدادات اتحفظت"),
                (location.hash = "#/admin"),
                void Gn()
              );
            }
            if ("credit-form" === a.id) {
              var Ft = (document.getElementById("cr_name").value || "").trim(),
                Pt = (document.getElementById("cr_phone").value || "").trim(),
                Rt = document.getElementById("cr_svc").value,
                Vt = tt("cr_amount"),
                Ut = (document.getElementById("cr_who").value || "").trim(),
                Yt = (document.getElementById("cr_note").value || "").trim(),
                $t = document.getElementById("cr_err"),
                Wt = "";
              if (
                (Ft.length < 2
                  ? (Wt = "اكتب اسم العميل")
                  : lt(Pt)
                    ? !Vt || Vt <= 0
                      ? (Wt = "اكتب المبلغ")
                      : Ut || (Wt = "اكتب مين خد الآجل")
                    : (Wt =
                        "رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015"),
                Wt)
              )
                return (($t.textContent = Wt), void ($t.hidden = !1));
              var Jt = ya(Rt),
                Xt = {
                  id: sa(),
                  ts: dt(),
                  customer: { name: Ft, phone: X(Pt) },
                  catId: Jt.cat.id,
                  catTitle: Jt.cat.title,
                  serviceId: Jt.svc.id,
                  serviceName: Jt.svc.name,
                  fields: [{ label: "مين خد الآجل", value: Ut }],
                  note: Yt,
                  amount: Vt,
                  commission: 0,
                  total: Vt,
                  status: "done",
                  paid: !1,
                  creditName: Ut,
                  customerCode: (document.getElementById("cr_code").value || "").trim(),
                  payments: [],
                  executedBy: (h() || {}).name || "",
                  executedAt: dt(),
                },
                Zt = m();
              return (
                Zt.unshift(Xt),
                f(Zt),
                (function () {
                  try {
                    window.OG_SHEET && window.OG_SHEET.order && window.OG_SHEET.order({
                      ts: Xt.ts, id: Xt.id, customer: Ft, phone: X(Pt), service: "آجل — " + Jt.svc.name,
                      amount: Vt, status: "آجل", device: devName(), staff: ((h() || {}).name || "")
                    });
                  } catch (e) {}
                  try {
                    window.OGCloud &&
                      window.OGCloud.addOrder &&
                      window.OGCloud.addOrder(Xt).catch(function () {});
                  } catch (e) {}
                })(),
                (function () {
                  var chSel = (document.getElementById("cr_ch") || {}).value || "drawer",
                    isDrawer = ogCashChannel(chSel);
                  Ga({
                    type: "credit",
                    customer: Ft,
                    phone: X(Pt),
                    service: Jt.svc.name,
                    amount: Vt,
                    note: Yt,
                    orderId: Xt.id,
                    channel: isDrawer ? "drawer" : chSel,
                    cashDelta: isDrawer ? -Vt : 0,
                    channelDelta: isDrawer ? 0 : -Vt,
                  });
                })(),
                rt("الطلب اتسجل آجل، " + et(Vt)),
                (location.hash = "#/staff"),
                void Gn()
              );
            }
            if ("settle-form" === a.id) {
              for (
                var Kt = document.getElementById("st_credit").value,
                  Qt = tt("st_amount"),
                  te = (document.getElementById("st_by").value || "").trim(),
                  ee = document.getElementById("st_err"),
                  ae = ((kt = null), m()),
                  ne = 0;
                ne < ae.length;
                ne++
              )
                ae[ne].id === Kt && (kt = ae[ne]);
              var oe = kt ? ca(kt) : 0;
              return kt
                ? !Qt || Qt <= 0
                  ? ((ee.textContent = "اكتب المبلغ المدفوع"),
                    void (ee.hidden = !1))
                  : Qt > oe + 0.01
                    ? ((ee.textContent =
                        "المبلغ أكبر من المتبقي (" + et(oe) + ")"),
                      void (ee.hidden = !1))
                    : (te || (te = (kt.customer && kt.customer.name) || "عميل"),
                      (kt.payments = kt.payments || []),
                      kt.payments.push({ ts: dt(), amount: Qt, by: te }),
                      ca(kt) <= 0.01 && (kt.settledAt = dt()),
                      f(ae),
                      Ga({
                        type: "settle",
                        customer: te,
                        service: kt.serviceName || "",
                        amount: Qt,
                        orderId: kt.id,
                        channel:
                          (document.getElementById("se_ch") || {}).value ||
                          "drawer",
                        payNumber:
                          (document.getElementById("se_num") || {}).value || "",
                      }),
                      Aa("السداد اتسجل، " + et(Qt)),
                      void Gn())
                : ((ee.textContent = "اختار الآجل"), void (ee.hidden = !1));
            }
            if ("order-edit-form" === a.id) {
              if (!an()) return;
              n = a.getAttribute("data-id");
              for (var re = m(), ce = null, ve = 0; ve < re.length; ve++)
                re[ve].id === n && (ce = re[ve]);
              if (!ce) return;
              E =
                ((ce.customer && ce.customer.name) || "") +
                " · " +
                et(ce.amount || 0) +
                " · " +
                We(ce.status);
              var me = tt("or_amount"),
                fe = (document.getElementById("or_name").value || "").trim(),
                we = (document.getElementById("or_phone").value || "").trim(),
                xe = document.getElementById("or_err");
              return fe
                ? !me || me <= 0
                  ? ((xe.textContent = "اكتب المبلغ"), void (xe.hidden = !1))
                  : ((ce.customer = ce.customer || {}),
                    (ce.customer.name = fe),
                    we && (ce.customer.phone = X(we)),
                    (ce.amount = me),
                    (ce.total = me),
                    (ce.note = (
                      document.getElementById("or_note").value || ""
                    ).trim()),
                    (ce.status = document.getElementById("or_status").value),
                    f(re),
                    Ka({
                      action: "edit",
                      opId: n,
                      label: "طلب " + n,
                      before: E,
                      after: fe + " · " + et(me) + " · " + We(ce.status),
                    }),
                    rt("الطلب اتعدل"),
                    (location.hash = "#/manager"),
                    void Gn())
                : ((xe.textContent = "اكتب اسم العميل"), void (xe.hidden = !1));
            }
            if ("op-new-form" === a.id) {
              var ke = a.getAttribute("data-type"),
                Ie = document.getElementById("nu_err");
              function ro(t) {
                ((Ie.textContent = t), (Ie.hidden = !1));
              }
              var Oe = (document.getElementById("nu_name") || {}).value || "";
              Oe = Oe.trim();
              var Se = (
                  (document.getElementById("nu_note") || {}).value || ""
                ).trim(),
                Ae = tt("nu_amount"),
                Me = (document.getElementById("nu_ch") || {}).value || "drawer";
              if ("settle" === ke) {
                var qe = (document.getElementById("nu_credit") || {}).value;
                if (!qe) return void ro("مفيش آجل مفتوح");
                for (var Ue = m(), Ye = null, $e = 0; $e < Ue.length; $e++)
                  Ue[$e].id === qe && (Ye = Ue[$e]);
                if (!Ye) return void ro("اختار الآجل");
                var Je = ca(Ye);
                if (!Ae || Ae <= 0) return void ro("اكتب المبلغ المدفوع");
                if (Ae > Je + 0.01)
                  return void ro("المبلغ أكبر من المتبقي (" + et(Je) + ")");
                var Ze = Oe || (Ye.customer && Ye.customer.name) || "عميل";
                return (
                  (Ye.payments = Ye.payments || []),
                  Ye.payments.push({ ts: dt(), amount: Ae, by: Ze }),
                  ca(Ye) <= 0.01 && (Ye.settledAt = dt()),
                  f(Ue),
                  Ga({
                    type: "settle",
                    customer: Ze,
                    service: Ye.serviceName || "",
                    amount: Ae,
                    orderId: Ye.id,
                    channel: Me,
                  }),
                  Aa("السداد اتسجل، " + et(Ae)),
                  (location.hash = "#/staff/ops"),
                  void Gn()
                );
              }
              if ("credit" === ke) {
                var Ke = (document.getElementById("nu_svc") || {}).value,
                  Qe = (
                    (document.getElementById("nu_phone") || {}).value || ""
                  ).trim(),
                  ea = (
                    (document.getElementById("nu_who") || {}).value || ""
                  ).trim();
                if (Oe.length < 2) return void ro("اكتب اسم العميل");
                if (!lt(Qe))
                  return void ro(
                    "رقم الموبايل لازم ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015",
                  );
                if (!Ae || Ae <= 0) return void ro("اكتب المبلغ");
                if (!ea) return void ro("اكتب مين خد الآجل");
                var ra = ya(Ke);
                if (!ra) return void ro("اختار الخدمة");
                var la = {
                    id: sa(),
                    ts: dt(),
                    customer: { name: Oe, phone: X(Qe) },
                    catId: ra.cat.id,
                    catTitle: ra.cat.title,
                    serviceId: ra.svc.id,
                    serviceName: ra.svc.name,
                    fields: [{ label: "مين خد الآجل", value: ea }],
                    note: Se,
                    amount: Ae,
                    commission: 0,
                    total: Ae,
                    status: "done",
                    paid: !1,
                    creditName: ea,
                    payments: [],
                    executedBy: (h() || {}).name || "",
                    executedAt: dt(),
                  },
                  da = m();
                return (
                  da.unshift(la),
                  f(da),
                  Ga({
                    type: "credit",
                    customer: Oe,
                    phone: X(Qe),
                    service: ra.svc.name,
                    amount: Ae,
                    note: Se,
                    orderId: la.id,
                  }),
                  rt("الطلب اتسجل آجل، " + et(Ae)),
                  (location.hash = "#/staff/ops"),
                  void Gn()
                );
              }
              if ("service" === ke) {
                var ua = (document.getElementById("nu_svc") || {}).value;
                if (!Ae || Ae <= 0) return void ro("اكتب المبلغ");
                var ma = ya(ua);
                return (
                  Ga({
                    type: "service",
                    customer: Oe || "عميل",
                    service: ma ? ma.svc.name : "",
                    catTitle: ma ? ma.cat.title : "",
                    amount: Ae,
                    note: Se,
                    channel: Me,
                  }),
                  Aa("العملية اتسجلت، " + et(Ae)),
                  (location.hash = "#/staff/ops"),
                  void Gn()
                );
              }
              if ("advance" === ke)
                return !Ae || Ae <= 0
                  ? void ro("اكتب المبلغ")
                  : (Ga({
                      type: "advance",
                      customer: Oe || "سلفة",
                      service: "سلفة",
                      amount: Ae,
                      note: Se,
                      channel: Me,
                    }),
                    Aa("التحصيل اتسجل، " + et(Ae)),
                    (location.hash = "#/staff/ops"),
                    void Gn());
              if ("cashout" === ke) {
                var ba =
                  (document.getElementById("nu_reason") || {}).value || "";
                return Se.length < 4
                  ? void ro("لازم تكتب البيان: خرج في إيه")
                  : !Ae || Ae <= 0
                    ? void ro("اكتب المبلغ")
                    : (Ga({
                        type: "cashout",
                        customer: Oe || "بدون اسم",
                        service: ba,
                        note: Se,
                        amount: Ae,
                        channel: Me,
                      }),
                      Aa("المصروف اتسجل، " + et(Ae)),
                      (location.hash = "#/staff/ops"),
                      void Gn());
              }
              return;
            }
            if ("shift-form" === a.id) {
              var wa = {};
              Array.prototype.forEach.call(
                document.querySelectorAll("[data-ch]"),
                function (t) {
                  wa[t.getAttribute("data-ch")] = tt(t.id);
                },
              );
              var Ea = document.getElementById("sh_err");
              if (!wa.drawer || wa.drawer <= 0)
                return (
                  (Ea.textContent = "اكتب كاش الدرج اللي بتستلمه"),
                  void (Ea.hidden = !1)
                );
              var Ia = Ua(),
                Ba = (document.getElementById("sh_sim1") || {}).value || "",
                Ca = (document.getElementById("sh_sim2") || {}).value || "",
                Na = Ia && Ia.sims ? Ia.sims.join(" / ") : "";
              return (
                Ya({
                  bal: wa,
                  opening: wa.drawer,
                  vf1: wa.vf1,
                  vf2: wa.vf2,
                  sims: [Ba, Ca],
                  startedAt: (Ia && Ia.startedAt) || dt(),
                  by: (h() || {}).name || "",
                  code: (h() || {}).code || "",
                  counted: Ia ? Ia.counted : null,
                }),
                Na &&
                  Na !== Ba + " / " + Ca &&
                  Ka({
                    action: "تغيير شرائح الوردية",
                    target: (h() || {}).name || "",
                    before: Na,
                    after: Ba + " / " + Ca,
                  }),
                rt("الوردية بدأت، كاش الدرج " + et(wa.drawer)),
                (location.hash = "#/staff"),
                void Gn()
              );
            }
            if ("count-form" === a.id) {
              var Oa = tt("ct_amount");
              return (Dn = Ua())
                ? ((Dn.counted = Oa), (Dn.closedAt = dt()), Ya(Dn), rt("الفرق اتحسب"), void Gn())
                : void rt("ابدأ الوردية الأول من «بداية الوردية»");
            }
            if ("op-edit-form" === a.id) {
              if (!an()) return;
              var Ma = a.getAttribute("data-id"),
                ja = en(Ma);
              if (!ja) return;
              Ae = tt("oe_amount");
              var qa = document.getElementById("oe_err");
              if (!Ae || Ae <= 0)
                return (
                  (qa.textContent = "اكتب المبلغ"),
                  void (qa.hidden = !1)
                );
              E = et(ja.amount) + " · " + (ja.customer || "");
              ((ja.amount = Ae),
                (ja.customer =
                  (document.getElementById("oe_who").value || "").trim() ||
                  ja.customer),
                (ja.note = (
                  document.getElementById("oe_note").value || ""
                ).trim()),
                "vf" === ja.type &&
                  ja.vfAmount &&
                  (ja.simDelta =
                    "out" === ja.dir
                      ? Ae + Number(ja.commission || 0)
                      : -(Ae - Number(ja.commission || 0))));
              Ue = Da();
              for (var La = 0; La < Ue.length; La++)
                Ue[La].id === Ma && (Ue[La] = ja);
              return (
                Ta(Ue),
                Ka({
                  action: "edit",
                  opId: Ma,
                  label: nn(ja),
                  before: E,
                  after: et(ja.amount) + " · " + (ja.customer || ""),
                }),
                rt("التعديل اتحفظ"),
                (location.hash = "#/manager/ops"),
                void Gn()
              );
            }
            if ("fix-form" === a.id) {
              var Ha,
                za = a.getAttribute("data-id"),
                Fa = en(za),
                Pa = (document.getElementById("fx_text").value || "").trim(),
                Ra = document.getElementById("fx_err");
              return Pa.length < 4
                ? ((Ra.textContent = "اكتب التصحيح المطلوب"),
                  void (Ra.hidden = !1))
                : ((Ha = Qa()).unshift({
                    id: "CR-" + Date.now(),
                    ts: dt(),
                    by: (h() || {}).name || "",
                    opId: za,
                    opLabel: Fa ? nn(Fa) : za,
                    text: Pa,
                    status: "open",
                  }),
                  tn(Ha),
                  rt("الطلب اتبعت للمدير"),
                  (location.hash = "#/staff/ops"),
                  void Gn());
            }
            if ("vf-form" === a.id) {
              var Va = document.getElementById("vf_sim").value,
                $a = "buy" === a.getAttribute("data-d") ? "recv" : "send",
                Wa = "instapay" === a.getAttribute("data-m") ? "ip" : "vf",
                Ja = (document.getElementById("vf_who").value || "").trim(),
                Xa = tt("vf_amount"),
                Za = tt("vf_fee"),
                on = document.getElementById("vf_err");
              if (!Xa || Xa <= 0)
                return (
                  (on.textContent = "اكتب مبلغ التحويل"),
                  void (on.hidden = !1)
                );
              if (Za < 0 || Za >= Xa)
                return (
                  (on.textContent = "العمولة لازم تكون أقل من مبلغ التحويل"),
                  void (on.hidden = !1)
                );
              var sn = "recv" === $a,
                rn = sn ? "out" : "in",
                ln = Math.round(100 * (sn ? Xa - Za : Xa + Za)) / 100;
              return (
                Ga({
                  type:
                    "ip" === Wa
                      ? sn
                        ? "ipbuy"
                        : "ipsell"
                      : sn
                        ? "vfbuy"
                        : "vfsell",
                  customer:
                    Ja || ("ip" === Wa ? "عميل إنستاباي" : "عميل فودافون كاش"),
                  service: ka(Va) + " · " + (sn ? "استلام رصيد" : "بيع رصيد"),
                  amount: ln,
                  dir: rn,
                  channel: Va,
                  channelDelta: sn ? Xa : -Xa,
                  sim: Va,
                  simDelta: sn ? Xa : -Xa,
                  vfAmount: Xa,
                  commission: Za,
                }),
                rt(
                  (sn
                    ? "المحفظة زادت " + et(Xa) + " والكاش خرج "
                    : "المحفظة قلت " + et(Xa) + " والكاش دخل ") +
                    et(ln) +
                    "، عمولة " +
                    et(Za) +
                    " · كاش الدرج بقى " +
                    et(Sa()),
                ),
                (location.hash = "#/staff/ops"),
                void Gn()
              );
            }
            if ("cashout-form" === a.id) {
              var dn = document.getElementById("co_reason").value,
                cn = (document.getElementById("co_note").value || "").trim(),
                un = (document.getElementById("co_who").value || "").trim(),
                pn = tt("co_amount"),
                gn = document.getElementById("co_err");
              return cn.length < 4
                ? ((gn.textContent = "لازم تكتب البيان: خرج في إيه"),
                  void (gn.hidden = !1))
                : !pn || pn <= 0
                  ? ((gn.textContent = "اكتب المبلغ"), void (gn.hidden = !1))
                  : (Ga({
                      type: "cashout",
                      customer: un || "بدون اسم",
                      service: dn,
                      note: cn,
                      amount: pn,
                      channel:
                        (document.getElementById("co_ch") || {}).value ||
                        "drawer",
                    }),
                    Aa("الخارج اتسجل، " + et(pn)),
                    (location.hash = "#/staff/ops"),
                    void Gn());
            }
            if ("service-op-form" === a.id) {
              var vn = document.getElementById("so_svc").value,
                fn = (document.getElementById("so_name").value || "").trim(),
                hn = tt("so_amount"),
                bn = (document.getElementById("so_note").value || "").trim(),
                yn = document.getElementById("so_err");
              if (!hn || hn <= 0)
                return (
                  (yn.textContent = "اكتب المبلغ"),
                  void (yn.hidden = !1)
                );
              var _n = ya(vn);
              return (
                Ga({
                  type: "service",
                  customer: fn || "عميل",
                  service: _n ? _n.svc.name : "",
                  catTitle: _n ? _n.cat.title : "",
                  amount: hn,
                  note: bn,
                  channel:
                    (document.getElementById("so_ch") || {}).value || "fawry",
                }),
                Aa("العملية اتسجلت، " + et(hn)),
                (location.hash = "#/staff/ops"),
                void Gn()
              );
            }
            if ("advance-op-form" === a.id) {
              var xn = (document.getElementById("ad_name").value || "").trim(),
                En = tt("ad_amount"),
                kn = (document.getElementById("ad_note").value || "").trim(),
                In = document.getElementById("ad_err");
              return !En || En <= 0
                ? ((In.textContent = "اكتب المبلغ"), void (In.hidden = !1))
                : (Ga({
                    type: "advance",
                    customer: xn || "سلفة",
                    service: "سلفة",
                    amount: En,
                    note: kn,
                    channel:
                      (document.getElementById("ad_ch") || {}).value ||
                      "drawer",
                  }),
                  Aa("التحصيل اتسجل، " + et(En)),
                  (location.hash = "#/staff/ops"),
                  void Gn());
            }
            if ("handover-form" === a.id) {
              var Bn = mn(),
                Cn = document.getElementById("hv_err");
              if (!Bn.total || Bn.total <= 0)
                return (
                  (Cn.textContent = "اكتب المبلغ الإجمالي"),
                  void (Cn.hidden = !1)
                );
              var Nn = {
                  id: "HV-" + (101 + aa().length),
                  ts: dt(),
                  total: Bn.total,
                  breakdown: {
                    n200: Number(document.getElementById("hv_n200").value || 0),
                    n100: Number(document.getElementById("hv_n100").value || 0),
                    n50: Number(document.getElementById("hv_n50").value || 0),
                    n20: Number(document.getElementById("hv_n20").value || 0),
                    n10: Number(document.getElementById("hv_n10").value || 0),
                    n5: Number(document.getElementById("hv_n5").value || 0),
                    coins: Number(
                      document.getElementById("hv_coins").value || 0,
                    ),
                  },
                  note: (document.getElementById("hv_note").value || "").trim(),
                  status: "pending",
                  by: (h() || {}).name || "",
                },
                On = aa();
              return (
                On.unshift(Nn),
                na(On),
                rt("التسليم اتسجل، مستني تأكيد المسؤول"),
                (location.hash = "#/handovers"),
                void Gn()
              );
            }
            if ("machine-form" === a.id) {
              var Sn = document.getElementById("mc_id").value,
                An = Number(document.getElementById("mc_bal").value || 0),
                Mn = (h() || {}).name || "",
                jn = oa().map(function (t) {
                  return (
                    t.id === Sn &&
                      ((t.balance = An),
                      (t.updatedAt = dt()),
                      (t.updatedBy = Mn)),
                    t
                  );
                });
              ((zn = jn), r(ta.machines, zn));
              for (var qn = ia(), Dn = null, Hn = 0; Hn < jn.length; Hn++)
                jn[Hn].id === Sn && (Dn = jn[Hn]);
              return (
                qn.unshift({
                  ts: dt(),
                  machineId: Sn,
                  name: Dn ? Dn.name : Sn,
                  balance: An,
                  by: Mn,
                }),
                (function (t) {
                  r(ta.mlog, t);
                })(qn.slice(0, 60)),
                rt("الرصيد اتحدث"),
                void Gn()
              );
            }
            var zn;
            if ("svc-form" !== a.id);
            else {
              var Fn = Tn();
              "svc" === Fn[0] && Ln(Fn[1], Fn[2]);
            }
          }
        } else {
          ot = (document.getElementById("na_name").value || "").trim();
          var Pn = document.getElementById("na_role").value || "staff",
            Rn = He(document.getElementById("na_code").value) || Ve(),
            Vn = document.getElementById("na_pass").value || "",
            Un = document.getElementById("err_emp_add");
          if (!ot)
            return (
              (Un.textContent = "اكتب اسم الموظف"),
              void (Un.hidden = !1)
            );
          if (Vn.length < 6)
            return (
              (Un.textContent = "الباسورد لازم ٦ حروف أو أرقام على الأقل"),
              void (Un.hidden = !1)
            );
          if (Re(Rn) || Rn === He(De().managerCode))
            return (
              (Un.textContent = "الكود ده مستخدم، اختار كود تاني"),
              void (Un.hidden = !1)
            );
          var Yn = Ge();
          Le(Vn, Yn).then(function (t) {
            var e = ze();
            (e.push({
              code: Rn,
              name: ot,
              role: Pn,
              salt: Yn,
              hash: t,
              active: !0,
            }),
              Fe(e),
              rt("الموظف اتضاف، كوده " + Rn),
              Gn());
          });
        }
      else {
        var $n = a.getAttribute("data-role"),
          Xn = He(document.getElementById("emp_code").value),
          Kn = document.getElementById("emp_pass").value || "",
          Qn = document.getElementById("err_emp"),
          eo = function () {
            ((Qn.textContent = "الكود أو الباسورد مش مظبوط"), (Qn.hidden = !1));
          },
          ao = function () {
            var t = Re(Xn);
            !t || !1 === t.active || ("supervisor" === $n && "supervisor" !== t.role)
              ? eo()
              : Le(Kn, t.salt).then(function (e) {
                  if (e === t.hash) {
                    (b({ role: t.role, name: t.name, phone: "", code: t.code }),
                      B(t.role),
                      yt(),
                      (Xe = { filter: "all", q: "" }),
                      (location.hash =
                        "supervisor" === t.role ? "#/supervisor" : "#/staff"),
                      Gn());
                  } else eo();
                });
          },
          no = function () {
            var pull = window.OGCloud.pullShopStaff
              ? window.OGCloud.pullShopStaff()
              : window.OGCloud.pullStaff().then(function (l) {
                  return { employees: l || [] };
                });
            pull
              .then(function (d) {
                (PeDoc(d), (Qn.hidden = !0), ao());
              })
              .catch(function () {
                ((Qn.hidden = !0), ao());
              });
          };
        if (!window.OGCloud || !window.OGCloud.shopSignIn) return void ao();
        ((Qn.textContent = "بندخل…"), (Qn.hidden = !1));
        return void window.OGCloud.shopSignIn(
          "supervisor" === $n ? "supervisor" : "staff",
        )
          .then(function () {
            ((M = ""), no());
          })
          .catch(function () {
            Re(Xn)
              ? ((Qn.hidden = !0), ao())
              : ((Qn.textContent =
                  "مش قادر أوصل للسحابة دلوقتي. اتأكد من النت وجرّب تاني."),
                (Qn.hidden = !1));
          });
      }
    }),
    document.addEventListener("input", function (t) {
      if (t.target.hasAttribute && t.target.hasAttribute("data-hv"))
        !(function () {
          var t = mn(),
            e = document.getElementById("hv_sum");
          e && (e.textContent = et(t.sum));
          var a = document.getElementById("hv_diff");
          if (a)
            if (t.total) {
              var n = Math.round(100 * (t.total - t.sum)) / 100;
              ((a.textContent =
                0 === n
                  ? "التفصيل مطابق للإجمالي ✓"
                  : "الفرق بين الإجمالي والتفصيل: " + et(n)),
                (a.style.color = 0 === n ? "#0F7A46" : "#C0392B"));
            } else a.textContent = "";
        })();
      else if (t.target.hasAttribute && t.target.hasAttribute("data-ch"))
        !(function () {
          var t = document.getElementById("sh_total_now");
          if (t) {
            var e = 0;
            (Array.prototype.forEach.call(
              document.querySelectorAll("[data-ch]"),
              function (t) {
                e += tt(t.id) || 0;
              },
            ),
              (t.textContent = et(rn(e))));
          }
        })();
      else {
        if ("q" === t.target.id) return ((Dn = t.target.value), void Gn());
        if ("aq" === t.target.id) return ((Xe.q = t.target.value), void Gn());
        if ("number" === t.target.type && 0 === t.target.id.indexOf("f_")) {
          var e =
            t.target.parentElement.parentElement.querySelector("[data-chips]");
          e &&
            Array.prototype.forEach.call(
              e.querySelectorAll("button"),
              function (t) {
                t.classList.remove("is-on");
              },
            );
        }
      }
    }),
    window.addEventListener("hashchange", Gn),
    "serviceWorker" in navigator &&
      window.addEventListener("load", function () {
        navigator.serviceWorker
          .register("./sw.js", { updateViaCache: "none" })
          .then(function (t) {
            try {
              t.update();
            } catch (t) {}
          })
          .catch(function () {});
      }));
  var Fn = "og_notifs_v1",
    Pn = 1;
  function Rn() {
    return s(Fn, []) || [];
  }
  function Vn(t) {
    r(Fn, (t || []).slice(0, 300));
  }
  function Un(t) {
    try {
      var e = new Date(t);
      return (
        K(e.getDate()) +
        " " +
        (kt[e.getMonth()] || "") +
        " " +
        K(e.getFullYear()) +
        " · " +
        K(e.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }))
      );
    } catch (t) {
      return "";
    }
  }
  function Yn() {
    var t = 0;
    return (
      _a()
        .filter(function (t) {
          return "cash" !== t.kind;
        })
        .forEach(function (e) {
          t += Oa(e.id).now;
        }),
      {
        ops: Da().length,
        orders: m().length,
        claims: le().length,
        drawer: Oa("drawer").now,
        wallets: Math.round(100 * t) / 100,
      }
    );
  }
  var $n = "og_debts_v1";
  function Wn() {
    return s($n, []) || [];
  }
  function Jn(t) {
    r($n, t);
  }
  function Xn(t) {
    return (
      Math.round(
        100 *
          (t.payments || []).reduce(function (t, e) {
            return t + Number(e.amount || 0);
          }, 0),
      ) / 100
    );
  }
  function Zn(t) {
    return Math.round(100 * (Number(t.amount || 0) - Xn(t))) / 100;
  }
  function Kn() {
    return (
      Math.round(
        100 *
          Wn().reduce(function (t, e) {
            return t + ("loan" === e.kind ? 0 : Zn(e));
          }, 0),
      ) / 100
    );
  }
  function Qn(kind) {
    var t = {};
    Wn().forEach(function (e) {
      var kd = "loan" === e.kind ? "loan" : "debt";
      if (kind && kd !== kind) return;
      var a = ke(e.code || ""),
        n = kd + "|" + (X(a) || "n:" + (e.name || ""));
      (t[n] ||
        (t[n] = {
          kind: kd,
          code: a || e.code || "",
          name: e.name || "",
          amount: 0,
          paid: 0,
          remaining: 0,
        }),
        (t[n].amount += Number(e.amount || 0)),
        (t[n].paid += Xn(e)),
        (t[n].remaining += Zn(e)));
    });
    var e = Object.keys(t).map(function (e) {
        var a = t[e];
        return {
          code: a.code,
          name: a.name,
          amount: Math.round(100 * a.amount) / 100,
          paid: Math.round(100 * a.paid) / 100,
          remaining: Math.round(100 * a.remaining) / 100,
        };
      }),
      a = e.reduce(function (t, e) {
        return t + e.amount;
      }, 0),
      n = e.reduce(function (t, e) {
        return t + e.paid;
      }, 0);
    return {
      list: e,
      total: Math.round(100 * a) / 100,
      paid: Math.round(100 * n) / 100,
      remaining: Math.round(100 * (a - n)) / 100,
    };
  }
  function to() {
    try {
      window.OG_SHEET && window.OG_SHEET.debts && window.OG_SHEET.debts(Qn());
    } catch (t) {}
  }
  !(function () {
    (syncCustomCatalog(), yt(), Gn());
    try {
      (Mn(),
        !1 !== yn().on && Sn(),
        (function () {
          if (bn.armed) return;
          bn.armed = !0;
          var t = function () {
              (document.removeEventListener("pointerdown", e, !0),
                document.removeEventListener("keydown", e, !0),
                document.removeEventListener("touchstart", e, !0),
                (bn.armed = !1));
            },
            e = function (e) {
              var a = e && e.target,
                n = a && a.closest && a.closest('[data-act="q-toggle"]');
              (t(), n || (!1 !== yn().on && Sn()));
            };
          (document.addEventListener("pointerdown", e, !0),
            document.addEventListener("keydown", e, !0),
            document.addEventListener("touchstart", e, !0));
        })());
    } catch (t) {}
    try {
      var th = (window.OG_CONFIG || {}).theme;
      if (th && (th.navy || th.accent || th.cream)) {
        var rt0 = document.documentElement.style;
        (th.navy && (rt0.setProperty("--navy", th.navy), rt0.setProperty("--navy-2", th.navy), rt0.setProperty("--ink", th.navy), rt0.setProperty("--green", th.navy), rt0.setProperty("--amber-deep", th.navy)),
          th.accent && (rt0.setProperty("--amber", th.accent), rt0.setProperty("--red", th.accent)),
          th.cream && rt0.setProperty("--cream", th.cream));
      }
    } catch (t) {}
    try {
      var st0 = s("og_settings_v1", null);
      if (st0) {
        var ch0 = !1;
        (SECRET_KEYS.forEach(function (q) {
          q in st0 && ((delete st0[q]), (ch0 = !0));
        }),
          ch0 && r("og_settings_v1", st0));
      }
    } catch (t) {}
    try {
      var onl0 = navigator.onLine;
      setInterval(function () {
        if (navigator.onLine !== onl0) ((onl0 = navigator.onLine), Gn());
      }, 8000);
    } catch (t) {}
    if (window.OGCloud) {
      try {
        window.OGCloud.init();
      } catch (t) {}
      try {
        _() && C();
      } catch (t) {}
      window.OGCloud.ready
        .then(function () {
          (E(),
            (function () {
              if (!window.OGCloud || !window.OGCloud.pullStaff) return;
              var pullShop = window.OGCloud.pullShopStaff
                ? window.OGCloud.pullShopStaff()
                : window.OGCloud.pullStaff().then(function (l) {
                    return { employees: l || [] };
                  });
              pullShop
                .then(function (d) {
                  if (PeDoc(d))
                    try {
                      Gn();
                    } catch (e) {}
                  if ("manager" === (h() || {}).role) {
                    var list = ze(),
                      seen = {};
                    (((d && d.employees) || []).forEach(function (x) {
                      seen[String(x.code)] = 1;
                    }),
                      list.filter(function (x) {
                        return !seen[String(x.code)];
                      }).length && Fe(list));
                  }
                })
                .catch(function () {});
            })(),
            (function () {
              if (_() || !window.OGCloud || !window.OGCloud.pullPublic) return;
              window.OGCloud.pullPublic()
                .then(function (p) {
                  p && p.settings && (x({ settings: p.settings }), Gn());
                })
                .catch(function () {});
            })(),
            q(),
            D());
        })
        .catch(function () {});
    }
  })();
})();
