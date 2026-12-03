/* Staff Wiki shared script: password check, sign-in memory, page search, embedded mode.
   The password is never stored here, only a salted SHA-256 hash of it.
   To change the password, see README "Staff Wiki". Changing HASH signs everyone out. */
(function(){
  var SALT = 'electricace-staffwiki-v1:';
  var HASH = 'a6cba00176da43158e88104b85747603c20ccb87d7e90b3a223fb2aedfdd3223';
  var KEY = 'ea-staffwiki';

  function get(){ try{ return localStorage.getItem(KEY) || sessionStorage.getItem(KEY); }catch(e){ return null; } }
  function set(v, keep){ try{ (keep ? localStorage : sessionStorage).setItem(KEY, v); }catch(e){} }
  function clear(){ try{ localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); }catch(e){} }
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
    signIn: async function(pw, keep){ var h = await sha(pw); if(h === HASH){ set(h, keep); return true; } return false; },
    signOut: clear, sendH: sendH, toTop: toTop
  };

  // inner pages carry <body data-gate>: send back to the sign-in page when not signed in
  if(document.currentScript && document.currentScript.hasAttribute('data-gate') && !window.EA.ok()){
    document.documentElement.style.display = 'none';
    location.replace('./');
    return;
  }

  document.addEventListener('DOMContentLoaded', function(){
    if(EMBED){
      try{ new ResizeObserver(sendH).observe(document.body); }catch(e){ setInterval(sendH, 800); }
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
