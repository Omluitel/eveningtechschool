/* Evening Tech School: Google Analytics 4 events.
   Page views are sent by the Google tag in each page's <head>.
   This file adds events for the buttons that matter for enrolments. */
(function () {
  function send(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }
  function label(a) {
    return (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href], button, [role="button"], summary, input[type="submit"]');
    if (!el) return;
    // Every button and link click is counted as button_click, so nothing is missed.
    send('button_click', {
      link_text: label(el) || el.getAttribute('aria-label') || el.value || '',
      link_url: el.href || '',
      element: el.tagName.toLowerCase(),
      page_path: location.pathname
    });
    var a = el.tagName === 'A' ? el : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var base = { link_text: label(a), link_url: a.href, page_path: location.pathname };

    if (href.indexOf('#apply') !== -1 || href.indexOf('enrollmentform') !== -1) {
      base.course = a.getAttribute('data-pick') || (href.indexOf('course=lab') !== -1 ? '1:1 Home Lab Setup' : href.indexOf('course=live') !== -1 ? 'Live program' : '');
      base.slot = a.getAttribute('data-slot') || '';
      send('apply_click', base);
    } else if (href.indexOf('courses.clickconsulting.com.au') !== -1) {
      base.destination = 'Self-paced program';
      send('enrol_click', base);
    } else if (href.indexOf('udemy.com') !== -1) {
      base.destination = 'Udemy course';
      send('enrol_click', base);
    } else if (href.indexOf('cal.com') !== -1) {
      send('book_call_click', base);
    } else if (href.indexOf('wa.me') !== -1) {
      send('whatsapp_click', base);
    } else if (href.indexOf('syllabus') !== -1 || href.indexOf('home-lab') !== -1 || href.indexOf('#courses') !== -1) {
      send('course_info_click', base);
    }
  }, true);

  // A website application lands on thank-you.html?track=lab|evening|afternoon
  if (/thank-you/.test(location.pathname)) {
    var track = new URLSearchParams(location.search).get('track');
    if (track) {
      var names = { lab: '1:1 Home Lab Setup', evening: 'Live program - Evening', afternoon: 'Live program - Afternoon' };
      send('generate_lead', { course: names[track] || track, form: 'website application' });
    }
  }
})();
