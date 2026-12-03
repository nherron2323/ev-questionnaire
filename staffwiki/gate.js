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

  window.EA = {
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
        sendH();
      });
    }
  });
  window.addEventListener('load', sendH);
})();
