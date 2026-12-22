/* Measured test points and repair procedures for the HVAC tests.
   EA_TESTS['test.step'] = [{k, l: label, at: where / how, u: unit, min, max, spec: expected, type: 'check' | 'info'}]
   EA_PROC[result id] = numbered repair and verification steps shown on the result and in the report.
   Values are general field specs; the unit's service manual and wiring diagram have the final word. */
window.EA_TESTS = {
  'comp.c1': [ {k:'la', l:'Start amps (common lead)', at:'Clamp on C while calling', u:'A', type:'info'}, {k:'ra', l:'Running amps', at:'Clamp on C', u:'A', type:'info'} ],
  'comp.c2': [ {k:'cs', l:'C\u2013S', at:'Compressor terminals, leads off', u:'\u03a9', type:'info'}, {k:'cr', l:'C\u2013R', at:'Compressor terminals, leads off', u:'\u03a9', type:'info'}, {k:'sr', l:'S\u2013R', at:'Should equal C\u2013S + C\u2013R', u:'\u03a9', type:'info'} ],
  'comp.c3': [ {k:'meg', l:'Compressor terminals to copper', at:'500 V megger, leads off', u:'M\u03a9', min:1, spec:'1 M\u03a9 or more (higher is better)'} ],
  'perf.f1': [ {k:'ret', l:'Return air', at:'At the indoor unit', u:'\u00b0F', type:'info'}, {k:'sup', l:'Supply air', at:'At the indoor unit', u:'\u00b0F', type:'info'} ],
  'perf.f4': [ {k:'suc', l:'Suction line temp', at:'At the outdoor service valve', u:'\u00b0F', type:'info'}, {k:'liq', l:'Liquid line temp', at:'At the outdoor service valve', u:'\u00b0F', type:'info'} ],
  'commsdeep.m2': [ {k:'s23', l:'S2\u2013S3 at the outdoor unit, indoor S3 lifted', at:'Outdoor terminal block', u:'V DC', type:'info'} ],
  'gfcideep.g1': [ {k:'cm', l:'Compressor terminals to copper', at:'Leads lifted', u:'M\u03a9', min:1, spec:'1 M\u03a9 or more'}, {k:'ln', l:'Line, disconnect to unit', at:'Each conductor to ground', u:'M\u03a9', min:1, spec:'1 M\u03a9 or more'} ],
  // ----- outdoor fan motor -----
  'ofan.s1': [
    {k:'cav', l:'Fan cavity', at:'Visual, power off', type:'check', spec:'No ice, debris or broken blade'},
    {k:'spin', l:'Fan blade rotation', at:'Turn by hand, power off', type:'check', spec:'Spins freely, no drag or bearing noise'}
  ],
  'ofan.s2': [
    {k:'coil', l:'Outdoor coil', at:'Visual', type:'check', spec:'Clean, air path not blocked'},
    {k:'amb', l:'Heat around the unit', at:'Visual', type:'check', spec:'No dryer vent, other condenser or heat source blowing on it'}
  ],
  'ofan.s3': [
    {k:'hdr', l:'Board header label', at:'Read it off the board or the wiring diagram', type:'info', spec:'e.g. CN___ (fan motor 1)'},
    {k:'conn', l:'Motor harness and connector', at:'Visual and tug test, power off', type:'check', spec:'Fully seated, clean pins, not burnt, harness not chafed'}
  ],
  'ofan.s3b': [
    {k:'bleed', l:'Residual DC after power-off', at:'Fan connector red to black (or the board’s DC bus test points), after waiting', u:'V DC', max:10, spec:'Below 10 V DC before touching'},
    {k:'wind', l:'Motor HV lead to ground', at:'Motor unplugged: motor red to black, ohms', u:'Ω', min:10, spec:'Not a dead short. OL or high is normal for a DC motor with built-in driver'}
  ],
  'ofan.s4': [
    {k:'hv', l:'High-voltage DC motor supply', at:'Board side of the fan connector, red to black, motor unplugged', u:'V DC', min:280, max:400, spec:'About 1.4 × line voltage: roughly 280–400 V DC on 208/230 V units'},
    {k:'vcc', l:'Logic supply (Vcc)', at:'White to black, motor unplugged', u:'V DC', min:13.5, max:16.5, spec:'15 V DC ± 1.5 V on most boards', brand:{'Fujitsu':{spec:'15 V ± 1.5 V (Fujitsu service manual)'}, 'Haier / GE':{spec:'About 15 V DC white to black (Haier); red to black about 310 V, yellow to black 1–4 V running'}}},
    {k:'vsp', l:'Speed command (Vsp)', at:'Yellow to black, motor connected, during a start attempt', u:'V DC', min:1, max:7, spec:'Rises above about 1 V (up to roughly 6.5 V) while the board calls for the fan'},
    {k:'fg', l:'Speed feedback (FG)', at:'Blue to black, motor connected (if fitted)', type:'check', spec:'Pulses while the fan turns; none with a stalled motor'},
    {k:'turn', l:'Fan turns with outputs present', at:'Watch the blade during the start attempt', type:'check', spec:'Blade turns and ramps up'}
  ],
  'ofan.s5': [
    {k:'amps', l:'Outdoor fan amps', at:'Clamp the fan motor lead (if you can) or note the nameplate fan FLA', u:'A', type:'info'},
    {k:'clear', l:'Code stays clear', at:'After 10–15 minutes of running', type:'check', spec:'No code, steady fan speed'}
  ],
  // ----- indoor fan motor -----
  'ifan.s1': [
    {k:'wheel', l:'Blower wheel', at:'Visual and turn by hand, power off', type:'check', spec:'Clean, tight on the shaft, turns freely'},
    {k:'coil', l:'Indoor coil and filters', at:'Visual', type:'check', spec:'Clean, air path not blocked'}
  ],
  'ifan.s2': [
    {k:'conn', l:'Fan motor connector', at:'Indoor board, visual and tug test', type:'check', spec:'Seated, clean pins, not burnt'}
  ],
  'ifan.s3': [
    {k:'hv', l:'Motor supply', at:'Board side of the fan connector per the wiring diagram, motor unplugged', u:'V DC', min:280, max:400, spec:'DC fan: about 280–400 V DC on 208/230 V units (AC fan motors: line voltage)'},
    {k:'vcc', l:'Logic supply (Vcc)', at:'Per the wiring diagram, motor unplugged', u:'V DC', min:13.5, max:16.5, spec:'15 V DC ± 1.5 V on most boards'},
    {k:'vsp', l:'Speed command (Vsp)', at:'Motor connected, fan called for', u:'V DC', min:1, max:7, spec:'Rises above about 1 V while the fan is called for'},
    {k:'turn', l:'Fan turns with outputs present', at:'Watch the wheel', type:'check', spec:'Wheel turns and holds speed'}
  ],
  // ----- temperature sensor -----
  'sensor.s1': [
    {k:'which', l:'Sensor named by the code', at:'From the code lookup or the service manual', type:'info', spec:'e.g. outdoor coil (T3)'}
  ],
  'sensor.s2': [
    {k:'wire', l:'Sensor wire and connector', at:'Visual along the whole run, power off', type:'check', spec:'No pinch, chew, melt or corroded pin'}
  ],
  'sensor.s3': [
    {k:'temp', l:'Temperature at the sensor', at:'Thermometer on the pipe or in the air where the sensor sits', u:'°F', type:'info'},
    {k:'ohm', l:'Sensor resistance', at:'Sensor unplugged, ohms across its two pins', u:'kΩ', type:'info'},
    {k:'open', l:'Not open or shorted', at:'From the reading above', type:'check', spec:'Not OL and not near 0 Ω'},
    {k:'chart', l:'Matches the manual’s chart', at:'Compare resistance to the chart at the measured temperature', type:'check', spec:'Within the chart tolerance'}
  ],
  // ----- overcurrent / voltage / power module -----
  'ipm.s1': [
    {k:'vr', l:'Supply voltage at rest', at:'Outdoor terminal block, L1 to L2', u:'V AC', min:187, max:253, spec:'187–253 V on 208/230 V units (within 10%)'},
    {k:'vs', l:'Voltage during compressor start', at:'Same points, watch the low reading as it starts', u:'V AC', min:187, max:253, spec:'Should not dip below 187 V'}
  ],
  'ipm.s2': [
    {k:'term', l:'Supply and interconnect terminals', at:'Both units and the disconnect, power off', type:'check', spec:'Tight, no heat marks'}
  ],
  'ipm.s3': [
    {k:'ocoil', l:'Outdoor coil and fan', at:'Visual, running', type:'check', spec:'Coil clean, fan running'},
    {k:'icoil', l:'Indoor filters, coil and fan', at:'Visual, running', type:'check', spec:'Clean, fan running'}
  ],
  'ipm.s4': [
    {k:'bleed', l:'Residual DC after power-off', at:'Inverter board DC bus test points', u:'V DC', max:10, spec:'Below 10 V DC before unplugging'},
    {k:'uv', l:'Compressor winding U–V', at:'Compressor leads unplugged, ohms', u:'Ω', type:'info'},
    {k:'vw', l:'Compressor winding V–W', at:'Ohms', u:'Ω', type:'info'},
    {k:'wu', l:'Compressor winding W–U', at:'Ohms', u:'Ω', type:'info'},
    {k:'bal', l:'Windings balanced', at:'Compare the three readings', type:'check', spec:'All low and within about 10% of each other, none open'},
    {k:'meg', l:'Insulation to ground', at:'Megger each compressor terminal to the copper line or ground', u:'MΩ', min:1, spec:'At least 1 MΩ (many makers want 2 MΩ or more)'}
  ],
  // ----- pressure / discharge / charge -----
  'press.s1': [
    {k:'liq', l:'Liquid service valve', at:'Outdoor unit, hex key', type:'check', spec:'Fully open (back-seated), cap on'},
    {k:'gas', l:'Gas / suction service valve', at:'Outdoor unit, hex key', type:'check', spec:'Fully open (back-seated), cap on'}
  ],
  'press.s2': [
    {k:'oc', l:'Outdoor coil and fan', at:'Visual, running', type:'check', spec:'Clean, clear, fan running'},
    {k:'ic', l:'Indoor filters, coil and fan', at:'Visual, running', type:'check', spec:'Clean, fan running'}
  ],
  'press.s3': [
    {k:'leak', l:'Flare joints and valve caps', at:'Indoor and outdoor, look and feel for oil', type:'check', spec:'Dry, no oil stain or frost'},
    {k:'oat', l:'Outdoor air temperature', at:'Thermometer in the shade', u:'°F', type:'info'}
  ],
  // ----- reversing valve -----
  'valve4.s1': [
    {k:'cv', l:'Valve coil voltage', at:'Coil connector at the outdoor board, in the mode that energizes it', u:'V', type:'info'},
    {k:'cvok', l:'Board energizes the coil', at:'Compare to the wiring diagram', type:'check', spec:'Rated coil voltage present when called'}
  ],
  'valve4.s2': [
    {k:'co', l:'Coil resistance', at:'Coil unplugged, ohms', u:'Ω', type:'info', brand:{'Haier / GE':{type:'', min:1100, max:1900, spec:'Haier: about 1.2–1.8 kΩ (1200–1800 Ω)'}}},
    {k:'cook', l:'Coil not open or shorted', at:'From the reading', type:'check', spec:'Not OL, not near 0 Ω; coil seated on the valve'}
  ],
  // ----- communication -----
  'comms.s2': [
    {k:'map', l:'Terminal-for-terminal match', at:'Indoor and outdoor terminal blocks, power off', type:'check', spec:'Every terminal matches at both ends'},
    {k:'tight', l:'Terminals tight', at:'Both ends', type:'check', spec:'No loose or stranded-out conductors'}
  ],
  'comms.s3': [
    {k:'s12', l:'Power terminals at the indoor unit', at:'Indoor terminal block, S1–S2 (or 1–2 / L–N per the diagram)', u:'V AC', min:187, max:253, spec:'Line voltage: 187–253 V on 208/230 V'},
    {k:'s23', l:'Signal terminal', at:'S2–S3 (or the signal pair per the diagram), DC volts, running', type:'check', spec:'Fluctuating DC while the units talk; steady or 0 V means no communication'}
  ],
  'comms.s4': [
    {k:'cable', l:'Interconnect cable', at:'Whole run', type:'check', spec:'Maker’s specified cable (often 14/4 stranded), no splices, not damaged'}
  ],
  // ----- no power -----
  'power.s2': [ {k:'line', l:'Disconnect line side', at:'L1 to L2', u:'V AC', min:187, max:253, spec:'187–253 V on 208/230 V'} ],
  'power.s3': [
    {k:'load', l:'Disconnect load side', at:'L1 to L2, disconnect on', u:'V AC', min:187, max:253, spec:'Same as line side'},
    {k:'ob', l:'Outdoor terminal block', at:'L1 to L2', u:'V AC', min:187, max:253, spec:'Same as line side'}
  ],
  'power.s4': [ {k:'idu', l:'Indoor unit power terminals', at:'S1–S2 (or per diagram)', u:'V AC', min:187, max:253, spec:'Line voltage'} ],
  // ----- conventional unit won't start -----
  'nostart.s1': [ {k:'coil', l:'Contactor coil voltage', at:'Across the coil with a call', u:'V AC', min:22, max:30, spec:'24 V AC nominal (about 22–30 V)'} ],
  'nostart.s3': [ {k:'out', l:'Contactor load side', at:'L1 to L2, pulled in', u:'V AC', min:187, max:253, spec:'Line voltage'} ],
  'nostart.s4': [
    {k:'rated', l:'Capacitor rating', at:'Printed on the capacitor', u:'µF', type:'info'},
    {k:'meas', l:'Measured capacitance', at:'Discharged, leads off, µF meter', u:'µF', type:'info'},
    {k:'tol', l:'Within printed tolerance', at:'Compare measured to rated', type:'check', spec:'Within the ±% printed on it (often ±5% or ±6%)'}
  ],
  // ----- thermostat -----
  'tstat.s2': [ {k:'rc', l:'R to C at the thermostat', at:'AC volts', u:'V AC', min:22, max:30, spec:'24 V AC nominal (about 22–30 V)'} ],
  // ----- GFCI trips -----
  'gfci.s2': [ {k:'meg', l:'Insulation to ground', at:'Unit disconnected; megger compressor leads and the line to the unit', u:'MΩ', min:1, spec:'At least 1 MΩ (most makers want 2 MΩ or more)'} ]
};

