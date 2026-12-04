/* Measured test points and repair procedures for the electrical tests. Format: see tests-hvac.js. */
window.EA_TESTS = {
  'locate.l4': [ {k:'meg', l:'Cable insulation (500 V)', at:'Run disconnected both ends; H\u2013N, H\u2013G, N\u2013G', u:'M\u03a9', min:1, spec:'Well into the megohms'}, {k:'cont', l:'Continuity each conductor', at:'End to end', type:'check', spec:'Continuous'} ],
  'appl.a2': [ {k:'lk', l:'Highest appliance leakage', at:'Leakage clamp on hot + neutral', u:'mA', max:1, spec:'Under 1 mA'} ],
  'neutral.n1': [ {k:'na', l:'Neutral current with its breaker off', at:'Clamp the neutral at the bar', u:'A', max:0.1, spec:'Zero'} ],
  'neutral.n3': [ {k:'ng', l:'Neutral to ground (500 V)', at:'Neutral lifted at the bar', u:'M\u03a9', min:1, spec:'Megohms once the fault is isolated'} ],
  'dead.s1': [ {k:'brk', l:'Breaker positions', at:'Panel, visual', type:'check', spec:'All fully ON, no trip indicators'} ],
  'dead.s3': [
    {k:'hn', l:'Hot to neutral', at:'At the dead outlet', u:'V AC', min:114, max:126, spec:'114–126 V'},
    {k:'hg', l:'Hot to ground', at:'At the dead outlet', u:'V AC', min:114, max:126, spec:'114–126 V'},
    {k:'ng', l:'Neutral to ground', at:'At the dead outlet', u:'V AC', max:2, spec:'Under 2 V'}
  ],
  'dead.s4b': [ {k:'bv', l:'Breaker output', at:'Breaker terminal to neutral bar, breaker ON', u:'V AC', min:114, max:126, spec:'114–126 V'} ],
  'flicker.s4': [
    {k:'l1', l:'L1 to neutral, loaded', at:'Main lugs, large 120 V load on', u:'V AC', min:114, max:126, spec:'114–126 V'},
    {k:'l2', l:'L2 to neutral, loaded', at:'Main lugs, same time', u:'V AC', min:114, max:126, spec:'114–126 V'},
    {k:'bal', l:'Legs stay balanced', at:'Compare L1 and L2 with the load on and off', type:'check', spec:'Both move together; one up / one down means a neutral problem'}
  ],
  'trips.s3': [ {k:'meg', l:'Insulation resistance (500 V)', at:'Circuit isolated; hot–neutral, hot–ground, neutral–ground', u:'MΩ', min:1, spec:'Well into the megohms; under 1 MΩ points to damage or moisture'} ],
  'trips.s4': [ {k:'amps', l:'Circuit load', at:'Clamp the circuit with normal loads', u:'A', type:'info'}, {k:'ok', l:'Under 80% of the breaker', at:'Compare to breaker size', type:'check', spec:'80% or less of the breaker rating'} ],
  'trips.s6': [ {k:'leak', l:'Leakage current', at:'Clamp hot and neutral together, under load', u:'mA', max:5, spec:'Near 0 mA (a GFCI trips at about 5 mA)'} ],
  'gfci.s1': [ {k:'line', l:'Voltage at LINE terminals', at:'GFCI pulled out, LINE hot to neutral', u:'V AC', min:114, max:126, spec:'114–126 V'} ],
  'gfci.s4': [ {k:'meg', l:'Downstream insulation (500 V)', at:'LOAD side disconnected', u:'MΩ', min:1, spec:'Well into the megohms'} ],
  'ghost.s1': [ {k:'loz', l:'Voltage on LoZ', at:'Low-impedance meter setting', u:'V AC', max:5, spec:'Drops to near 0 V if it’s ghost voltage'} ]
};
window.EA_PROC = {
  e_conn: ['Turn the circuit off, lock out and verify dead (live-dead-live).','Cut back to clean, undamaged conductor; strip to the device’s strip gauge.','Use screw terminals or listed connectors (no backstabs); torque to the device marking.','Replace any heat-damaged device or box; check the other boxes on the run.','Restore power, test every outlet on the circuit, and IR-scan the repair under load.'],
  e_breaker: ['Turn off the main, verify dead at the bus.','Remove the breaker; inspect the bus stab for pitting or burn marks (photograph).','Install a breaker listed for the panel, same type (AFCI/GFCI as required) and rating.','Torque the terminal, restore power and verify voltage and operation under load.'],
  e_device: ['Turn the circuit off and verify dead.','Replace with a tamper-resistant device, AFCI/GFCI where required.','Move wires to screw terminals; torque.','Restore power and test with a receptacle tester (and GFCI test button).'],
  e_badgfci: ['Turn the circuit off and verify dead.','Install a new GFCI (weather-resistant outdoors), feed on LINE, downstream on LOAD.','Restore power, press TEST/RESET, and check downstream outlets trip with it.']
};
