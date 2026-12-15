/* Measured test points and repair procedures for the generator tests. Format: see tests-hvac.js. */
window.EA_TESTS = {
  'overcrank.s1': [
    {k:'valve', l:'Gas valve at the generator', at:'Visual', type:'check', spec:'Open'},
    {k:'supply', l:'Fuel supply', at:'Other gas appliances run / LP tank gauge', type:'check', spec:'Supply on; LP tank above about 20%'}
  ],
  'overcrank.s2': [
    {k:'st', l:'Static inlet pressure', at:'Manometer on the generator’s inlet test port, unit off', u:'in. w.c.', type:'info'},
    {k:'run', l:'Running inlet pressure', at:'Same port, while cranking / under load', u:'in. w.c.', type:'info'},
    {k:'ok', l:'Within the spec sheet range', at:'Compare both readings to the model’s spec sheet', type:'check', spec:'Both within range; running drop small', fuel:{LP:{spec:'LP: about 10–14 in. w.c. at the inlet, running (check the spec sheet)'}, NG:{spec:'NG: about 3.5–7 in. w.c. at the inlet, running (check the spec sheet)'}, Diesel:{l:'Fuel supply and filters', at:'Tank level, fuel shutoff, water separator, filters', spec:'Fuel at the injection pump; filters clean; no air in the lines'}}, brand:{'Briggs & Stratton':{spec:'LP 11–14 in. w.c., NG 3.5–7 in. w.c. (Briggs)'}}}
  ],
  'overcrank.s4': [ {k:'cv', l:'Battery voltage while cranking', at:'At the battery posts', u:'V DC', min:10, spec:'Stays above about 10 V while cranking'} ],
  'overcrank.s5': [
    {k:'sol', l:'Fuel solenoid voltage while cranking', at:'At the solenoid connector', u:'V DC', min:10, spec:'Battery voltage (about 10–13 V) while cranking'},
    {k:'click', l:'Solenoid opens', at:'Listen / feel during crank', type:'check', spec:'Audible click'},
    {k:'spark', l:'Spark', at:'Inline spark tester on each plug lead', type:'check', spec:'Strong spark every cylinder'},
    {k:'air', l:'Air filter', at:'Visual', type:'check', spec:'Clean'}
  ],
  'oil.s1': [ {k:'lvl', l:'Oil level', at:'Dipstick, unit level, OFF', type:'check', spec:'At the full mark'} ],
  'oil.s2': [ {k:'psi', l:'Oil pressure with a gauge', at:'Gauge at the pressure switch port, running', u:'psi', type:'info'}, {k:'ok', l:'Pressure within manual spec', at:'Compare to the engine manual', type:'check', spec:'Within spec at running speed'} ],
  'rpm.s1': [ {k:'cv', l:'Battery voltage while cranking', at:'Battery posts', u:'V DC', min:10, spec:'Stays above about 10 V'} ],
  'rpm.s2': [ {k:'run', l:'Inlet pressure under load', at:'Inlet test port, carrying load', u:'in. w.c.', type:'info'}, {k:'ok', l:'Holds within spec under load', at:'Compare to the spec sheet', type:'check', spec:'Does not drop below the minimum', fuel:{LP:{spec:'LP: stays about 10–14 in. w.c. under full load'}, NG:{spec:'NG: stays about 3.5–7 in. w.c. under full load'}}} ],
  'rpm.s3': [ {k:'l1', l:'Load amps L1', at:'Clamp at the generator output', u:'A', type:'info'}, {k:'l2', l:'Load amps L2', at:'Clamp at the generator output', u:'A', type:'info'}, {k:'ok', l:'Within the unit’s rating', at:'Compare to nameplate amps', type:'check', spec:'At or below rated amps'} ],
  'battery.s1': [
    {k:'rest', l:'Resting battery voltage', at:'Battery posts, charger off 10 minutes', u:'V DC', min:12.4, spec:'12.4 V or more (12.6 V+ fully charged)'},
    {k:'load', l:'Load test', at:'Battery load tester', type:'check', spec:'Passes at its CCA rating'},
    {k:'age', l:'Battery date code', at:'Label on the battery', type:'info'}
  ],
  'battery.s2': [ {k:'t1', l:'Charger 120 V supply', at:'At the generator charger input (T1 to neutral on Generac), utility on', u:'V AC', min:108, max:132, spec:'120 V AC ±10%'} ],
  'battery.s4': [ {k:'chg', l:'Battery voltage, charger on', at:'Battery posts, utility on', u:'V DC', min:13, max:14.8, spec:'Higher than resting, about 13–14.5 V', brand:{'Briggs & Stratton':{spec:'About 13.5 V DC with the charger on (Briggs)'}}} ],
  'volts.s1': [ {k:'nl', l:'Output voltage, no load', at:'Generator output L1–L2, main breaker off', u:'V AC', min:228, max:252, spec:'240 V ±5% (228–252 V)'}, {k:'hz', l:'Frequency, no load', at:'Meter Hz at the output', u:'Hz', min:58, max:62.5, spec:'About 60 Hz (58–62.5)'} ],
  'volts.s2': [ {k:'ld', l:'Output voltage, loaded', at:'Generator output L1–L2, carrying the house', u:'V AC', min:216, max:252, spec:'Does not sag below about 216 V'} ],
  'nostart.s2': [ {k:'on', l:'Utility sense, utility on', at:'N1–N2 at the generator (Generac) or per the diagram', u:'V AC', min:216, max:252, spec:'Utility voltage present'}, {k:'off', l:'Utility sense, utility off at the switch', at:'Same points', u:'V AC', max:5, spec:'Drops to about 0 V'} ],
  'transfer.s2': [ {k:'em', l:'Voltage at transfer switch emergency lugs', at:'Generator running', u:'V AC', min:228, max:252, spec:'240 V ±5%'} ],
  'transfer.s4': [ {k:'ll', l:'Voltage at switch load lugs', at:'After transfer', u:'V AC', min:228, max:252, spec:'240 V ±5%'}, {k:'pm', l:'Voltage at panel main', at:'After transfer', u:'V AC', min:228, max:252, spec:'Same as load lugs'} ],
  'retransfer.s1': [ {k:'ut', l:'Utility voltage at the switch', at:'Utility lugs L1–L2', u:'V AC', min:228, max:252, spec:'240 V ±5%, steady'} ],
  'crank.c2': [ {k:'rest', l:'Resting battery voltage', at:'Posts, charger off 10 min', u:'V DC', min:12.4, spec:'12.4 V or more'}, {k:'load', l:'Load test', at:'Battery load tester', type:'check', spec:'Passes at its CCA rating'} ],
  'crank.c3': [ {k:'cv', l:'Battery voltage while cranking', at:'At the posts', u:'V DC', min:9.6, spec:'9.6 V or more (about 10 V+ is healthy)'} ],
  'crank.c4': [ {k:'pd', l:'Positive-side voltage drop while cranking', at:'Battery + post to starter B+ stud', u:'V', max:0.5, spec:'0.5 V or less'} ],
  'crank.c5': [ {k:'gd', l:'Ground-side voltage drop while cranking', at:'Battery \u2013 post to engine block', u:'V', max:0.3, spec:'0.3 V or less'}, {k:'cg', l:'Battery \u2013 to controller ground', at:'While cranking', u:'V', max:0.3, spec:'0.3 V or less'} ],
  'crank.c6': [ {k:'rv', l:'Voltage at the starter relay coil while cranking', at:'Relay coil wire (Generac 56)', u:'V DC', min:10, spec:'Battery voltage'} ],
  'crank.c8': [ {k:'sa', l:'Starter current while cranking', at:'Clamp the starter cable', u:'A', type:'info'}, {k:'hand', l:'Engine turns freely by hand (plugs out)', at:'Flywheel / pull', type:'check', spec:'Turns smoothly'} ],
  'hardstart.h2': [ {k:'out', l:'Regulator outlet pressure while cranking', at:'Regulator outlet test port', u:'in. w.c.', type:'info'} ],
  'hardstart.h5': [ {k:'lash', l:'Valve lash, intake / exhaust', at:'Feeler gauge, engine cold, TDC compression', type:'info'}, {k:'ok', l:'Within the manual spec', at:'Compare each valve', type:'check', spec:'All valves in spec'} ],
  'hardstart.h6': [ {k:'c1', l:'Compression cylinder 1', at:'Plugs out, throttle open', u:'psi', type:'info'}, {k:'c2', l:'Compression cylinder 2', at:'Plugs out, throttle open', u:'psi', type:'info'}, {k:'ok', l:'Within spec and within 10% of each other', at:'Compare to the manual', type:'check', spec:'In spec, cylinders within 10%'} ],
  'spark.k2': [ {k:'gap', l:'Coil air gap', at:'Feeler gauge, coil to flywheel magnets', type:'info'}, {k:'ok', l:'Gap and coil resistance in spec', at:'Compare to the manual', type:'check', spec:'Per the engine manual'} ],
  'solsig.q1': [ {k:'v', l:'Fuel / run output at the controller', at:'Back-probe at the controller connector while cranking', u:'V DC', min:10, spec:'Battery voltage while cranking'} ],
  'alt.a2': [ {k:'r', l:'Rotor resistance', at:'Across the slip rings', u:'\u03a9', type:'info'}, {k:'g', l:'Rotor to shaft', at:'Each ring to the shaft (megger)', u:'M\u03a9', min:1, spec:'Open / megohms'} ],
  'alt.a3': [ {k:'w', l:'Stator winding resistances', at:'Each winding, leads unplugged', type:'info'}, {k:'g', l:'Stator insulation', at:'Each winding to ground (500 V)', u:'M\u03a9', min:1, spec:'1 M\u03a9 or more'} ],
  'alt.a4': [ {k:'f', l:'Field voltage at the brushes', at:'Running, DC across the brushes', u:'V DC', type:'info'} ],
  'atsdeep.t1': [ {k:'v', l:'Voltage at the transfer coil when commanded', at:'Coil terminals', u:'V AC', type:'info'} ],
  'tempdeep.p3': [ {k:'ir', l:'Head temperature (IR) near the sensor', at:'Running under load', u:'\u00b0F', type:'info'}, {k:'ct', l:'Controller temperature reading', at:'Controller display', u:'\u00b0F', type:'info'} ],
  'maint.m4': [ {k:'rest', l:'Battery resting voltage', at:'Battery posts', u:'V DC', min:12.4, spec:'12.4 V or more'} ]
};
/* Generac values (generac-specs.js): rows with gs:'key' take min/max/spec for a Generac unit of known kW;
   rows with only:'Generac' show for Generac units only. */
