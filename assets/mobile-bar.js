// Mobile booking bar. Modes: "default" (book + leak check), "book" (book only), "leak" (jump to the leak-check form)
(function () {
  var bar = document.getElementById('mbar');
  if (!bar || !('IntersectionObserver' in window)) return;
  var mode = bar.getAttribute('data-mode') || 'default';
  var pastHero = false, footerVisible = false, targetVisible = false;
  var footer = document.querySelector('footer');
  var form = document.getElementById(bar.getAttribute('data-target') || (mode === 'leak' ? 'lc-form' : ''));

  function update() {
    var done = form && form.hidden;
    var on = pastHero && !footerVisible && !targetVisible && !done;
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    bar.querySelectorAll('a').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
  }
  function onScroll() { var p = window.scrollY > window.innerHeight * 0.6; if (p !== pastHero) { pastHero = p; update(); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (footer) new IntersectionObserver(function (e) { footerVisible = e[0].isIntersecting; update(); }).observe(footer);
  if (form) {
    new IntersectionObserver(function (e) { targetVisible = e[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(form);
    new MutationObserver(update).observe(form, { attributes: true, attributeFilter: ['hidden'] });
  }

  bar.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (typeof gtag === 'function') gtag('event', 'mobile_bar_click', { page: location.pathname, link: a.getAttribute('data-k') || '' });
    if (form && (a.getAttribute('href') || '').charAt(0) === '#') {
      e.preventDefault();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var first = form.querySelector('input[type="text"], input[type="email"]');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 450);
    }
  });
})();
