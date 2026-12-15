/* Generac home-standby service values, keyed by kW, for the generator troubleshooter.
   Values were taken from Generac's diagnostic repair manuals (air-cooled Evolution/Nexus, 0H9172 Rev M;
   liquid-cooled Nexus/Evolution 1.0) and written up in our own words. The manuals themselves are not hosted here:
   get them from Generac (dealer portal / GENservice). Readings are for new windings at about 68 °F; meters vary.
   A test row can carry gs:'<key>' and, for a Generac unit with a known kW, testsFor() fills min/max/spec from here. */
(function(){
  // ---------- air-cooled, 60 Hz, Evolution / Nexus ----------
  // w = power winding 11–22 (and 33–44); w2 = 11–44 across both; ex = excitation (DPE) 2–6; rot = rotor (slip rings, or wires 4–0)
  // amp = static / running rotor amp draw in the fixed-excitation test (Test 4); mlcb = main breaker
  var AC = {
    8:  {w:[0.1584,0.1840], w2:[0.3168,0.3680], ex:[0.5517,0.6413], rot:[4.96,5.76], amp:[1.76,2.05], ampHi:2.5, mlcb:'35 A', eng:'GH-410, 1 cyl, 410 cc', plug:'0.030 in', comp:'about 190 psi (±10–15%)', oil:'about 1.5 qt with filter', exer:'12 min at full speed'},
    9:  {w:[0.1580,0.1836], w2:[0.3160,0.3672], ex:[1.0011,1.1634], rot:[6.30,7.32], mlcb:'40 A', eng:'GH-426, 1 cyl, 426 cc', plug:'0.020 in', comp:'60–110 psi (decompression system; won’t show full compression cranking)', oil:'about 1.1 qt with filter', exer:'12 min at full speed'},
    10: {amp:[1.76,2.05], ampHi:2.5},
    11: {w:[0.1584,0.1840], w2:[0.3168,0.3680], ex:[0.5517,0.6414], rot:[4.97,5.76], amp:[1.76,2.05], ampHi:2.5, mlcb:'50 A', eng:'GT-530, 2 cyl, 530 cc', plug:'0.030 in', comp:'about 150 psi (±10–15%)', oil:'about 1.7 qt with filter', exer:'12 min at full speed'},
    12: {amp:[1.46,1.70], ampHi:2.3},
    13: {w:[0.1227,0.1425], w2:[0.2454,0.2850], ex:[0.8506,0.9885], rot:[7.22,8.39], amp:[1.46,1.70], ampHi:2.3, mlcb:'55 A', eng:'GT-990/992, 2 cyl', plug:'0.040 in', comp:'about 165 psi (±10–15%)', oil:'about 1.9 qt with filter'},
    14: {w:[0.1227,0.1425], w2:[0.2454,0.2850], ex:[0.8506,0.9885], rot:[7.22,8.39], amp:[1.46,1.70], ampHi:2.3, mlcb:'60 A', eng:'GT-990/992, 2 cyl', plug:'0.040 in', comp:'about 165 psi (±10–15%)', oil:'about 1.9 qt with filter'},
    15: {w:[0.0758,0.0881], w2:[0.1050,0.1220], ex:[0.7093,0.8243], rot:[8.39,9.72], amp:[1.33,1.54], ampHi:2.3, mlcb:'60 A', eng:'GT-990/992, 2 cyl', plug:'0.040 in', comp:'about 165 psi (±10–15%)', oil:'about 1.9 qt with filter'},
    16: {w:[0.0720,0.0837], w2:[0.1440,0.1674], ex:[0.7093,0.8243], rot:[8.37,9.72], amp:[1.33,1.54], ampHi:2.3, mlcb:'65 A (70 A on 2017+)', eng:'GT-990/992 (GT-999 on 2017+), 2 cyl', plug:'0.040 in', comp:'about 160–165 psi (±10–15%)', oil:'about 1.9 qt with filter', exer:'5 min, low speed (about 2400 rpm)'},
    17: {w:[0.0720,0.0837], w2:[0.1440,0.1674], ex:[0.7093,0.8243], rot:[8.37,9.72], amp:[1.33,1.54], ampHi:2.3, mlcb:'65 A (70 A on 2017+)', eng:'GT-990/992 (GT-999 on 2017+), 2 cyl', plug:'0.040 in', comp:'about 160–165 psi (±10–15%)', oil:'about 1.9 qt with filter', exer:'5 min, low speed (about 2400 rpm)'},
    20: {w:[0.0421,0.0489], w2:[0.0824,0.0978], ex:[0.6121,0.7114], rot:[9.54,11.10], amp:[1.16,1.36], ampHi:2.0, mlcb:'90 A (100 A on 2017+)', eng:'GT-999, 2 cyl', plug:'0.030–0.040 in (the manual’s two tables disagree: go by the engine decal)', comp:'about 160 psi (±10–15%)', oil:'about 1.9 qt with filter', exer:'5 min, low speed (about 2400 rpm)'},
    22: {w:[0.0361,0.0419], w2:[0.0722,0.0838], ex:[0.6392,0.7429], rot:[10.25,11.92], amp:[1.00,1.17], ampHi:2.0, mlcb:'100 A', eng:'GT-999, 2 cyl', plug:'0.030–0.040 in (the manual’s two tables disagree: go by the engine decal)', comp:'about 160 psi (±10–15%)', oil:'about 1.9 qt with filter', exer:'5 min, low speed (about 1950 rpm)'}
  };
  var AC_ALL = {
    out:[240,244], hz:[59,61], cal:'Factory 1024. Stay between 990 and 1040: higher number = lower volts.',
    calKeys:{Evolution:'UP, UP, ESC, DOWN, UP, ESC, UP, ENTER → DEALER EDIT → Calibrate voltage', Nexus:'ESC, UP, UP, ESC, DOWN, UP, ESC, UP, UP, ENTER → EDIT → Calibrate voltage'},
    gasNG:{Evolution:[3.5,7], Nexus:[5,7]}, gasLP:[10,12],
    oilRun:[35,40], lopSwitch:'Opens about 10 psi on V-twins, 8 psi on single-cylinder',
    w86:3.3, hiTemp:'Oil temperature switch closes at about 293 °F (usually blocked airflow)',
    valve:'0.002–0.004 in, cold', magGap:'0.008–0.012 in (about 0.010) on V-twins; fixed on single-cylinder',
    fs1:[15,16], fs2:29, stepper:[10,11],
    w18:{twinCrank:[3,5], twinRun:[14,20], singleCrank:[1.5,2], singleRun:[7,8.5]},
    battery:'Group 26R 12 V 525 CCA minimum (or Group 35 AGM 650 CCA on 2017+). Low-battery warning under 12.1 V for 60 s. Conductance test should show at least 60% of rated CCA.',
    vdrop:'Max drop while cranking: 0.1 V across a connection, 0.2 V on a ground, 0.3 V across a cable or the starter contactor, 0.5 V whole circuit.',
    ct:'CT signal back-probed at the controller: about 0.38 VAC at 25 A, 0.76 at 50 A, 1.13 at 75 A, 1.51 at 100 A.',
    fb:'Field flash: about 12 V DC on Wire 4 (and 4A on Evolution) while starting. Field boost reaches the rotor once the engine passes about 2200 rpm.'
  };

  // ---------- liquid-cooled 1-phase 120/240 V ----------
  // rot = rotor ohms (single value = nominal); w = 11–22 / 33–44; ex = 2–6
  var LC = {
    Evolution: {
      22:{rot:[6.81,6.81], w:[0.0586,0.0680], ex:[0.7073,0.8221], rpm:1800},
      25:{rot:[6.12,7.11], w:[0.0351,0.0409], ex:[0.3807,0.4424], rpm:3600},
      27:{rot:[7.80,7.80], w:[0.0427,0.0497], ex:[0.6615,0.7687], rpm:1800},
      30:{rot:[7.02,8.16], w:[0.0346,0.0402], ex:[0.3915,0.4550], rpm:3600},
      32:{rot:[7.9,9.2], w:[0.0312,0.0362], ex:[0.7401,0.8602], rpm:1800},
      36:{rot:[4.9,5.7], w:[0.0427,0.0497], ex:[0.3662,0.4256], rpm:3600},
      38:{rot:[7.9,9.2], w:[0.0312,0.0362], ex:[0.7401,0.8602], rpm:1800},
      45:{rot:[5.4,6.3], w:[0.0287,0.0333], ex:[0.3493,0.4060], rpm:3600},
      48:{rot:[8.9,10.3], w:[0.0248,0.0288], ex:[0.8631,1.0031], rpm:1800},
      60:{rot:[5.4,6.3], w:[0.0287,0.0333], ex:[0.3493,0.4060], rpm:3600}
    },
    Nexus: {
      22:{rot:[6.81,6.81], w:[0.0586,0.0680], ex:[0.7073,0.8221], rpm:1800},
      25:{rot:[5.94,6.90], w:[0.0370,0.0431], ex:[0.380,0.442], rpm:3600},
      27:{rot:[7.80,7.80], w:[0.0427,0.0497], ex:[0.6615,0.7687], rpm:1800},
      30:{rot:[6.77,7.87], w:[0.0297,0.0347], ex:[0.363,0.421], rpm:3600},
      36:{rot:[7.7,8.5], w:[0.0384,0.0424], ex:[0.602,0.665], rpm:1800},
      45:{rot:[4.6,5.1], w:[0.0610,0.0674], ex:[0.633,0.699], rpm:3600},
      48:{rot:[8.7,9.7], w:[0.0281,0.0311], ex:[0.6289,0.6951], rpm:1800},
      60:{rot:[5.2,5.7], w:[0.0371,0.0410], ex:[0.496,0.548], rpm:3600},
      70:{rot:[1.32,1.46], w:[0.0276,0.0305], ex:[0.3987,0.4633], rpm:1800, exf:[5.59,6.17], exa:[0.388,0.525]},
      80:{rot:[5.8,6.4], w:[0.0218,0.0241], ex:[0.2633,0.3059], rpm:3600, exf:[5.59,6.17], exa:[0.940,1.272]},
      100:{rot:[1.54,1.70], w:[0.0196,0.0217], ex:[0.4330,0.4786], rpm:2300, exf:[5.59,6.17], exa:[0.388,0.525]},
      130:{rot:[2.04,2.20], w:[0.0126,0.0138], ex:[0.3456,0.4018], rpm:3000, exf:[5.59,6.17], exa:[0.388,0.525]},
      150:{rot:[8.2,9.1], w:[0.0090,0.0100], ex:[0.2648,0.3078], rpm:3600, exf:[5.59,6.17], exa:[1.023,1.189]}
    }
  };
  var LC_ALL = {
    gas:[5,14], gasDev:'Pressure shouldn’t move more than about 1 in. w.c. between no load and full load (check the unit’s spec sheet for its exact range).',
    hiTemp:'High-temperature alarm (1400) above about 246 °F coolant for 1 s',
    lowBatt:'Low battery warning under 12.1 V for 60 s; Very Low Battery alarm (2751) under 9 V for 60 s',
    flash:'Field flash circuit: about 10 V DC at the flash point during start; 0 V points to the flash wiring / diodes',
    test4:'Fixed excitation: if the output reads about 60–160 VAC with fixed excitation applied, the rotor and stator are making power and the regulator side is suspect'
  };

  function num(v){ var m = String(v == null ? '' : v).match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  function cooling(u){
    if(!u) return '';
    if(u.cool) return u.cool;
    if(/liquid/i.test(u.series || '')) return 'liquid';
    var m = String(u.model || '').toUpperCase().replace(/\s+/g, ''), kw = num(u.kw);
    if(/^(RG|QT|SG|MG|PG)\d/.test(m) || kw >= 25 || /diesel/i.test(u.fuel || '')) return 'liquid';
    if(kw && kw <= 26) return 'air';
    return '';
  }
  function ctrl(u){ var s = String((u && (u.series || u.controller)) || '') + ' ' + String((u && u.model) || ''); return /nexus/i.test(s) ? 'Nexus' : 'Evolution'; }
  function nearestKey(tbl, kw){ if(!kw) return null; if(tbl[kw]) return kw; return null; }
  function row(u){
    if(!u || u.brand !== 'Generac') return null;
    var kw = Math.round(num(u.kw)), c = cooling(u);
    if(c === 'air'){ var r = AC[nearestKey(AC, kw)]; return r ? {cool:'air', kw:kw, r:r, all:AC_ALL} : {cool:'air', kw:kw, r:null, all:AC_ALL}; }
    if(c === 'liquid'){ var t = LC[ctrl(u)], r2 = t[nearestKey(t, kw)] || LC.Evolution[kw] || LC.Nexus[kw]; return {cool:'liquid', kw:kw, r:r2 || null, all:LC_ALL, ctrl:ctrl(u)}; }
    return {cool:'', kw:kw, r:null};
  }
  function rng(a, u){ return a ? (a[0] === a[1] ? 'about ' + a[0] : a[0] + '–' + a[1]) + (u ? ' ' + u : '') : ''; }

  // values a test row can ask for with gs:'key'
  function value(key, u){
    var x = row(u); if(!x) return null;
    var r = x.r || {}, a = x.all || {}, fu = u.fuel, ev = ctrl(u);
    switch(key){
      case 'rotor': return r.rot ? {min:+(r.rot[0] * 0.9).toFixed(2), max:+(r.rot[1] * 1.1).toFixed(2), spec:'Generac ' + x.kw + ' kW rotor: ' + rng(r.rot, 'Ω') + ' (pass band widened 10% for meter and temperature); to ground = OL'} : null;
      case 'w1122': return r.w ? {min:0, max:+(r.w[1] * 1.5).toFixed(4), spec:'Generac ' + x.kw + ' kW power winding 11–22 / 33–44: ' + rng(r.w, 'Ω') + '. Most meters just show continuity this low; open (OL) = bad'} : null;
      case 'w1144': return r.w2 ? {min:0, max:+(r.w2[1] * 1.5).toFixed(4), spec:'Generac ' + x.kw + ' kW 11–44: ' + rng(r.w2, 'Ω')} : null;
      case 'exc': return r.ex ? {min:+(r.ex[0] * 0.85).toFixed(3), max:+(r.ex[1] * 1.15).toFixed(3), spec:'Generac ' + x.kw + ' kW excitation (DPE) winding 2–6: ' + rng(r.ex, 'Ω')} : null;
      case 'ramp': return r.amp ? {min:+(r.amp[0] - 0.5).toFixed(2), max:+(r.amp[1] + 0.5).toFixed(2), spec:'Generac ' + x.kw + ' kW rotor amp draw: ' + rng(r.amp, 'A DC') + ' (meters can be 0.5 A off). Zero = open rotor circuit; above about ' + r.ampHi + ' A = shorted rotor'} : null;
      case 'outv': return x.cool === 'air' ? {min:236, max:248, spec:'No load at the MLCB: about 240–244 VAC'} : {min:228, max:252, spec:'No load at the breaker: about 240 VAC (within 5% of the data plate)'};
      case 'hz': return {min:59, max:61, spec:'59–61 Hz, steady (3600 rpm 2-pole, 1800 rpm 4-pole)'};
      case 'gas':
        if(x.cool === 'liquid') return {min:5, max:14, spec:'Liquid-cooled Generac gaseous: 5–14 in. w.c. at the regulator inlet; no more than about 1 in. drop from no load to full load (check the spec sheet)'};
        if(fu === 'LP') return {min:10, max:12, spec:'Generac air-cooled LP: 10–12 in. w.c. at the inlet, cranking and under load'};
        if(fu === 'NG') return ev === 'Nexus' ? {min:5, max:7, spec:'Generac Nexus NG: 5–7 in. w.c. at the inlet, cranking and under load'} : {min:3.5, max:7, spec:'Generac Evolution NG: 3.5–7 in. w.c. at the inlet, cranking and under load'};
        return {spec:'Generac air-cooled: NG 3.5–7 in. w.c. (Evolution) or 5–7 (Nexus); LP 10–12 in. w.c. Set the fuel on the unit screen to grade it.'};
      case 'oilpsi': return x.cool === 'air' ? {min:30, max:45, spec:'Generac air-cooled: about 35–40 psi running. Under about 4.5 psi, shut it down: lubrication problem'} : {min:10, spec:'Liquid-cooled: well above 10 psi at rated speed (low-oil alarm trips near 8 psi); see the engine manual'};
      case 'w86': return x.cool === 'air' ? {min:2.8, max:3.8, spec:'About 3.3 V DC from Wire 86 to ground with Wire 86 off the switch'} : null;
      case 'fs': return x.cool === 'air' ? {min:13, max:31, spec:'Generac fuel solenoid: FS1 about 15–16 Ω, FS2 about 29 Ω'} : null;
      case 'stepper': return x.cool === 'air' ? {min:9, max:12, spec:'Evolution stepper, red to orange: about 10–11 Ω; red to ground OL'} : null;
      case 'w18crank': var tw = x.kw > 9; return x.cool === 'air' ? (tw ? {min:3, max:5, spec:'V-twin: about 3–5 VAC on Wire 18 cranking'} : {min:1.5, max:2, spec:'Single-cylinder: about 1.5–2 VAC on Wire 18 cranking'}) : null;
      case 'w18run': var tw2 = x.kw > 9; return x.cool === 'air' ? (tw2 ? {min:14, max:20, spec:'V-twin: about 14–20 VAC on Wire 18 at 3600 rpm'} : {min:7, max:8.5, spec:'Single-cylinder: about 7–8.5 VAC on Wire 18 at 3600 rpm'}) : null;
      case 'flash': return x.cool === 'air' ? {min:10, max:14, spec:'Field flash at Wire 4 (and 4A on Evolution): about 12 V DC (battery voltage) during start'} : {min:9, max:14, spec:'Field flash: about 10 V DC during start'};
      case 'v26': return x.cool === 'air' ? {min:50, spec:'Above 50 VAC between Wires 2 and 6 with fixed excitation (MIN/MAX capture)'} : null;
      case 'v1144': return x.cool === 'air' ? {min:50, spec:'Above 50 VAC between 11S and 44S with fixed excitation (MIN/MAX capture)'} : null;
      case 'gap': return r.plug ? {spec:'Generac ' + x.kw + ' kW plug gap: ' + r.plug} : null;
      case 'comp': return r.comp ? {spec:'Generac ' + x.kw + ' kW compression: ' + r.comp + '. Cylinders within about 10% of each other'} : null;
      case 'valve': return x.cool === 'air' ? {spec:'Valve lash ' + AC_ALL.valve} : null;
    }
    return null;
  }

  function card(u){
    var x = row(u); if(!x) return '';
    var r = x.r, a = x.all, L = [];
    function li(k, v){ if(v) L.push('<li><b>' + k + ':</b> ' + v + '</li>'); }
    if(!x.cool){ return '<details class="tg-codes gs-card"><summary>Generac service values</summary><p class="hint">Enter the unit’s rated kW (and the model number) to see the resistance, rotor-amp, fuel and engine values for it.</p></details>'; }
    if(x.cool === 'air'){
      li('Unit', 'Air-cooled ' + (x.kw ? x.kw + ' kW' : '') + ' (' + ctrl(u) + ')');
      if(r){
        li('Rotor (slip rings, or Wires 4–0)', rng(r.rot, 'Ω'));
        li('Power winding 11–22 and 33–44', rng(r.w, 'Ω'));
        li('Power winding 11–44', rng(r.w2, 'Ω'));
        li('Excitation (DPE) winding 2–6', rng(r.ex, 'Ω'));
        li('Rotor amp draw (Test 4)', r.amp ? rng(r.amp, 'A DC') + '; zero = open rotor circuit; over about ' + r.ampHi + ' A = shorted rotor' : '');
        li('Main breaker', r.mlcb); li('Engine', r.eng); li('Plug gap', r.plug); li('Compression', r.comp); li('Oil with filter', r.oil); li('Exercise', r.exer);
      } else L.push('<li>No winding table for ' + (x.kw || '?') + ' kW in our list: check the manual.</li>');
      li('Output, no load at MLCB', '240–244 VAC, 59–61 Hz');
      li('Voltage calibration', a.cal + ' Evolution keys: ' + a.calKeys.Evolution + '. Nexus keys: ' + a.calKeys.Nexus + '.');
      li('Gas at the inlet', 'NG 3.5–7 in. w.c. (Evolution) or 5–7 (Nexus); LP 10–12 in. w.c.; cranking and under load');
      li('Oil pressure', '35–40 psi running. ' + a.lopSwitch + '. Wire 86 about 3.3 V DC with the switch off.');
      li('Temperature', a.hiTemp); li('Valve lash', a.valve); li('Magneto gap', a.magGap);
      li('Wire 18 (ignition / speed signal)', 'V-twin 3–5 VAC cranking, 14–20 VAC running; single-cylinder 1.5–2 VAC cranking, 7–8.5 VAC running');
      li('Fuel solenoid', 'FS1 15–16 Ω, FS2 about 29 Ω'); li('Stepper motor', 'Red–orange about 10–11 Ω, red to ground OL');
      li('Field flash', a.fb); li('Battery', a.battery); li('Voltage drop while cranking', a.vdrop); li('Current transformers', a.ct);
    } else {
      li('Unit', 'Liquid-cooled ' + (x.kw ? x.kw + ' kW' : '') + ' (' + (x.ctrl || 'Evolution') + ', 1-phase 120/240 V values)');
      if(r){
        li('Rotor', rng(r.rot, 'Ω') + (r.rpm ? ' (' + r.rpm + ' rpm unit)' : ''));
        li('Power winding 11–22 and 33–44', rng(r.w, 'Ω'));
        li('Excitation (DPE) winding 2–6', rng(r.ex, 'Ω'));
        if(r.exf) li('Brushless exciter field / armature', rng(r.exf, 'Ω') + ' / ' + rng(r.exa, 'Ω'));
      } else L.push('<li>No winding table for ' + (x.kw || '?') + ' kW in our list (3-phase values are in the manual).</li>');
      li('Gas at the regulator inlet', '5–14 in. w.c. ' + a.gasDev);
      li('Temperature', a.hiTemp); li('Battery', a.lowBatt); li('Field flash', a.flash); li('Fixed excitation', a.test4);
    }
    return '<details class="tg-codes gs-card"><summary>Generac service values for this unit</summary><ul>' + L.join('') + '</ul>' +
      '<p class="hint">Cooling: <select class="gs-cool"><option value="">auto (' + (x.cool === 'air' ? 'air-cooled' : 'liquid-cooled') + ')</option><option value="air"' + (u.cool === 'air' ? ' selected' : '') + '>air-cooled</option><option value="liquid"' + (u.cool === 'liquid' ? ' selected' : '') + '>liquid-cooled</option></select> · From Generac’s diagnostic repair manuals, our wording. New windings at about 68 °F; meters vary. The manual for the exact model wins.</p></details>';
  }

  window.EA_GENSPEC = {AC:AC, AC_ALL:AC_ALL, LC:LC, LC_ALL:LC_ALL, cooling:cooling, row:row, value:value, card:card};
})();