(function(T){
  function push(id, rows){ T[id] = (T[id] || []).concat(rows); }
  function tag(id, k, gs){ (T[id] || []).forEach(function(r){ if(r.k === k) r.gs = gs; }); }
  tag('volts.s1', 'nl', 'outv');
  tag('alt.a2', 'r', 'rotor');
  push('overcrank.s2', [{k:'gps', l:'Generac: inlet pressure while cranking', at:'Manometer on the inlet port (static port is the one nearest the solenoid)', u:'in. w.c.', gs:'gas', only:'Generac'}]);
  push('rpm.s2', [{k:'gps', l:'Generac: inlet pressure under load', at:'Inlet port, carrying load', u:'in. w.c.', gs:'gas', only:'Generac'}]);
  push('oil.s2', [{k:'gpsi', l:'Generac: oil pressure running', at:'Gauge in place of the pressure switch', u:'psi', gs:'oilpsi', only:'Generac'}, {k:'w86', l:'Generac: Wire 86 to ground, switch disconnected', at:'Wire 86 off the switch, controller powered', u:'V DC', gs:'w86', only:'Generac'}]);
  push('alt.a3', [{k:'g1122', l:'Generac: power winding 11–22', at:'Stator leads off the MLCB and neutral', u:'Ω', gs:'w1122', only:'Generac'}, {k:'g26', l:'Generac: excitation winding 2–6', at:'At the stator connector', u:'Ω', gs:'exc', only:'Generac'}]);
  push('hardstart.h5', [{k:'glash', l:'Generac valve lash', at:'Cold, TDC compression', type:'check', gs:'valve', only:'Generac'}]);
  push('hardstart.h6', [{k:'gcomp', l:'Generac compression vs spec', at:'Highest reading per cylinder', type:'check', gs:'comp', only:'Generac'}]);
  push('crank.c6', [{k:'w18c', l:'Generac: Wire 18 signal while cranking', at:'Back-probe Wire 18, AC volts', u:'V AC', gs:'w18crank', only:'Generac'}]);
  push('solsig.q1', [{k:'gfs', l:'Generac: fuel solenoid resistance', at:'Across the solenoid, wires off', u:'Ω', gs:'fs', only:'Generac'}]);
  T['gfield.f0'] = [{k:'disp', l:'Controller display volts', at:'Output volts screen, MANUAL', u:'V AC', type:'info'}, {k:'mlcb', l:'Meter at the MLCB, 11 to 44', at:'Load side of the main breaker', u:'V AC', gs:'outv'}];
  T['gfield.f1'] = [{k:'w4', l:'Field flash on Wire 4 during start', at:'Wire 4 to battery negative', u:'V DC', gs:'flash'}];
  T['gfield.f2'] = [{k:'w4a', l:'Wire 4A during start (Evolution)', at:'Back-probed, connector plugged in', u:'V DC', type:'info'}, {k:'d1', l:'Diode, one direction', at:'Diode setting, fuse out, connectors off', u:'V', type:'info'}, {k:'d2', l:'Diode, other direction', at:'Leads swapped', type:'check', spec:'OL one way, about 0.5 V the other'}];
  T['gfield.f4'] = [{k:'v26', l:'Wires 2 and 6, max AC', at:'Harness pins, MIN/MAX', u:'V AC', gs:'v26'}, {k:'v1144', l:'Wires 11S and 44S, max AC', at:'Harness pins, MIN/MAX', u:'V AC', gs:'v1144'}, {k:'sa', l:'Rotor amp draw, static', at:'Wire 4 to battery +, DC amps', u:'A', gs:'ramp'}, {k:'ra', l:'Rotor amp draw, running', at:'Same, in MANUAL', u:'A', gs:'ramp'}];
  T['gfield.f_sense'] = [{k:'s11', l:'11S to neutral', at:'Harness, controller unplugged', u:'Ω', max:0.2}, {k:'s44', l:'44S to neutral', at:'Harness, controller unplugged', u:'Ω', max:0.2}];
  T['gfield.f_exc'] = [{k:'h26', l:'2 to 6 at the harness', at:'Controller connector unplugged', u:'Ω', gs:'exc'}, {k:'s26', l:'2 to 6 at the stator connector', at:'STR / C1 unplugged, stator side', u:'Ω', gs:'exc'}];
  T['gfield.f_rotorckt'] = [{k:'r40', l:'Wire 4 to Wire 0 (rotor through the brushes)', at:'Harness', u:'Ω', gs:'rotor'}, {k:'r4g', l:'Wire 4 to ground', at:'Harness', type:'check', spec:'OL'}, {k:'r564', l:'Wire 56 to Wire 4 (field boost path)', at:'56 off the starter relay', type:'check', spec:'A path through the diode (diode reading one way)'}];
  T['gfield.f_rotor'] = [{k:'rr', l:'Rotor, slip ring to slip ring', at:'Brushes off the rings', u:'Ω', gs:'rotor'}, {k:'rg', l:'Positive ring to ground', at:'Brushes off', type:'check', spec:'OL'}];
  T['gfield.f_stator'] = [{k:'w1', l:'11 to 22', at:'Leads isolated', u:'Ω', gs:'w1122'}, {k:'w2', l:'33 to 44', at:'Leads isolated', u:'Ω', gs:'w1122'}, {k:'w3', l:'2 to 6', at:'Stator connector', u:'Ω', gs:'exc'}, {k:'gnd', l:'Each lead to ground', at:'11, 44, 2 (and C1 pins)', type:'check', spec:'All OL'}, {k:'btw', l:'Between windings', at:'2–11, 2–44, 11–44', type:'check', spec:'All OL'}];
  T['gpz.z0'] = [{k:'app', l:'Field Pro output (AN + BN)', at:'Output Voltage box, MANUAL', u:'V AC', type:'info'}, {k:'mlcb', l:'Meter at the MLCB, 11 to 44', at:'Generator side of the MLCB', u:'V AC', gs:'outv'}];
  T['gpz.z_fb'] = [{k:'c40', l:'Wire 4 to 0A continuity (controller side)', at:'Breakout on the controller only', type:'check', spec:'Continuity'}, {k:'w4', l:'Wire 4 to battery negative at start', at:'Breakout in line, MANUAL', u:'V DC', gs:'flash'}];
  T['gpz.z_diode'] = [{k:'d0', l:'Diode 0A → 4', at:'Red 0A, black 4', u:'V', gs:'diode'}, {k:'d2', l:'Diode 2 → 4', at:'Red 2, black 4', u:'V', gs:'diode'}, {k:'d6', l:'Diode 6 → 4', at:'Red 6, black 4', u:'V', gs:'diode'}, {k:'r26', l:'2 to 6 ohms (controller)', at:'Breakout, ohms', type:'check', spec:'Over 1 MΩ'}];
  T['gpz.z_exc'] = [{k:'b26', l:'2 to 6 at the breakout', at:'Harness side, lead resistance subtracted', u:'Ω', gs:'exc'}, {k:'t26', l:'2 to 6 at the terminal block studs', at:'Stator side', u:'Ω', gs:'exc'}, {k:'w2', l:'Wire 2, STR to terminal block', at:'Ohms', u:'Ω', gs:'wire5'}, {k:'w6', l:'Wire 6, STR to terminal block', at:'Ohms', u:'Ω', gs:'wire5'}];
  T['gpz.z_pwm'] = [{k:'hz', l:'AVR PWM, Wire 4 to 0A', at:'Hz setting, running', u:'Hz', gs:'pwm'}];
  T['gpz.z_brush'] = [{k:'a1', l:'Wire 0A, brush 1 to J7', at:'J7 off', u:'Ω', gs:'wire5'}, {k:'a2', l:'Wire 0A, brush 2 to J7', at:'J7 off', u:'Ω', gs:'wire5'}, {k:'b1', l:'Wire 4, brush 1 to J7', at:'J7 off', u:'Ω', gs:'wire5'}, {k:'b2', l:'Wire 4, brush 2 to J7', at:'J7 off', u:'Ω', gs:'wire5'}, {k:'g4', l:'Wire 4 to frame ground', at:'Both brush wires', type:'check', spec:'OL'}, {k:'hold', l:'Across each brush holder', at:'Holder terminals', u:'Ω', gs:'rotor'}];
  T['gpz.z_rotor'] = [{k:'rr', l:'Rotor, ring to ring', at:'Brushes off', u:'Ω', gs:'rotor'}, {k:'rg', l:'Positive ring to ground', at:'Brushes off', type:'check', spec:'No continuity'}];
  T['gpz.z_sense'] = [{k:'an', l:'Field Pro AN', at:'Output Voltage box, MANUAL', u:'V AC', gs:'sense120'}, {k:'bn', l:'Field Pro BN', at:'Output Voltage box, MANUAL', u:'V AC', gs:'sense120'}, {k:'j5', l:'11S to 44S at J5', at:'Fuse out, J5 off', u:'Ω', gs:'w1144'}];
  T['gpz.z_stator'] = [{k:'s1144', l:'11 to 44 at the studs', at:'Leads off MLCB and neutral', u:'Ω', gs:'w1144'}, {k:'s26', l:'2 to 6 at the studs', at:'Terminal block', u:'Ω', gs:'exc'}, {k:'btw', l:'Between windings and to ground', at:'2/6 to 11, 22/33, 44; each to ground', type:'check', spec:'All OL'}];
  T['gpz.z_load'] = [{k:'v', l:'Volts at full load', at:'Output', u:'V AC', min:228, max:252}, {k:'hz', l:'Hz at full load', at:'Output', u:'Hz', min:59, max:61}, {k:'a', l:'Amps per leg', at:'Clamp 11 and 44', u:'A', type:'info'}];
  T['pzsensor.y2'] = [{k:'ref', l:'820A ECM to sensor', at:'Back-probe', u:'Ω', gs:'wire5'}, {k:'gnd', l:'820G ECM to sensor', at:'Back-probe', u:'Ω', gs:'wire5'}, {k:'sig', l:'Signal wire ECM to sensor', at:'Back-probe', u:'Ω', gs:'wire5'}];
  T['pzsensor.y3'] = [{k:'r5', l:'820A to battery ground', at:'ECM powered', u:'V DC', gs:'ref5'}, {k:'g0', l:'820G voltage', at:'ECM powered', type:'check', spec:'No voltage'}];
  T['pzsensor.y4'] = [{k:'s', l:'Signal at the sensor', at:'ECM powered', u:'V DC', gs:'sig'}];
  T['pzsensor.y_ckp'] = [{k:'r', l:'Crank / timing sensor', at:'At the sensor connector', u:'Ω', gs:'ckp'}];
  T['pzsensor.y_etc'] = [{k:'m', l:'Throttle / mixer motor', at:'Mixer side of ETMC', u:'Ω', gs:'etc'}];
  T['pzsensor.y_can'] = [{k:'c', l:'CAN-H to CAN-L', at:'Fuses out, all connected', u:'Ω', gs:'can'}];
  var coil = function(k, l){ return {k:k, l:l, at:'Stepper connector at the controller (through the harness)', u:'\u03a9', min:9.5, max:11.5, spec:'About 10\u201311 \u03a9'}; };
  T['osair.o4'] = [coil('ro','Red to orange'), coil('ry','Red to yellow'), coil('rb','Red to brown'), coil('rk','Red to black'), {k:'rg', l:'Red to ground', at:'Harness side', type:'check', spec:'OL (infinity)'}, {k:'mot', l:'Same readings at the stepper itself (only if one was wrong)', at:'Stepper connector, motor side', type:'info'}];
  var w5 = function(k, l){ return {k:k, l:l, at:'Back-probe ECM to ETMC (ECM side)', u:'\u03a9', max:5, spec:'Under 5 \u03a9'}; };
  var m45 = function(k, l){ return {k:k, l:l, at:'Mixer side of ETMC', u:'\u03a9', min:35, max:45, spec:'About 35\u201345 \u03a9'}; };
  T['ospz.p3'] = [w5('a770a','Wire 770A'), w5('a770b','Wire 770B'), w5('a771a','Wire 771A'), w5('a771b','Wire 771B'), m45('m1','Throttle motor 770A to 771A'), m45('m2','Throttle motor 770B to 771B')];
  T['ospz.p4'] = [w5('b605a','Wire 605A'), w5('b605b','Wire 605B'), w5('b605c','Wire 605C'), w5('b605d','Wire 605D'), m45('c1','Mixer coil 605A to 605B'), m45('c2','Mixer coil 605C to 605D')];
  T['ospz.p5'] = [w5('r820a','Wire 820A (5 V ref)'), w5('r820g','Wire 820G (ground)'), w5('rsig','Position signal wire(s)'), {k:'v5', l:'820A to battery ground, ECM powered', at:'Back-probe', u:'V DC', min:4.75, max:5.25, spec:'About 5 V'}, {k:'vs', l:'Position signal, ECM powered', at:'Back-probe', u:'V DC', min:0.5, max:4.5, spec:'0.5\u20134.5 V'}];
  T['glcrun.r1'] = [{k:'coil', l:'Actuator coil', at:'Actuator unplugged', u:'\u03a9', min:2.38, max:3.22, spec:'About 2.8 \u03a9 \u00b115%'}, {k:'wa', l:'Actuator wire 1, controller to actuator', at:'Both ends unplugged', u:'\u03a9', max:5, spec:'Continuity (under 5 \u03a9)'}, {k:'wb', l:'Actuator wire 2, controller to actuator', at:'Both ends unplugged', u:'\u03a9', max:5, spec:'Continuity (under 5 \u03a9)'}, {k:'sup', l:'Actuator supply, unit powered', at:'At the actuator connector', u:'V DC', min:2.55, max:3.45, spec:'About 3 V DC \u00b115%'}, {k:'sw', l:'Sweeps at power-up and moves freely', at:'Watch the throttle', type:'check', spec:'Sweeps and parks'}];
})(window.EA_TESTS);
window.EA_PROC = {
  e_battery: ['Controller to OFF, pull the control fuse, disconnect negative then positive.','Install the battery type and CCA the manual specifies; clean terminals; connect positive then negative; apply protectant.','Reinstall the fuse, clear the alarm, set AUTO and run a manual exercise. Confirm charger voltage rises above resting voltage.'],
  e_fuse: ['Find why the fuse blew: check the charger supply wiring for a short before replacing it.','Replace with the same rating.','Confirm 120 V at the charger input and charging voltage at the battery.'],
  e_solenoid: ['Shut the gas off at the generator; controller OFF and fuse pulled.','Replace the fuel solenoid; use the correct thread sealant for gas.','Leak test every joint you touched with solution, restore gas, start and run under load.'],
  e_oilswitch: ['Confirm oil pressure with a gauge first.','Replace the switch; sealant on threads; reconnect.','Run 10 minutes and confirm no alarm.'],
  e_gas_low: ['Record static and running inlet pressures and the line size and length.','Compare the generator’s BTU demand to the pipe sizing; upsize as needed (licensed plumber where required).','Ask the gas utility to check meter and regulator capacity, or the LP supplier for the regulator.','Retest running pressure under full load.']
};
