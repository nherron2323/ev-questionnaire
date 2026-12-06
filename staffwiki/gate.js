/* Staff Wiki shared script: password check, sign-in memory, page search, embedded mode.
   The password is never stored here, only a salted SHA-256 hash of it.
   To change the password, see README "Staff Wiki". Changing HASH signs everyone out. */
(function(){
  var SALT = 'electricace-staffwiki-v1:';
  var HASH = 'a6cba00176da43158e88104b85747603c20ccb87d7e90b3a223fb2aedfdd3223';
  var KEY = 'ea-staffwiki';
  // Nick's and Mary's direct numbers are encrypted with the staff password (AES-GCM, key = SHA-256 of CSALT + password),
  // so they aren't readable in the public page code. The key is saved at sign-in next to the hash. See README to change them.
  var CSALT = 'electricace-staffwiki-contacts-v1:', CKEY = 'ea-staffwiki-k';
  var CBLOB = {"iv": "6o0/IrB0f5XH6Cqx", "ct": "3HMRleicgIcdQJRsbKqJ0yWJfXRyET14+X0/8CUKt8rMmdTLzBImdDFztfnOIX2krGDN0zZu/Yp11MgDYhnJ2gpNpocf7GJYTkZRtTTcw3B8Y2hPhBW/D6YwSlV/yakSbsOY5dJ1gwxX7W5lyRiVz2G0nqqe6DoGG3lrMB7U5/wrC7MLrHD3Tu1KJxbqe+BNOMCxLlqnFP1K8HpXYjcmWgO1jjWcdPNRKSZuIZj1MGISxx8asom5dK2c8Bxkf7xjvea/ihrFRFM="};

  function get(){ try{ return localStorage.getItem(KEY) || sessionStorage.getItem(KEY); }catch(e){ return null; } }
  function set(v, keep){ try{ (keep ? localStorage : sessionStorage).setItem(KEY, v); }catch(e){} }
  function clear(){ try{ [KEY, CKEY].forEach(function(k){ localStorage.removeItem(k); sessionStorage.removeItem(k); }); }catch(e){} CONTACTS = null; }
  function getK(){ try{ return localStorage.getItem(CKEY) || sessionStorage.getItem(CKEY); }catch(e){ return null; } }
  async function rawK(pw){ var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(CSALT + pw)); return Array.from(new Uint8Array(b)).map(function(x){ return x.toString(16).padStart(2, '0'); }).join(''); }
  var CONTACTS = null;
  function b64(s){ return Uint8Array.from(atob(s), function(c){ return c.charCodeAt(0); }); }
  // resolves to {nick:{name, role, tel, disp}, mary:{...}} once signed in, or null
  function contacts(){
    if(CONTACTS) return CONTACTS;
    var hex = getK();
    if(!hex || get() !== HASH) return Promise.resolve(null);
    CONTACTS = (async function(){
      try{
        var raw = new Uint8Array(hex.match(/../g).map(function(h){ return parseInt(h, 16); }));
        var k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
        var pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64(CBLOB.iv)}, k, b64(CBLOB.ct));
        return JSON.parse(new TextDecoder().decode(pt));
      }catch(e){ return null; }
    })();
    return CONTACTS;
  }
  // put the direct numbers into every page footer (and any [data-c] spots) after sign-in
  function fillContacts(){
    contacts().then(function(c){
      document.querySelectorAll('footer.contacts').forEach(function(f){
        f.querySelectorAll('.cdir').forEach(function(x){ x.remove(); });
        if(c) ['nick', 'mary'].forEach(function(id){ var p = c[id], sp = document.createElement('span'); sp.className = 'cdir'; sp.innerHTML = '<b>' + p.name + '</b> \u00b7 ' + p.role + ' \u00b7 <a href="tel:' + p.tel + '">' + p.disp + '</a>'; f.appendChild(sp); });
        else if(get() === HASH && !getK()){ var n = document.createElement('span'); n.className = 'cdir'; n.innerHTML = '<a href="./" onclick="EA.signOut()">Sign in again</a> to see Nick\u2019s and Mary\u2019s numbers'; f.appendChild(n); }
      });
      document.querySelectorAll('[data-c]').forEach(function(el){ var p = c && c[el.getAttribute('data-c')]; el.textContent = p ? p.disp : ''; if(el.tagName === 'A') el.href = p ? 'tel:' + p.tel : '#'; });
      sendH();
    });
  }
  async function sha(text){
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + text));
    return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2,'0'); }).join('');
  }

  // embedded mode: inside the electricace.com/staffwiki page
  var EMBED = false; try{ EMBED = window.self !== window.top; }catch(e){ EMBED = true; }
  function sendH(){
    if(!EMBED) return;
    try{ window.parent.postMessage({type:'ea-form-height', height: Math.ceil(document.body.getBoundingClientRect().height)}, '*'); }catch(e){}
  }
  function toTop(){ if(EMBED){ try{ window.parent.postMessage({type:'ea-form-top'}, '*'); }catch(e){} } }
  if(EMBED) document.documentElement.classList.add('embedded');

  var STAFF = ['Rich','Luke','Aidan','Lauro','Scott','Nick','Carter','Mary'];
  // turn a name text box into a pick list of staff, with Other for anyone not listed
  function staffPicker(input){
    if(!input || input.dataset.staff) return;
    input.dataset.staff = '1';
    var sel = document.createElement('select'); sel.id = input.id + 'Pick'; sel.setAttribute('aria-label', 'Technician');
    sel.innerHTML = '<option value="">Choose your name\u2026</option>' + STAFF.map(function(n){ return '<option>' + n + '</option>'; }).join('') + '<option value="__other">Other (type it)</option>';
    input.parentNode.insertBefore(sel, input);
    var lab = input.parentNode.querySelector('label[for="' + input.id + '"]'); if(lab) lab.setAttribute('for', sel.id);
    input.placeholder = 'Type the name';
    function show(){
      var v = input.value.trim();
      if(!v){ sel.value = ''; input.style.display = 'none'; }
      else if(STAFF.indexOf(v) > -1){ sel.value = v; input.style.display = 'none'; }
      else { sel.value = '__other'; input.style.display = ''; }
    }
    sel.onchange = function(){
      if(sel.value === '__other'){ if(STAFF.indexOf(input.value.trim()) > -1) input.value = ''; input.style.display = ''; input.style.marginTop = '8px'; input.focus(); }
      else { input.value = sel.value; input.style.display = 'none'; }
      input.dispatchEvent(new Event('input', {bubbles: true}));
      sendH();
    };
    input.addEventListener('change', show);
    input.style.marginTop = '8px';
    show();
    return sel;
  }

  window.EA = {
    STAFF: STAFF, staffPicker: staffPicker,
    ok: function(){ return get() === HASH; },
    signIn: async function(pw, keep){ var h = await sha(pw); if(h === HASH){ set(h, keep); try{ (keep ? localStorage : sessionStorage).setItem(CKEY, await rawK(pw)); }catch(e){} CONTACTS = null; fillContacts(); return true; } return false; },
    contacts: contacts, fillContacts: fillContacts,
    signOut: function(){ clear(); fillContacts(); }, sendH: sendH, toTop: toTop
  };

  // inner pages carry <body data-gate>: send back to the sign-in page when not signed in
  if(document.currentScript && document.currentScript.hasAttribute('data-gate') && !window.EA.ok()){
    document.documentElement.style.display = 'none';
    location.replace('./');
    return;
  }

  document.addEventListener('DOMContentLoaded', function(){
    fillContacts();
    if(EMBED){
      try{ new ResizeObserver(sendH).observe(document.body); }catch(e){ setInterval(sendH, 800); }
      // coming back from sleep: re-send the height so the embed isn't left too short or blank
      document.addEventListener('visibilitychange', function(){ if(!document.hidden) setTimeout(sendH, 50); });
      window.addEventListener('pageshow', function(){ setTimeout(sendH, 50); });
      setTimeout(sendH, 300); toTop();
      document.querySelectorAll('details').forEach(function(d){ d.addEventListener('toggle', sendH); });
    }
    // symptom picker on troubleshooting pages: each chip opens the section that covers it
    var chips = Array.prototype.slice.call(document.querySelectorAll('.symptoms [data-open]'));
    chips.forEach(function(c){
      var d = document.getElementById(c.getAttribute('data-open')); if(!d) return;
      var body = d.querySelector('.body'), box = body.querySelector('.sym');
      if(!box){ box = document.createElement('p'); box.className = 'sym'; box.innerHTML = '<b>Symptoms:</b> '; body.insertBefore(box, body.firstChild); }
      var span = document.createElement('span'); span.textContent = c.textContent; box.appendChild(span);
      c.addEventListener('click', function(){
        var on = c.classList.contains('on');
        chips.forEach(function(x){ x.classList.remove('on'); });
        var q = document.getElementById('find'); if(q && q.value){ q.value = ''; q.dispatchEvent(new Event('input')); }
        document.querySelectorAll('.ref details').forEach(function(x){ x.hidden = false; x.open = false; });
        if(on){ sendH(); return; }
        c.classList.add('on'); d.open = true;
        var g = c.closest('details'); if(g) g.open = true;
        sendH();
        if(EMBED){ try{ window.parent.postMessage({type:'ea-form-scroll', offset: d.getBoundingClientRect().top + window.pageYOffset}, '*'); }catch(e){} }
        else d.scrollIntoView({behavior:'smooth', block:'start'});
      });
    });

    // search box on reference pages: filters the <details> sections and opens matches
    var q = document.getElementById('find');
    if(q){
      var items = Array.prototype.slice.call(document.querySelectorAll('.ref details'));
      var none = document.getElementById('none');
      q.addEventListener('input', function(){
        var t = q.value.trim().toLowerCase(), hits = 0;
        items.forEach(function(d){
          var m = !t || d.textContent.toLowerCase().indexOf(t) > -1;
          d.hidden = !m; if(m) hits++;
          d.open = !!t && m;
        });
        if(none) none.hidden = hits > 0;
        if(t) document.querySelectorAll('.symptoms .on').forEach(function(x){ x.classList.remove('on'); });
        sendH();
      });
    }
  });
  window.addEventListener('load', sendH);
})();
