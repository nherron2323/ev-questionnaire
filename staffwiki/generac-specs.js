/* Generac home-standby service values, keyed by kW, for the generator troubleshooter.
   Values were taken from Generac's diagnostic repair manuals (air-cooled Evolution/Nexus, 0H9172 Rev M;
   liquid-cooled Nexus/Evolution 1.0; air-cooled PowerZone 200, A0004542981 Rev D) and written up in our own words. The manuals themselves are not hosted here:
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

  // ---------- air-cooled Next Gen with PowerZone 200 control (2025+, A0004542981 Rev D) ----------
  // One resistance table for every size (new windings at 68 °F, neutrals connected)
  var PZ_R = {w:[0,0.30], w2:[0.6,1.0], ex:[0.8,1.5], rot:[4,15]};
  var PZ = {
    10:{mlcb:'45 A', amps:42, eng:'G-Force 400, 1 cyl, 459 cc', comp:'about 125 psi (±15%)', oil:'about 1.4 qt with filter', opsi:5},
    14:{mlcb:'60 A', amps:58, eng:'G-Force 800, 2 cyl, 817 cc', comp:'about 161 psi (±15%)', oil:'about 2.5 qt with filter', opsi:10},
    18:{mlcb:'80 A', amps:75, eng:'G-Force 800, 2 cyl, 817 cc', comp:'about 161 psi (±15%)', oil:'about 2.5 qt with filter', opsi:10},
    22:{mlcb:'100 A', amps:92, eng:'G-Force 1000, 2 cyl, 997 cc', comp:'about 187 psi (±15%)', oil:'about 2.2 qt with filter', opsi:10},
    24:{mlcb:'110 A', amps:100, eng:'G-Force 1000, 2 cyl, 997 cc', comp:'about 187 psi (±15%)', oil:'about 2.2 qt with filter', opsi:10},
    26:{mlcb:'125 A', amps:108, eng:'G-Force 1000, 2 cyl, 997 cc', comp:'about 187 psi (±15%)', oil:'about 2.2 qt with filter', opsi:10},
    28:{mlcb:'125 A', amps:116, eng:'G-Force 1000, 2 cyl, 997 cc', comp:'about 187 psi (±15%)', oil:'about 2.2 qt with filter', opsi:10}
  };
  var PZ_ALL = {
    plug:'0.020 in (torque 18 ft-lb)', battery:'Field-supplied AGM powersport battery, Group BTX20L, 310 CCA minimum. Engine stator charges about 10 A at 13.5 V at 3600 rpm; the ECM faults outside 8.5–16.5 V.',
    flash:'Wire 4 to battery negative while starting: about 14 V DC. About 3–4 V = check J7 pins, then the excitation winding. 0 V = J7 pins, then the controller’s internal diodes.',
    pwm:'AVR PWM on Wire 4 to 0A (J7 breakout in line), running: about 2000 Hz. 0 Hz = controller.',
    diode:'Controller unplugged, breakout on the controller only, diode setting: 0A→4, 2→4 and 6→4 each about 0.5 V; 2 to 6 over 1 MΩ. OL on a diode step = controller.',
    sense:'Field Pro Output Voltage: each leg (AN, BN) about 120 V ±5%. One leg reading 120 total with 240 at the MLCB = one sense lead open; 0 in the app with up to 300 V at the MLCB = both open.',
    gas:'NG 3.5–7 in. w.c., LP 10–12 in. w.c. at the shutoff valve inlet. Port 1 = static, Port 2 = running. Under full load it must stay above the minimum and not swing more than about 2 in.',
    sensors:'ECM sensors: 5 V reference on 820A, ground 820G (no voltage on it), signal 0.5–4.5 V. Harness wires under 5 Ω end to end. Crank and timing sensors about 100–200 Ω. Throttle / mixer motor about 35–45 Ω. CAN bus about 60 Ω across CAN-H / CAN-L (two 120 Ω terminators); 120 Ω = one end open.',
    cal:'Voltage, current and utility calibration are set in the Field Pro app (Calibration screen) and only need checking after a controller swap. Current needs a load bank at 20% or more.'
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
    test4:'Fixed excitation (MLCB open, MANUAL): compare the controller display with the meter on 11/SA\u201344/SB at TB1. Both near zero = field flash; display low with 60\u2013160 V on the meter = DPE circuit; starts high then falls = sensing; both 60\u2013160 V = regulator output (Wires 4\u20131).',
    r4:'Field flash resistor R4: gaseous 1.6 L / 2.4 L 15 \u03a9, 4.2 L 25 \u03a9, 4.6 L 50 \u03a9, 6.8 L 25 \u03a9 (150 kW 3-phase 50 \u03a9); diesel 10 \u03a9 (\u00b110%). Diodes DB1 / DB2 about 0.4\u20130.5 V forward, OL reverse.',
    oil:'Oil pressure about 58\u201390 psi running. Switch output 0 V cranking, about 5 V at speed above 10 psi.',
    comp:'Compression standard about 160 psi, minimum about 120 psi at 350 rpm; cylinders within 15 psi.',
    mpu:'Flywheel pickup 700\u20131100 \u03a9. AC output: 1.5 / 1.6 L about 7 V (3600 rpm); 2.4 L about 3 V (1800) or 7 V (3600); 4.2 L about 6 V; 4.6 / 6.8 L and diesel about 5 V (\u00b10.3 V).',
    parts:'Actuator about 3 V DC supply, coil about 2.8 \u03a9 (\u00b115%). Main fuel solenoid about 15 \u03a9, cold-start about 6.7 \u03a9, air/fuel solenoid about 27 \u03a9, starter contactor about 4.6 \u03a9, transfer relay about 110 \u03a9, O2 heater about 5.4 \u03a9. DC charge current to the battery 50 mA\u20132.5 A.'
  };

  function num(v){ var m = String(v == null ? '' : v).match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  // The controller decides the value set; kW alone never does (Next Gen and Evolution share 10–26 kW sizes).
  function cooling(u){
    if(!u) return '';
    if(u.cool) return u.cool;
    var sr = String(u.series || '');
    if(/liquid/i.test(sr)) return 'liquid';
    if(/PZ200|PowerZone|Next ?Gen/i.test(sr)) return 'pz';
    if(/Evolution|Nexus/i.test(sr)) return 'air';
    if(/Gen ?[123]/i.test(sr)) return '';   // pre-Nexus: not covered by these manuals
    // no controller picked: only clear-cut cases
    var m = String(u.model || '').toUpperCase().replace(/\s+/g, ''), kw = num(u.kw);
    if(/^(RG|QT|SG|MG|PG)\d/.test(m) || kw >= 30 || /diesel/i.test(u.fuel || '')) return 'liquid';
    return '';
  }
  function ctrl(u){ var s = String((u && (u.series || u.controller)) || '') + ' ' + String((u && u.model) || ''); return /nexus/i.test(s) ? 'Nexus' : 'Evolution'; }
  function nearestKey(tbl, kw){ if(!kw) return null; if(tbl[kw]) return kw; return null; }
  function row(u){
    if(!u || u.brand !== 'Generac') return null;
    var kw = Math.round(num(u.kw)), c = cooling(u);
    if(c === 'pz'){ var p = PZ[kw]; return {cool:'pz', kw:kw, r:p ? Object.assign({}, PZ_R, p) : null, all:PZ_ALL}; }
    if(c === 'air'){ var r = AC[nearestKey(AC, kw)]; return r ? {cool:'air', kw:kw, r:r, all:AC_ALL} : {cool:'air', kw:kw, r:null, all:AC_ALL}; }
    if(c === 'liquid'){ var t = LC[ctrl(u)], r2 = t[nearestKey(t, kw)] || LC.Evolution[kw] || LC.Nexus[kw]; return {cool:'liquid', kw:kw, r:r2 || null, all:LC_ALL, ctrl:ctrl(u)}; }
    return {cool:'', kw:kw, r:null};
  }
  function rng(a, u){ return a ? (a[0] === a[1] ? 'about ' + a[0] : a[0] + '–' + a[1]) + (u ? ' ' + u : '') : ''; }

  // values a test row can ask for with gs:'key'
  function value(key, u){
    var x = row(u); if(!x) return null;
    var r = x.r || {}, a = x.all || {}, fu = u.fuel, ev = ctrl(u);
    if(x.cool === 'pz'){
      var R = PZ_R, nm = 'Generac Next Gen (PZ200)';
      switch(key){
        case 'rotor': return {min:4, max:15, spec:nm + ' rotor: 4–15 Ω (all sizes); ring to ground no continuity'};
        case 'w1122': return {min:0, max:0.30, spec:nm + ' 11–22 / 33–44: 0–0.30 Ω'};
        case 'w1144': return {min:0.6, max:1.0, spec:nm + ' 11–44 at the stator terminal block: 0.6–1.0 Ω'};
        case 'exc': return {min:0.8, max:1.5, spec:nm + ' excitation 2–6: 0.8–1.5 Ω'};
        case 'outv': return {min:238, max:244, spec:'No load at the MLCB: about 238–244 VAC'};
        case 'hz': return {min:59, max:61, spec:'59–61 Hz'};
        case 'gas': return fu === 'LP' ? {min:10, max:12, spec:'Next Gen LP: 10–12 in. w.c. (Port 1 static, Port 2 running); no erratic swings over 2 in.'} : fu === 'NG' ? {min:3.5, max:7, spec:'Next Gen NG: 3.5–7 in. w.c. (Port 1 static, Port 2 running); no erratic swings over 2 in.'} : {spec:'Next Gen: NG 3.5–7 in. w.c., LP 10–12 in. w.c.'};
        case 'oilpsi': var op = (x.r && x.r.opsi) || 10; return {min:op, spec:'Next Gen: above ' + op + ' psi running (' + (op === 5 ? '459 cc' : '817 / 997 cc') + '). Below that, shut down and call Generac tech support'};
        case 'flash': return {min:12, max:16, spec:'Wire 4 to battery negative while starting: about 14 V DC (3–4 V = J7 pins / excitation winding; 0 V = internal diodes)'};
        case 'pwm': return {min:1500, max:2500, spec:'About 2000 Hz on Wire 4 to 0A while running; 0 Hz = controller'};
        case 'diode': return {min:0.3, max:0.8, spec:'About 0.5 V forward on the diode setting; OL = controller'};
        case 'sense120': return {min:114, max:126, spec:'Each leg in Field Pro: 120 V ±5%'};
        case 'wire5': return {max:5, spec:'Under 5 Ω end to end'};
        case 'ref5': return {min:4.75, max:5.25, spec:'5 V reference with the ECM powered'};
        case 'sig': return {min:0.5, max:4.5, spec:'Signal 0.5–4.5 V DC with the ECM powered'};
        case 'can': return {min:50, max:70, spec:'About 60 Ω across CAN-H / CAN-L; about 120 Ω = one terminator / module end open'};
        case 'ckp': return {min:100, max:200, spec:'Crank / timing sensor: about 100–200 Ω'};
        case 'etc': return {min:35, max:45, spec:'Throttle / mixer motor: about 35–45 Ω'};
        case 'gap': return {spec:'Plug gap 0.020 in, 18 ft-lb'};
        case 'comp': return r.comp ? {spec:nm + ' ' + x.kw + ' kW compression: ' + r.comp} : null;
        case 'charge': return {min:13, max:14.8, spec:'Running battery voltage about 13.5 V (stator charger about 10 A at 3600 rpm)'};
      }
      return null;
    }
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
      case 'oilpsi': return x.cool === 'air' ? {min:30, max:45, spec:'Generac air-cooled: about 35–40 psi running. Under about 4.5 psi, shut it down: lubrication problem'} : {min:58, max:90, spec:'Liquid-cooled: about 58\u201390 psi running (switch closes the alarm below about 10 psi)'};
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
    if(!x.cool){ var pre = /Gen ?[123]/i.test(u.series || ''); return '<details class="tg-codes gs-card"' + (pre ? '' : ' open') + '><summary>Generac service values</summary><p class="hint">' + (pre ? 'Pre-Nexus (Gen 1\u20133) controllers aren\u2019t covered by the manuals we have. Use the unit\u2019s own manual.' : '<b>Pick the controller on the unit screen</b> (Evolution, Nexus, PowerZone PZ200 or liquid-cooled). Next Gen and Evolution come in the same kW sizes but have different values, so kW alone isn\u2019t enough. Or choose here:') + '</p>' + (pre ? '' : '<p class="hint"><select class="gs-cool"><option value="">pick the unit type</option><option value="air">air-cooled Evolution / Nexus</option><option value="pz">air-cooled Next Gen (PowerZone 200)</option><option value="liquid">liquid-cooled</option></select></p>') + '</details>'; }
    if(x.cool === 'pz'){
      li('Unit', 'Air-cooled Next Gen ' + (x.kw ? x.kw + ' kW' : '') + ', PowerZone 200 controller (Field Pro app)');
      li('Rotor (all sizes)', '4–15 Ω; ring to ground: no continuity');
      li('Power winding 11–22 and 33–44', '0–0.30 Ω'); li('11–44 at the stator terminal block', '0.6–1.0 Ω'); li('Excitation 2–6', '0.8–1.5 Ω');
      if(r){ li('Main breaker', r.mlcb); li('Rated amps (LP)', r.amps + ' A'); li('Engine', r.eng); li('Compression', r.comp); li('Oil with filter', r.oil); li('Oil pressure', 'above ' + r.opsi + ' psi running'); }
      else L.push('<li>Next Gen sizes: 10, 14, 18, 22, 24, 26, 28 kW.</li>');
      li('Plug gap', a.plug); li('Output, no load at MLCB', '238–244 VAC, 59–61 Hz; full load about 240 V at 60 Hz');
      li('Field boost', a.flash); li('AVR PWM', a.pwm); li('Internal diodes', a.diode); li('Sensing', a.sense);
      li('Gas', a.gas); li('Battery and charging', a.battery); li('ECM sensors and CAN', a.sensors); li('Calibration', a.cal);
    } else if(x.cool === 'air'){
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
      li('Temperature', a.hiTemp); li('Battery', a.lowBatt); li('Field flash', a.flash); li('Fixed excitation', a.test4); li('Flash resistor and diodes', a.r4); li('Oil', a.oil); li('Compression', a.comp); li('Magnetic pickup', a.mpu); li('Engine parts', a.parts); L.push('<li><b>Step-by-step:</b> on this unit the guide uses the liquid-cooled tests automatically.</li>');
    }
    return '<details class="tg-codes gs-card"><summary>Generac service values for this unit</summary><ul>' + L.join('') + '</ul>' +
      '<p class="hint">Unit type: <select class="gs-cool"><option value="">' + (u.series ? 'from the controller' : 'auto') + ' (' + ({air:'air-cooled Evolution / Nexus', pz:'Next Gen PZ200', liquid:'liquid-cooled'})[x.cool] + ')</option><option value="air"' + (u.cool === 'air' ? ' selected' : '') + '>air-cooled Evolution / Nexus</option><option value="pz"' + (u.cool === 'pz' ? ' selected' : '') + '>air-cooled Next Gen (PowerZone 200)</option><option value="liquid"' + (u.cool === 'liquid' ? ' selected' : '') + '>liquid-cooled</option></select> · From Generac’s diagnostic repair manuals, our wording. New windings at about 68 °F; meters vary. The manual for the exact model wins.</p></details>';
  }

  window.EA_GENSPEC = {PZ:PZ, PZ_R:PZ_R, PZ_ALL:PZ_ALL, AC:AC, AC_ALL:AC_ALL, LC:LC, LC_ALL:LC_ALL, cooling:cooling, row:row, value:value, card:card};
})();
