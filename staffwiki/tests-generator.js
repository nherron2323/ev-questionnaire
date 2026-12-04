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
  'maint.m4': [ {k:'rest', l:'Battery resting voltage', at:'Battery posts', u:'V DC', min:12.4, spec:'12.4 V or more'} ]
};
window.EA_PROC = {
  e_battery: ['Controller to OFF, pull the control fuse, disconnect negative then positive.','Install the battery type and CCA the manual specifies; clean terminals; connect positive then negative; apply protectant.','Reinstall the fuse, clear the alarm, set AUTO and run a manual exercise. Confirm charger voltage rises above resting voltage.'],
  e_fuse: ['Find why the fuse blew: check the charger supply wiring for a short before replacing it.','Replace with the same rating.','Confirm 120 V at the charger input and charging voltage at the battery.'],
  e_solenoid: ['Shut the gas off at the generator; controller OFF and fuse pulled.','Replace the fuel solenoid; use the correct thread sealant for gas.','Leak test every joint you touched with solution, restore gas, start and run under load.'],
  e_oilswitch: ['Confirm oil pressure with a gauge first.','Replace the switch; sealant on threads; reconnect.','Run 10 minutes and confirm no alarm.'],
  e_gas_low: ['Record static and running inlet pressures and the line size and length.','Compare the generator’s BTU demand to the pipe sizing; upsize as needed (licensed plumber where required).','Ask the gas utility to check meter and regulator capacity, or the LP supplier for the regulator.','Retest running pressure under full load.']
};
