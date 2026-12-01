/* "Find by GPS" button for every site-visit address field.
   Uses the phone's location, then looks up the street address:
   NYS GIS address points first (same service the EV page already uses), OpenStreetMap as a fallback.
   EAGps.attach(input, {onFound(address, info)})  */
window.EAGps = (function(){
  const NYS = 'https://gisservices.its.ny.gov/arcgis/rest/services/Locators/Street_and_Address_Composite/GeocodeServer/reverseGeocode';
  const OSM = 'https://nominatim.openstreetmap.org/reverse';
  let styled = false;

  function style(){
    if(styled) return; styled = true;
    const st = document.createElement('style');
    st.textContent =
      '.gpsrow{display:flex;gap:8px;align-items:stretch}' +
      '.gpsrow>input{flex:1;min-width:0}' +
      '.gpsbtn{flex:none;display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14px;font-weight:700;white-space:nowrap;' +
        'border:1.5px solid #0f1f33;background:#0f1f33;color:#fff;border-radius:10px;padding:0 14px;min-height:46px;cursor:pointer}' +
      '.gpsbtn:hover{background:#17304f}' +
      '.gpsbtn:focus-visible{outline:3px solid rgba(245,165,36,.6);outline-offset:2px}' +
      '.gpsbtn[disabled]{opacity:.65;cursor:progress}' +
      '.gpsbtn svg{width:18px;height:18px;flex:none}' +
      '.gpsmsg{font-size:12.5px;color:#5d6b7c;margin-top:6px;line-height:1.4}' +
      '.gpsmsg:empty{display:none}' +
      '.gpsmsg.ok{color:#145c40}.gpsmsg.err{color:#c2410c}' +
      '@media (max-width:420px){.gpsbtn .gl{display:none}.gpsbtn{padding:0 12px}}';
    document.head.appendChild(st);
  }

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/></svg>';

  function position(){
    return new Promise((res, rej) => {
      if(!('geolocation' in navigator)) return rej(new Error('nogeo'));
      navigator.geolocation.getCurrentPosition(res, rej, {enableHighAccuracy: true, timeout: 20000, maximumAge: 15000});
    });
  }
  async function getJSON(url){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try{ const r = await fetch(url, {signal: ctl.signal}); if(!r.ok) throw new Error('http ' + r.status); return await r.json(); }
    finally{ clearTimeout(t); }
  }
  const qs = o => Object.entries(o).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const tidy = s => String(s || '').replace(/\s+/g, ' ').trim();

  async function nys(lat, lon){
    const d = await getJSON(NYS + '?' + qs({location: lon + ',' + lat, distance: 150, outSR: 4326, f: 'json'}));
    const a = d && d.address; if(!a) return null;
    const street = tidy(a.Address || a.Street || a.ShortLabel || '');
    const city = tidy(a.City || a.Neighborhood || '');
    const zip = tidy(a.Postal || a.ZIP || a.Zip || '');
    if(street && /^\d/.test(street)) return {street, town: city, zip, address: [street, city, zip ? 'NY ' + zip : 'NY'].filter(Boolean).join(', ')};
    const m = tidy(a.Match_addr || a.LongLabel || '');
    if(/^\d/.test(m)){ const p = m.split(',').map(tidy); return {street: p[0], town: p[1] || '', zip: (m.match(/\b(\d{5})\b(?!.*\d{5})/) || [])[1] || '', address: m.replace(/,\s*USA$/i, '')}; }
    return null;
  }
  async function osm(lat, lon){
    const d = await getJSON(OSM + '?' + qs({format: 'jsonv2', lat, lon, zoom: 18, addressdetails: 1}));
    const a = d && d.address; if(!a) return null;
    const road = a.road || a.pedestrian || a.footway || '';
    if(!road) return null;
    const street = tidy((a.house_number ? a.house_number + ' ' : '') + road);
    const town = tidy(a.village || a.hamlet || a.town || a.city || a.suburb || '');
    const zip = tidy((a.postcode || '').slice(0, 5));
    return {street, town, zip, noNumber: !a.house_number, address: [street, town, zip ? 'NY ' + zip : 'NY'].filter(Boolean).join(', ')};
  }

  function attach(input, opts){
    if(!input || input.dataset.gps) return;
    input.dataset.gps = '1';
    opts = opts || {};
    style();
    const row = document.createElement('div'); row.className = 'gpsrow';
    input.parentNode.insertBefore(row, input); row.appendChild(input);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gpsbtn';
    btn.innerHTML = ICON + '<span class="gl">Find by GPS</span>';
    btn.setAttribute('aria-label', 'Find address by GPS'); btn.title = 'Fill in the address from where you are standing';
    row.appendChild(btn);
    const msg = document.createElement('div'); msg.className = 'gpsmsg'; msg.setAttribute('aria-live', 'polite');
    row.parentNode.insertBefore(msg, row.nextSibling);
    const say = (t, cls) => { msg.textContent = t || ''; msg.className = 'gpsmsg' + (cls ? ' ' + cls : ''); };

    btn.addEventListener('click', async () => {
      btn.disabled = true; say('Getting your location…');
      let pos;
      try{ pos = await position(); }
      catch(e){
        btn.disabled = false;
        if(e && e.code === 1) return say('Location is blocked. Allow location for this site in your phone\'s browser settings, then try again.', 'err');
        if(e && e.message === 'nogeo') return say('This browser can\'t share location. Type the address instead.', 'err');
        return say('Couldn\'t get a GPS fix. Step outside or wait a moment, then try again.', 'err');
      }
      const {latitude: lat, longitude: lon, accuracy: acc} = pos.coords;
      say('Looking up the address…');
      let hit = null;
      try{ hit = await nys(lat, lon); }catch(e){}
      if(!hit){ try{ hit = await osm(lat, lon); }catch(e){} }
      btn.disabled = false;
      const coords = lat.toFixed(6) + ', ' + lon.toFixed(6);
      if(!hit){
        if(!input.value.trim()) input.value = 'GPS ' + coords;
        input.dispatchEvent(new Event('input', {bubbles: true})); input.dispatchEvent(new Event('change', {bubbles: true}));
        return say('No street address found here, so the GPS point was filled in (' + coords + '). Edit it if you know the address.', 'err');
      }
      input.value = hit.address;
      input.dispatchEvent(new Event('input', {bubbles: true})); input.dispatchEvent(new Event('change', {bubbles: true}));
      const rough = acc > 60, warn = hit.noNumber || rough;
      say((warn ? 'Check this: ' : '✓ Found: ') + hit.address +
        (hit.noNumber ? '. No house number at this spot; add it.' : '') +
        (rough ? ` GPS is rough (±${Math.round(acc)} m); confirm the house number.` : '') +
        ` (${coords})`, warn ? 'err' : 'ok');
      try{ if(window.EAVisit) EAVisit.save({gps: coords}); }catch(e){}
      if(opts.onFound) try{ opts.onFound(hit.address, Object.assign({lat, lon, acc}, hit)); }catch(e){}
    });
  }
  return {attach};
})();
