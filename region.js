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

  // Class times are fixed in Sydney. Show them in local time for the coming weekend.
  function offset(zone, date) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(date).forEach(function (i) { p[i.type] = +i.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(date.getTime() / 60000) * 60000;
  }
  var zones = here === 'us' ? [['Eastern', 'America/New_York'], ['Pacific', 'America/Los_Angeles']]
    : here === 'ca' ? [['Toronto', 'America/Toronto'], ['Vancouver', 'America/Vancouver']]
    : here === 'nz' ? [['New Zealand', 'Pacific/Auckland']]
    : here === 'jp' ? [['Japan', 'Asia/Tokyo']] : [];
  var sat = new Date();
  sat.setUTCDate(sat.getUTCDate() + ((6 - sat.getUTCDay() + 7) % 7 || 7));
  document.querySelectorAll('[data-syd]').forEach(function (el) {
    var hours = el.getAttribute('data-syd').split('-');
    zones.forEach(function (z) {
      var t = hours.map(function (h) {
        var wall = Date.UTC(sat.getUTCFullYear(), sat.getUTCMonth(), sat.getUTCDate(), +h);
        var at = new Date(wall - offset('Australia/Sydney', new Date(wall - 39600000)));
        return new Intl.DateTimeFormat('en-US', { timeZone: z[1], weekday: 'short', hour: 'numeric' }).format(at);
      });
      var line = document.createElement('small');
      line.style.display = 'block';
      line.textContent = z[0] + ': ' + t.join(' to ') + ' (and the same on the next day)';
      el.appendChild(line);
    });
  });
})();