window.EA_PROC = {
  e_ofanmotor: [
    'Isolate power at the disconnect and the breaker. Wait 5–10 minutes and confirm under 10 V DC at the fan connector before unplugging anything.',
    'Photograph the old motor’s label. Order the OEM motor by unit model and serial; motor part numbers are often superseded, so confirm the current number with the supplier.',
    'Unplug the motor harness at the board. Support the blade and remove the hub nut; many outdoor fan nuts are left-hand (reverse) thread.',
    'Move the blade, spacers and rubber mounts to the new motor. Set the blade at the same depth on the shaft.',
    'Route the new lead the original way with a downward drip loop, keep it off hot lines and sharp edges, and seat the plug fully.',
    'Check the board outputs with the new motor still unplugged if the old motor was shorted, then connect it.',
    'Close the panels, restore power, run heating and cooling. Confirm the fan ramps up smoothly, holds speed and the code stays clear for 15 minutes.',
    'Some makers (Fujitsu service manuals, for example) call for replacing the main board along with a failed fan motor. Check the manual and warranty terms before ordering.'
  ],
  e_ofanshort: [
    'Leave the motor unplugged. Order the replacement motor (see the motor procedure).',
    'With the shorted motor unplugged, power up and recheck the board’s high-voltage, logic and speed outputs. If any are missing, the board was damaged too.',
    'Install the new motor following the replacement procedure and run a full test.'
  ],
  e_ofanboard: [
    'Isolate power and bleed down under 10 V DC.',
    'Confirm the fan motor isn’t shorted (HV lead to ground) so it won’t damage the new board.',
    'Photograph every connector and any DIP switches or jumpers on the old board; order by unit model and serial.',
    'Swap the board, transfer settings, reconnect every plug, and run heating and cooling with a fan output check.'
  ],
  e_ifanmotor: [
    'Isolate power; bleed down if the indoor board has a DC bus.',
    'Photograph the motor label and order by unit model and serial.',
    'Remove the blower wheel and motor; transfer the wheel and mounts; keep the wheel centered in the housing.',
    'Reconnect, run all fan speeds and confirm no code for 15 minutes.'
  ],
  e_sensorbad: [
    'Order the sensor by unit model (sensors are specific to location and model).',
    'Fit it in the original holder or clip, in full contact with the pipe, and insulate it.',
    'Route the lead away from hot lines and secure it; plug in at the board.',
    'Power cycle for 3 minutes and run; confirm the code stays clear.'
  ],
  e_ipmboard: [
    'Isolate power and bleed down under 10 V DC.',
    'Re-confirm the compressor windings are balanced and not grounded so the new board isn’t damaged.',
    'Photograph wiring, settings and the old board’s part number; order by unit model and serial.',
    'Replace the board with fresh thermal paste on the power module if the kit calls for it; torque all terminals.',
    'Run in both modes, watch current on start, and confirm the code stays clear.'
  ],
  e_pressvalve: [
    'Open both service valves fully (back-seat), replace and snug the caps.',
    'Run 15 minutes and confirm the code stays clear.',
    'If it ran for a while with a valve closed, have the HVAC tech check charge and compressor condition.'
  ],
  e_cap: [
    'Power off, discharge the capacitor, photograph the wiring.',
    'Replace with the same µF rating and the same or higher voltage rating.',
    'Reconnect wire for wire, restore power and confirm the compressor and fan start cleanly; clamp the amps.'
  ],
  e_contactor: [
    'Power off and verify dead; photograph the wiring.',
    'Replace with a contactor of the same coil voltage and equal or higher amp rating.',
    'Restore power, call for cooling and confirm it pulls in and passes line voltage.'
  ]
};
