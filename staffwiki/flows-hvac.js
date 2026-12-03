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

/* ---------- component tests, reached from error codes ---------- */
Object.assign(window.EA_FLOWS, {
  ofan: {title:'Outdoor fan motor fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Fan cavity and blade', d:'Unit off at the disconnect. Look into the fan cavity and turn the blade by hand.', warn:'Disconnect off and wait the label time for the inverter to discharge before reaching in.', photo:'Fan blade and cavity', opts:[['Blocked, iced, or blade loose','e_fanblock'],['Motor locked, rough or noisy bearing','e_ofanmotor'],['All pass: spins freely','s2']]},
    s2: {t:'Coil and heat around the motor', d:'Check the outdoor coil and the area around the unit for anything that blocks airflow or heats the motor.', photo:'Outdoor coil and surroundings', opts:[['Coil blocked or heat source nearby','e_ofanheat'],['Pass','s3']]},
    s3: {t:'Motor harness and board connector', d:'Power off. Find the fan motor plug on the outdoor main board (the wiring diagram on the panel names the header). Check it\u2019s fully seated, pins clean and not burnt, and the harness isn\u2019t chafed where it passes through the cabinet.', photo:'Fan connector on the board (header label visible)', opts:[['Loose, burnt or damaged','e_ofanconn'],['Pass','s3b']]},
    s3b: {t:'Bleed-down and motor short check', d:'With power off and the capacitors bled down, unplug the fan motor and check the motor\u2019s high-voltage lead to ground. A DC fan motor with a built-in driver normally reads open or very high; a dead short means the motor\u2019s driver has failed and can damage the board.', warn:'Confirm under 10 V DC before unplugging anything.', opts:[['Motor HV lead shorted to ground','e_ofanshort'],['Pass: not shorted','s4']]},
    s4: {t:'Board outputs to the fan motor', d:'Restore power and call for heating or cooling. Measure at the board side of the fan connector. Typical 5-wire DC fan colors are red = high-voltage DC, black = ground, white = 15 V logic, yellow = speed command (Vsp), blue = speed feedback. Confirm colors on the unit\u2019s wiring diagram.', warn:'High-voltage DC on the board. CAT III meter, one hand, no jewelry.', photo:'Meter on the fan connector', opts:[['Board outputs missing or out of range','e_ofanboard'],['Outputs pass, fan doesn\u2019t turn','e_ofanmotor'],['Fan runs now','s5']]},
    s5: {t:'Run test', d:'Let it run 10\u201315 minutes in the mode that faulted. Watch fan speed and the indicators.', opts:[['Runs steady, code stays clear','e_ofanok'],['Stops or the code comes back','e_ofanmotor']]}
  }},

  ifan: {title:'Indoor fan motor fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Check the blower wheel', d:'Power off. Open the front and turn the blower wheel by hand. Look for a dirty or moldy wheel, something caught, a wheel loose on the shaft, or a rough motor.', photo:'Blower wheel', opts:[['Dirty, blocked or loose wheel','e_ifanclean'],['Motor rough or locked','e_ifanmotor'],['Turns freely and clean','s2']]},
    s2: {t:'Check the fan motor connector', d:'At the indoor board, check the fan motor plug for loose, burnt or corroded pins and chafed wires.', photo:'Fan motor connector', opts:[['Bad connector','e_ifanconn'],['Good','s3']]},
    s3: {t:'Check the board output to the fan', d:'Power on and call for operation. Measure the fan connector outputs listed on the wiring diagram: control supply, speed signal and motor supply. Check the motor’s feedback signal if the diagram shows one.', warn:'Line and high-voltage DC on the board.', read:'Readings at the fan connector', opts:[['Outputs missing','e_ifanboard'],['Outputs correct, fan doesn’t run or no feedback','e_ifanmotor'],['Runs normally now','e_ofanok']]}
  }},

  sensor: {title:'Temperature sensor (thermistor) fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Find the sensor', d:'Use the error code to identify which sensor (room, indoor coil, outdoor air, outdoor coil, discharge, heat sink). Locate it and trace its wire back to the board.', photo:'The sensor and its connector', opts:[['Found it','s2']]},
    s2: {t:'Inspect wire and connector', d:'Power off. Check the plug at the board and the wire along its run: pinched, chewed, melted on a hot line, or a corroded pin.', opts:[['Damage found','e_sensorwire'],['Looks good','s3']]},
    s3: {t:'Measure the sensor', d:'Unplug the sensor and measure its resistance. Note the temperature where the sensor sits (thermometer on the pipe or in the air). Compare to the resistance-temperature chart in the service manual.', read:'Ohms / temperature at sensor', photo:'Meter reading', opts:[['Open (OL) or near 0 Ω','e_sensorbad'],['Way off the chart','e_sensorbad'],['Matches the chart','s4']]},
    s4: {t:'Reconnect and retest', d:'Plug it back in firmly, power cycle for 3 minutes, and run the unit. Does the code return?', opts:[['Code returns with a good sensor','e_sensorboard'],['Clears and stays clear','e_sensorok']]}
  }},

  ipm: {title:'Overcurrent, voltage or power module fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Measure supply voltage', d:'At the outdoor unit terminal block, measure L1–L2 at rest, then during compressor start. It should stay within about 10% of the nameplate voltage.', read:'Volts at rest / during start', photo:'Meter at the terminal block', opts:[['Low, high or drops hard on start','e_ipmsupply'],['Steady and in range','s2']]},
    s2: {t:'Check connections', d:'Power off. Tighten the supply and interconnect terminals at both units and the disconnect. Look for heat discoloration.', photo:'Terminal block', opts:[['Loose or burnt terminal','e_ipmconn'],['Tight and clean','s3']]},
    s3: {t:'Check airflow and fans', d:'Outdoor coil clean, outdoor fan running, indoor filters and coil clean? A blocked coil makes the compressor draw high current.', opts:[['Dirty coil, filters, or a fan not running','e_ipmairflow'],['Airflow is good','s4']]},
    s4: {t:'Test the compressor windings', d:'Power off, wait for the inverter to discharge, unplug the compressor leads. Measure resistance between the three terminals (should be low and equal) and megger each terminal to ground.', warn:'Wait the label time and measure the DC bus before unplugging anything.', read:'U–V / V–W / W–U ohms, MΩ to ground', opts:[['Unequal, open, or shorted to ground','e_ipmcomp'],['Equal and no short to ground','s5']]},
    s5: {t:'When does it trip?', d:'Reconnect, power cycle and run. Note when the code appears.', opts:[['Right at compressor start','e_ipmboard'],['After running a while','e_ipmload']]}
  }},

  press: {title:'Pressure, discharge temperature or charge fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Check the service valves', d:'Especially on a new install: are both service valves at the outdoor unit fully open (back-seated)?', photo:'Service valves', opts:[['A valve is closed or partly closed','e_pressvalve'],['Both fully open','s2']]},
    s2: {t:'Check airflow', d:'Outdoor coil clean and clear of plants, outdoor fan running, indoor filters and coil clean, indoor fan running?', opts:[['Airflow problem found','e_pressair'],['Airflow is good','s3']]},
    s3: {t:'Look for a leak', d:'Check flare joints indoors and out, the service valve caps and the line set for oil stains or frost. Note any refrigerant smell.', photo:'Any oil stain or suspect joint', opts:[['Oil stain or suspected leak','e_handoff'],['Nothing visible','s4']]},
    s4: {t:'Power cycle and run', d:'Power cycle for 3 minutes, then run 15 minutes. Does the code return?', opts:[['Code returns','e_handoff'],['Stays clear','e_pressok']]}
  }},

  valve4: {title:'Reversing (4-way) valve fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Check the coil signal', d:'Run in heat (or the mode the manual says energizes the valve). Measure the voltage at the 4-way valve coil connector on the outdoor board.', read:'Volts at coil', opts:[['No voltage when it should be on','e_valveboard'],['Voltage present','s2']]},
    s2: {t:'Check the coil', d:'Power off. Unplug and measure the coil resistance; check the coil is seated on the valve body.', read:'Coil ohms', photo:'Valve coil', opts:[['Open or shorted coil','e_valvecoil'],['Coil good','e_handoff']]}
  }},

  board: {title:'Control board or memory (EEPROM) fault', equip:'Make, model, error code', start:'s1', steps:{
    s1: {t:'Power cycle', d:'Turn off at the disconnect for 3 minutes, then back on. Does the code return?', opts:[['Clears and stays clear','e_boardok'],['Comes back','s2']]},
    s2: {t:'Inspect the board', d:'Look for water, burn marks, swollen capacitors, insects, or loose plugs. After a board swap, check that jumpers or address/capacity settings were moved from the old board.', photo:'The board', opts:[['Loose plug or settings wrong','e_boardfix'],['Damage or nothing found','e_boardreplace']]}
  }}
});
Object.assign(window.EA_FLOWS._ends, {
  e_ofanshort: {end:true, t:'Outdoor fan motor shorted', fix:['Replace the outdoor fan motor.','Check the board\u2019s fan outputs with the new motor unplugged before connecting it; a shorted motor can take out the board.']},
  e_fanblock: {end:true, t:'Fan blocked, iced or blade loose', fix:['Clear the obstruction or ice; tighten or replace the blade.','If it iced up, check defrost operation.']},
  e_ofanheat: {end:true, t:'Outdoor coil blocked or too hot around the unit', fix:['Clean the coil, clear the area, fix any heat source.','Clear the code and confirm the fan runs steady.']},
  e_ofanconn: {end:true, t:'Fan motor connector or wiring fault', fix:['Repair or replace the connector or wiring.','Retest; check the board output if it returns.']},
  e_ofanboard: {end:true, t:'Outdoor board not driving the fan', fix:['Replace the outdoor main board (match the part number).','Confirm the fan motor isn’t shorted first so it doesn’t kill the new board.']},
  e_ofanmotor: {end:true, t:'Outdoor fan motor failed', fix:['Replace the outdoor fan motor; photograph its label for the part number.','Some makers (Fujitsu) say to replace the main board with it. Check the service manual.']},
  e_ofanok: {end:true, t:'Fan running normally', fix:['Record the readings. If the code returns, the motor or board is intermittent.']},
  e_ifanclean: {end:true, t:'Blower wheel dirty, blocked or loose', fix:['Clean the wheel and coil, tighten the set screw.','Retest airflow.']},
  e_ifanconn: {end:true, t:'Indoor fan connector or wiring fault', fix:['Repair the connector or wiring and retest.']},
  e_ifanboard: {end:true, t:'Indoor board not driving the fan', fix:['Replace the indoor control board.']},
  e_ifanmotor: {end:true, t:'Indoor fan motor failed', fix:['Replace the indoor fan motor (part number from its label).']},
  e_sensorwire: {end:true, t:'Sensor wire or connector damaged', fix:['Repair the wire or replace the sensor; secure it away from hot lines.']},
  e_sensorbad: {end:true, t:'Failed temperature sensor', fix:['Replace the sensor with the correct part; clip it in the original spot and insulate it.']},
  e_sensorboard: {end:true, t:'Sensor tests good, board misreading it', fix:['Replace the control board that reads that sensor.']},
  e_sensorok: {end:true, t:'Cleared after reseating', fix:['Likely a loose connection. Note it; replace the sensor if it returns.']},
  e_ipmsupply: {end:true, t:'Supply voltage problem', fix:['Fix the supply: loose connections, undersized wire, utility voltage.','Record readings for the office.']},
  e_ipmconn: {end:true, t:'Loose or burnt terminal', fix:['Repair or replace the terminal block and wiring; torque.']},
  e_ipmairflow: {end:true, t:'Airflow causing high current', fix:['Clean coils and filters; fix any fan that isn’t running.']},
  e_ipmcomp: {end:true, t:'Compressor winding fault', fix:['Compressor is shorted or open. Refer to the HVAC tech for compressor replacement.']},
  e_ipmboard: {end:true, t:'Outdoor board / power module fault', fix:['Trips at start with good windings and supply: replace the outdoor inverter board (IPM).']},
  e_ipmload: {end:true, t:'Overload after running', fix:['Recheck airflow and charge. Refer to the HVAC tech if airflow is good.']},
  e_pressvalve: {end:true, t:'Service valve closed', fix:['Open both valves fully, replace the caps, and run the unit.','If it ran with a valve closed, have the HVAC tech check the compressor and charge.']},
  e_pressair: {end:true, t:'Airflow causing the pressure fault', fix:['Clean coils and filters, clear plantings, fix fans.']},
  e_pressok: {end:true, t:'Cleared after reset', fix:['Watch for the code to return; refer to the HVAC tech if it does.']},
  e_valveboard: {end:true, t:'Board not energizing the valve', fix:['Replace the outdoor board.']},
  e_valvecoil: {end:true, t:'Failed 4-way valve coil', fix:['Replace the coil.']},
  e_boardok: {end:true, t:'Cleared after power cycle', fix:['Note it. Replace the board if it returns.']},
  e_boardfix: {end:true, t:'Loose plug or board settings', fix:['Reseat plugs; move jumpers or set address/capacity to match the old board.']},
  e_boardreplace: {end:true, t:'Control board fault', fix:['Replace the board with the exact part number.']}
});
