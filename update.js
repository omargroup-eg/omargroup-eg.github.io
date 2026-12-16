/* عمر جروب — علامة «في تحديث جديد»
   بتقارن رقم النسخة اللي في index.html على السيرفر بالنسخة اللي شغالة دلوقتي.
   مفيش reload لوحده: التحديث بيحصل بس لما المستخدم يدوس «تحديث». */
(function () {
  'use strict';
  var me = document.currentScript;
  var src = me ? (me.getAttribute('src') || '') : '';
  var m = src.match(/update\.js\?v=(\d+)/);
  var V = m ? m[1] : '';
  if (!V) return;

  function showBar() {
    if (document.getElementById('og-update-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'og-update-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 62px);z-index:9999;display:flex;align-items:center;gap:10px;background:#021E18;color:#D9F56B;border-radius:999px;padding:6px 6px 6px 16px;box-shadow:0 6px 18px rgba(2,30,24,.28);font-family:Cairo,system-ui,sans-serif;font-size:12.5px;font-weight:700;max-width:92vw';
    bar.innerHTML = '<span>في تحديث جديد</span>' +
      '<button type="button" data-og-update="1" style="background:#D9F56B;color:#021E18;border:0;border-radius:999px;padding:6px 14px;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer">تحديث</button>';
    document.body.appendChild(bar);
  }

  function check() {
    fetch('./index.html?ts=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var mm = t.match(/update\.js\?v=(\d+)/);
        if (mm && mm[1] !== V) showBar();
      })
      .catch(function () {});
  }

  function apply() {
    var bar = document.getElementById('og-update-bar');
    var btn = bar ? bar.querySelector('button') : null;
    if (btn) { btn.disabled = true; btn.textContent = 'بنحدّث…'; }
    var done = false;
    function go() { if (done) return; done = true; location.reload(); }
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.addEventListener('controllerchange', go);
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg) {
            if (reg.waiting) { try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {} }
            reg.update().catch(function () {});
          }
          setTimeout(go, 1200);
        }).catch(go);
      } else setTimeout(go, 100);
    } catch (e) { go(); }
  }

  document.addEventListener('click', function (e) {
    var b = (e.target && e.target.closest) ? e.target.closest('[data-og-update]') : null;
    if (b) { e.preventDefault(); apply(); }
  });

  setTimeout(check, 4000);
  setInterval(check, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
