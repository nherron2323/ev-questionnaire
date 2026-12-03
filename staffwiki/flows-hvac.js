/* Step-by-step tests for HVAC troubleshooting. Format: see flows-electrical.js */
window.EA_FLOWS = {
  _ends: {
    e_board: {end:true, t:'Likely control board fault', fix:['Record the error code and readings.','Call the manufacturer’s tech support before ordering a board.']},
    e_handoff: {end:true, t:'Refer to the HVAC tech', fix:['Electrical side is good. Refrigerant or compressor work needs an EPA 608 certified tech.','Put the readings on the report for them.']},
    e_interconnect: {end:true, t:'Interconnect cable fault', fix:['Repair or replace the interconnect with the manufacturer’s specified cable. No splices.','Match S1/S2/S3 terminal for terminal and torque.']}
  },

  power: {title:'No power, nothing runs', equip:'Make, model, indoor/outdoor', start:'s1', steps:{
    s1: {t:'Breaker and disconnect', d:'Check the breaker, the outdoor disconnect and any fuses in it.', photo:'Disconnect, open, with fuses', opts:[['Breaker off or tripped, or fuse blown','e_reset'],['All on and good','s2']]},
    s2: {t:'Line side of the disconnect', d:'Measure L1–L2 on the line side.', read:'Volts', opts:[['No voltage','e_supply'],['About 240 V','s3']]},
    s3: {t:'Load side and outdoor unit', d:'Measure the disconnect load side, then the outdoor unit’s terminal block.', read:'Volts load side / outdoor block', opts:[['No voltage after the disconnect','e_disc'],['240 V at the outdoor unit','s4']]},
    s4: {t:'Power to the indoor unit (ductless)', d:'Measure S1–S2 at the indoor unit.', read:'Volts S1–S2 indoor', opts:[['No voltage','e_interconnect'],['About 240 V','e_board']]}
  }},

  comms: {title:'Indoor and outdoor won’t talk', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Read the error code', d:'From the indoor LED, the remote or the app. Look it up in the service manual.', read:'Error code', photo:'Error code display', opts:[['Communication error','s2'],['Other code','e_code']]},
    s2: {t:'Check the wiring end to end', d:'Power off. Compare the interconnect at both units, terminal for terminal.', warn:'Wait the label time for the inverter to discharge and measure before touching the board.', photo:'Terminal blocks, indoor and outdoor', opts:[['Wires swapped or loose','e_swap'],['Matches and tight','s3']]},
    s3: {t:'Measure the interconnect', d:'Power on. S1–S2 should be about 240 V AC. On Mitsubishi, S2–S3 is DC that moves around while the units talk.', read:'S1–S2 AC / S2–S3 DC', opts:[['No 240 V at the indoor unit','e_interconnect'],['S2–S3 steady or zero','s4'],['Both look normal','e_board']]},
    s4: {t:'Inspect the cable', d:'Look for splices, the wrong cable type, damage or a long run next to line-voltage wiring.', photo:'Cable and any splice', opts:[['Splice, wrong cable or damage','e_interconnect'],['Cable is good','e_board']]}
  }},

  gfci: {title:'Breaker trips on the outdoor unit', equip:'Make, model, breaker type', start:'s1', steps:{
    s1: {t:'When does it trip?', d:'Ask the customer and watch a start.', photo:'Breaker and nameplate', opts:[['When the compressor starts','s2'],['In rain or wet weather','s3']]},
    s2: {t:'Insulation test', d:'Unit disconnected. Megger the compressor leads and the line to the unit.', read:'Lowest reading (MΩ)', opts:[['Low reading','e_compfault'],['Good readings','e_inverter']]},
    s3: {t:'Look for water', d:'Open the disconnect and check the whip and fittings.', photo:'Inside the disconnect', opts:[['Water found','e_water'],['Dry','s2']]}
  }},

  nostart: {title:'Outdoor unit won’t start (conventional)', equip:'Make, model', start:'s1', steps:{
    s1: {t:'24 V at the contactor coil', d:'With a call for cooling or heating, measure across the coil.', read:'Volts at coil', opts:[['No 24 V','e_gotstat'],['24 V present','s2']]},
    s2: {t:'Does the contactor pull in?', photo:'Contactor', opts:[['No','e_contactor'],['Yes','s3']]},
    s3: {t:'Voltage out of the contactor', d:'Measure L1–L2 on the load side of the contactor.', read:'Volts', opts:[['No voltage','e_contactor'],['About 240 V','s4']]},
    s4: {t:'Test the run capacitor', d:'Power off, discharge the capacitor, and test with a microfarad meter.', read:'µF measured / rated', photo:'Capacitor label', opts:[['Outside the printed tolerance','e_cap'],['In tolerance','e_handoff']]}
  }},

  tstat: {title:'Thermostat or low-voltage problem', equip:'Thermostat model, system type', start:'s1', steps:{
    s1: {t:'What’s happening?', photo:'Thermostat wiring', opts:[['Heats in cool mode or cools in heat mode','e_ob'],['Thermostat blank or rebooting','s2'],['Fan won’t shut off','s3']]},
    s2: {t:'24 V and C wire', d:'Measure R to C at the thermostat.', read:'Volts R–C', opts:[['No C wire','e_cwire'],['Low or no voltage','e_transformer']]},
    s3: {t:'Fan setting and G', d:'Is the fan set to ON? Is G energized with no call?', opts:[['Fan set to ON','e_fanset'],['G energized all the time','e_relay']]}
  }},

  normal: {title:'Is it working normally?', equip:'Make, model', start:'s1', steps:{
    s1: {t:'What is the customer seeing?', opts:[['Steam, or the outdoor fan stops in winter','e_defrost'],['Cool-feeling air in heat mode','s2'],['Won’t restart right away','e_delay']]},
    s2: {t:'Measure supply air', d:'Measure supply air temperature at the indoor unit or register.', read:'Supply air temp (°F)', opts:[['About 85 °F or warmer','e_normalheat'],['Much cooler','s3']]},
    s3: {t:'Filters and coil', d:'Check the filters and look for ice on the coil or lines.', photo:'Filters and coil', opts:[['Dirty filters','e_filters'],['Ice or poor output with clean filters','e_handoff']]}
  }},

  water: {title:'Water leaking from an indoor head', equip:'Make, model, location', start:'s1', steps:{
    s1: {t:'Inspect the drain', d:'Check the pan, drain line, pump and whether the head is level.', photo:'Drain and pan', opts:[['Drain clogged','e_drain'],['Condensate pump failed','e_pump'],['Head not level','e_level'],['Coil icing','e_handoff']]}
  }},

  leave: {title:'Before you leave', equip:'Make, model', start:'l1', steps:{
    l1: {t:'Wire and breaker size', d:'Check against the nameplate MCA and MOCP.', photo:'Nameplate', opts:[['Match','l2'],['Don’t match','e_size']]},
    l2: {t:'Disconnect and whip', d:'Disconnect within sight, whip and fittings tight and sealed.', photo:'Disconnect and whip', opts:[['Good','l3']]},
    l3: {t:'Run test', d:'Clear the error code and run the system in heat and cool.', opts:[['Runs in both modes','e_done'],['Problem','e_handoff']]}
  }}
};
Object.assign(window.EA_FLOWS._ends, {
  e_reset: {end:true, t:'Breaker tripped or fuse blown', fix:['Reset or replace and watch a start.','If it trips again, run the "Breaker trips on the outdoor unit" test.']},
  e_supply: {end:true, t:'No power from the panel', fix:['Check the breaker and the circuit from the panel to the disconnect.']},
  e_disc: {end:true, t:'Disconnect or whip fault', fix:['Repair or replace the disconnect or whip.']},
  e_code: {end:true, t:'Unit fault code (not communication)', fix:['Follow the service manual for that code.','Record the code and steps taken.']},
  e_swap: {end:true, t:'Interconnect wired wrong or loose', fix:['Correct the terminals at both ends and torque.','Power cycle at the disconnect for a full minute and retest.']},
  e_compfault: {end:true, t:'Insulation fault in the compressor or line', fix:['Find whether it’s the line or the compressor.','Compressor fault: refer to the HVAC tech.']},
  e_inverter: {end:true, t:'Inverter leakage tripping the GFCI', fix:['Use a GFCI breaker the manufacturer has tested with this unit, or follow the manufacturer’s guidance.','Talk to the inspector before changing protection.']},
  e_water: {end:true, t:'Water in the disconnect or whip', fix:['Dry out, reseal or replace fittings, use proper outdoor-rated parts.']},
  e_gotstat: {end:true, t:'No 24 V call reaching the outdoor unit', fix:[], next:'tstat'},
  e_contactor: {end:true, t:'Failed contactor', fix:['Replace the contactor.']},
  e_cap: {end:true, t:'Failed run capacitor', fix:['Replace with the same µF and voltage rating or higher voltage.']},
  e_ob: {end:true, t:'Reversing valve setting wrong (O vs B)', fix:['Set the thermostat to O or B to match the equipment.']},
  e_cwire: {end:true, t:'No C wire', fix:['Run a C wire or install a C-wire adapter.']},
  e_transformer: {end:true, t:'Weak or failed transformer', fix:['Check the transformer fuse; replace the transformer if output is low.']},
  e_fanset: {end:true, t:'Fan set to ON', fix:['Set to AUTO and show the customer.']},
  e_relay: {end:true, t:'Fan relay or control stuck', fix:['Replace the relay or control board.']},
  e_defrost: {end:true, t:'Normal defrost cycle', fix:['Explain defrost to the customer. No repair needed.']},
  e_delay: {end:true, t:'Normal restart delay', fix:['Explain the compressor protection delay.']},
  e_normalheat: {end:true, t:'Normal heat pump supply temperature', fix:['Explain that heat pump air feels cooler than a furnace.']},
  e_filters: {end:true, t:'Dirty filters', fix:['Clean or replace filters and show the customer how.']},
  e_drain: {end:true, t:'Clogged drain', fix:['Clear and flush the drain line.']},
  e_pump: {end:true, t:'Condensate pump failed', fix:['Replace the pump and test the float.']},
  e_level: {end:true, t:'Indoor head not level', fix:['Re-level the head on its bracket.']},
  e_size: {end:true, t:'Wire or breaker doesn’t match the nameplate', fix:['Correct the wire or breaker size before leaving.']},
  e_done: {end:true, t:'Installation checked and running', fix:['Photos of nameplate, disconnect and terminals are on this report.']}
});
