// Presentation helpers. The content itself lives in the .jemdoc files.
function toggle(id) {
  var box = document.getElementById(id);
  if (!box) return;
  var open = box.style.display === 'none';
  box.style.display = open ? 'block' : 'none';
  document.querySelectorAll('.toggle').forEach(function (b) {
    if (b.dataset.box === id) b.setAttribute('aria-expanded', open);
  });
}
(function () {
  var main = document.getElementById('layout-content');
  if (!main) return;
  var nextNode = function (n) {
    do { n = n.nextSibling; } while (n && n.nodeType === 3 && !n.data.trim());
    return n;
  };

  // "[slides]" links become small labels
  main.querySelectorAll('a[href]').forEach(function (a) {
    var t = a.textContent.trim();
    if (t[0] !== '[') return;
    if (t.slice(-1) !== ']') {
      var n = a.nextSibling;
      if (n && n.nodeType === 3) n.data = n.data.replace(/^\s*\]/, '');
    }
    a.textContent = t.replace(/^\[\s*|\s*\]$/g, '');
    a.className = 'chip';
  });

  // "[summary]" text becomes a real button
  main.querySelectorAll('span[onclick^="toggle"]').forEach(function (s) {
    s.dataset.box = s.getAttribute('onclick').split("'")[1];
    s.textContent = s.textContent.trim().replace(/^\[|\]$/g, '');
    s.className = 'toggle';
    s.setAttribute('role', 'button');
    s.setAttribute('aria-expanded', 'false');
    s.tabIndex = 0;
    s.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); }
    });
  });

  // Authors start on a new line after the summary buttons
  main.querySelectorAll('span[style*="lavender"]').forEach(function (box) {
    var n = nextNode(box);
    if (n && n.className === 'toggle') return;
    var line = document.createElement('span');
    line.style.display = 'block';
    box.after(line);
  });

  // Papers, talks and workshops: bold title first, then links, authors, venue
  main.querySelectorAll('li > p').forEach(function (p) {
    var first = p.firstChild, b = first, topic = null;
    if (first && first.nodeType === 3 && /^\s*\(.+\)\s*$/.test(first.data)) { topic = first; b = first.nextSibling; }
    if (!b || b.nodeName !== 'B' || /:\s*$/.test(b.textContent) || !p.querySelector('br, a')) return;
    p.parentNode.classList.add('entry');
    b.classList.add('title-text');
    if (topic) {
      var s = document.createElement('span');
      s.className = 'topic';
      s.textContent = topic.data.trim().slice(1, -1);
      p.replaceChild(s, topic);
    }
    var n = nextNode(b);
    if (n && n.nodeName === 'BR') n.remove();
    else if (n && n.nodeType === 3) n.data = n.data.replace(/^\s*,\s*/, '');
    Array.from(p.childNodes).forEach(function (t) {
      var i = t.nodeType === 3 ? t.data.indexOf('Lijie Chen') : -1;
      if (i < 0) return;
      var me = t.splitText(i);
      me.splitText('Lijie Chen'.length);
      var w = document.createElement('span');
      w.className = 'me';
      me.replaceWith(w);
      w.append(me);
    });
  });

  // Tidy up: drop empty paragraphs, let "A/B/C" headings wrap at the slashes
  main.querySelectorAll('p').forEach(function (p) { if (!p.children.length && !p.textContent.trim()) p.remove(); });
  main.querySelectorAll('h2 b').forEach(function (b) {
    if (!b.children.length) b.textContent = b.textContent.replace(/\//g, '/\u200b');
  });

  // Group each h2 with what follows it
  Array.from(main.children).filter(function (e) { return e.nodeName === 'H2'; }).forEach(function (h) {
    var sec = document.createElement('section'), body = document.createElement('div');
    sec.className = 'part';
    body.className = 'part-body';
    h.before(sec);
    sec.append(h, body);
    while (sec.nextElementSibling && !/^(H2|SECTION)$/.test(sec.nextElementSibling.nodeName) && sec.nextElementSibling.id !== 'footer') body.append(sec.nextElementSibling);
    if (!body.children.length) { body.remove(); sec.classList.add('solo'); }
  });
  if (location.hash.length > 1) {
    var id = decodeURIComponent(location.hash.slice(1));
    var target = document.getElementById(id) || document.getElementsByName(id)[0];
    if (target) target.scrollIntoView();
  }
})();
