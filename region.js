/* Evening Tech School: "you may want another page" banner, local class times. */
(function () {
  var here = document.documentElement.getAttribute('data-region') || 'au';
  var home = { au: '/', us: '/us/', jp: '/jp/', nz: '/nz/', ca: '/ca/' };
  var name = { au: 'Australia', us: 'the United States', jp: 'Japan', nz: 'New Zealand', ca: 'Canada' };
  var file = location.pathname.split('/').pop();
  if (file === 'index.html') file = '';

  // Suggest (never force) the page that matches the visitor's time zone.
  var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  var guess = zone === 'Asia/Tokyo' ? 'jp'
    : /^(America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Indiana\/.*)|Pacific\/Honolulu)$/.test(zone) ? 'us'
    : /^Pacific\/(Auckland|Chatham)$/.test(zone) ? 'nz'
    : /^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Whitehorse)$/.test(zone) ? 'ca'
    : /^Australia\//.test(zone) ? 'au' : null;
  var chosen = null;
  try { chosen = localStorage.getItem('region'); } catch (e) {}
  if (guess && guess !== here && !chosen) {
    var bar = document.createElement('div');
    bar.className = 'region-bar';
    var a = document.createElement('a');
    a.href = home[guess] + file;
    a.textContent = 'Looks like you are in ' + name[guess] + '. Switch to that page';
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = 'Stay here';
    x.onclick = function () {
      try { localStorage.setItem('region', here); } catch (e) {}
      bar.remove();
    };
    bar.append(a, x);
    document.body.prepend(bar);
  }

  // Class times are fixed in Sydney. Country pages show one local time zone, for the coming weekend.
  function offset(zone, date) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(date).forEach(function (i) { p[i.type] = +i.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(date.getTime() / 60000) * 60000;
  }
  var zones = { us: ['New York', 'America/New_York'], ca: ['Toronto', 'America/Toronto'],
    jp: ['Tokyo', 'Asia/Tokyo'], nz: ['Auckland', 'Pacific/Auckland'] };
  var zone_ = zones[here];
  if (!zone_) return; // Australia keeps Sydney time.
  var city = zone_[0];
  var sat = new Date();
  sat.setUTCDate(sat.getUTCDate() + ((6 - sat.getUTCDay() + 7) % 7 || 7));

  // "12-16" in Sydney on Saturday and Sunday, as local days and hours.
  function local(syd) {
    var hours = syd.split('-').map(Number);
    function at(day, h) {
      var wall = Date.UTC(sat.getUTCFullYear(), sat.getUTCMonth(), sat.getUTCDate() + day, h);
      return new Date(wall - offset('Australia/Sydney', new Date(wall - 39600000)));
    }
    function fmt(date, opts) {
      opts.timeZone = zone_[1];
      return new Intl.DateTimeFormat('en-US', opts).format(date);
    }
    function time(d) { return fmt(d, { hour: 'numeric', minute: '2-digit' }).replace(':00', ''); }
    var start = at(0, hours[0]);
    return {
      days: fmt(start, { weekday: 'short' }) + ' and ' + fmt(at(1, hours[0]), { weekday: 'short' }),
      time: time(start) + ' – ' + time(at(0, hours[1])),
      // A class that starts between midnight and 6 AM is not offered in that country.
      night: +fmt(start, { hour: 'numeric', hourCycle: 'h23' }) < 6
    };
  }

  var table = document.querySelector('#times table');
  if (table) {
    table.querySelector('th').textContent = 'Session';
    table.querySelectorAll('th')[1].textContent = city + ' time';
    document.querySelector('#times .lead').textContent = 'Weekend classes, shown in ' + city + ' time.';
  }
  document.querySelectorAll('[data-syd]').forEach(function (el) {
    var t = local(el.getAttribute('data-syd'));
    if (t.night) { el.parentNode.remove(); return; }
    el.textContent = t.days + ', ' + t.time;
  });

  var text = document.querySelector('.hero p:not(.label)');
  if (text && /Sydney time/.test(text.textContent)) {
    var live = /12–4 PM/.test(text.textContent);
    var shown = (live ? ['12-16', '17-21'] : ['8-11']).map(local).filter(function (t) { return !t.night; })
      .map(function (t) { return t.days + ' ' + t.time; }).join(' or ');
    text.textContent = text.textContent.replace(/^.*Sydney time\./, (live ? 'Weekend classes, ' : '') + shown + ' ' + city + ' time.');
  }

  // Relabel the class time choices on the application form.
  var course = document.getElementById('course'), slot = document.getElementById('slot');
  if (!slot) return;
  var hoursFor = { Morning: '8-11', Afternoon: '12-16', Evening: '17-21' };
  function relabel() {
    Array.from(slot.options).forEach(function (o) {
      var key = o.textContent.split(' ')[0], t = local(hoursFor[key]);
      if (t.night) o.remove();
      else o.textContent = key + ' group (' + t.days + ', ' + t.time + ' ' + city + ')';
    });
  }
  course.addEventListener('change', relabel);
  document.querySelectorAll('[data-pick]').forEach(function (b) { b.addEventListener('click', relabel); });
  relabel();
})();
