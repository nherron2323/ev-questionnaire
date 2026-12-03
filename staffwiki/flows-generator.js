/* Step-by-step tests for Generator troubleshooting. Format: see flows-electrical.js */
window.EA_FLOWS = {
  _ends: {
    e_gas_low: {end:true, t:'Gas pressure too low under load', fix:['Compare the line size and length to the generator’s BTU demand; upsize the line if needed.','Ask the gas utility to check the meter and regulator size, or the LP supplier for the tank regulator.','Record static and running pressures on the report.']},
    e_overload_gen: {end:true, t:'Generator overloaded', fix:['Review what the customer runs during outages.','Add or adjust load management (load shed modules, smart management).','Quote a larger unit if needed.']},
    e_wire: {end:true, t:'Control wiring fault', fix:['Repair the open or loose control wire and protect it in conduit.','Retest a full transfer.']},
    e_escalate: {end:true, t:'Needs further diagnosis', fix:['Gather the alarm log, run hours and readings on this report.','Call manufacturer tech support or schedule a return with parts.']},
    e_sense: {end:true, t:'Utility sense circuit fault', fix:['Replace the sense fuse in the transfer switch and repair the N1/N2 wiring.','Test: open utility at the switch and confirm the controller sees the loss.']},
    e_ats: {end:true, t:'Transfer switch problem', fix:['Inspect the solenoid, coil and contacts.','Replace parts or the switch; run a full transfer test after.']},
    e_gen_breaker: {end:true, t:'Generator main breaker off or faulty', fix:['Reset it and find out why it tripped (overload, fault).','Replace if it won’t hold or tests bad.']},
    e_utility_gen: {end:true, t:'Utility voltage low or unstable', fix:['Record the readings. The switch won’t retransfer until utility is steady.','Call the utility.']}
  },

  overcrank: {title:'Overcrank: cranks but won’t start', equip:'Model, serial, run hours, alarm', start:'s1', steps:{
    s1: {t:'Check the fuel supply', d:'Is the gas valve at the generator open? Are other gas appliances working? On LP, check the tank level and the tank valve.', warn:'Controller to OFF and pull its control fuse before working on the unit.', photo:'Gas valve (and LP tank gauge)', opts:[['Valve closed or tank empty','e_fueloff'],['Fuel supply is on','s2']]},
    s2: {t:'Measure gas pressure', d:'Manometer on the test port. Read static, then while cranking or running.', read:'Static / running (inches w.c.)', photo:'Manometer reading', opts:[['Within the spec sheet range','s3'],['Low, or drops a lot when running','e_gas_low']]},
    s3: {t:'Check fuel setup', d:'Is the unit set for the fuel it’s on (NG or LP)? Was gas work just done?', opts:[['Wrong fuel selection','e_fuelsel'],['New or opened line, air in it','e_air'],['Setup is right','s4']]},
    s4: {t:'Battery voltage while cranking', d:'Measure at the battery while cranking.', read:'Volts while cranking', opts:[['Below about 10 V or slow cranking','e_gobattery'],['Cranks strong','s5']]},
    s5: {t:'Fuel solenoid, spark, air filter', d:'Check for 12 V at the fuel solenoid while cranking and listen for it to click. Check spark with a tester. Look at the air filter.', photo:'Spark tester or solenoid', opts:[['No 12 V at the solenoid','e_control'],['12 V but the solenoid doesn’t open','e_solenoid'],['No spark','e_ignition'],['Fuel and spark are good','e_escalate']]}
  }},

  oil: {title:'Low oil pressure', equip:'Model, serial, run hours', start:'s1', steps:{
    s1: {t:'Check the oil level', d:'Unit level, controller OFF. Pull the dipstick.', photo:'Dipstick', opts:[['Low','s1b'],['Full','s2']]},
    s1b: {t:'Top up and look for leaks', d:'Top up with the oil in the manual and look around the engine and pan.', photo:'Any leak you found', opts:[['Leak found','e_leak'],['No leak, but it’s using oil','e_burning'],['Topped up and runs normally','e_oillow']]},
    s2: {t:'Confirm pressure with a gauge', d:'Install a gauge at the pressure switch port and run the unit.', read:'Oil pressure (psi)', opts:[['Pressure is good','e_oilswitch'],['Pressure is low','e_oilpump']]}
  }},

  rpm: {title:'Runs rough, surges or dies under load', equip:'Model, serial, alarm', start:'s1', steps:{
    s1: {t:'Battery and connections', d:'Measure battery voltage while cranking and check the terminals.', read:'Volts while cranking', opts:[['Weak battery or loose terminals','e_gobattery'],['Good','s2']]},
    s2: {t:'Gas pressure under load', d:'Manometer on the test port while the generator carries load.', read:'Running pressure under load (inches w.c.)', photo:'Manometer under load', opts:[['Drops below spec','e_gas_low'],['Holds','s3']]},
    s3: {t:'Check the load', d:'Clamp each leg at the generator output.', read:'Amps L1 / L2', opts:[['Over the unit’s rating','e_overload_gen'],['Within rating','s4']]},
    s4: {t:'Air filter, throttle and stepper motor', d:'Inspect the air filter and watch the throttle and stepper under load.', photo:'Air filter and throttle', opts:[['Dirty air filter','e_filter'],['Throttle or stepper sticking or failed','e_stepper'],['All look good','e_escalate']]}
  }},

  battery: {title:'Won’t crank, low battery or charger warning', equip:'Model, battery date', start:'s1', steps:{
    s1: {t:'Load test the battery', d:'Measure resting voltage, then load test.', read:'Resting volts / load test result', photo:'Battery label and date code', opts:[['Fails, or 3+ years old','e_battery'],['Passes','s2']]},
    s2: {t:'Check the charger supply', d:'With utility on, measure 120 V at the unit’s charger supply (T1 to neutral on Generac).', read:'Volts at T1', opts:[['No 120 V','s3'],['120 V present','s4']]},
    s3: {t:'Transfer switch fuse and wiring', d:'Check the T1 fuse in the transfer switch and the wire to the generator.', photo:'Fuse and terminal block', opts:[['Fuse blown','e_fuse'],['Wire open or loose','e_wire']]},
    s4: {t:'Terminals and charger output', d:'Clean and tighten the terminals. Measure battery voltage with the charger running (should rise above resting voltage).', read:'Volts while charging', opts:[['Corroded or loose terminals','e_terminals'],['Charger isn’t charging','e_charger']]}
  }},

  temp: {title:'High temperature shutdown', equip:'Model, run hours', start:'s1', steps:{
    s1: {t:'Inspect airflow', d:'Look at the intake and exhaust louvers, clearances to walls and plantings, and inside the enclosure.', photo:'Unit and its clearances', opts:[['Blocked by debris, snow or plants','e_airflow'],['Rodent nest or chewed wires','e_rodents'],['Clear','s2']]},
    s2: {t:'Check load during outages', d:'Ask what runs during an outage and clamp the output under typical load.', read:'Amps L1 / L2', opts:[['Overloaded','e_overload_gen'],['Normal','e_escalate']]}
  }},

  volts: {title:'Undervoltage or overvoltage', equip:'Model, alarm', start:'s1', steps:{
    s1: {t:'Output with no load', d:'Run the unit with the main breaker off. Measure at the generator output.', read:'Volts L1–L2, no load', opts:[['About 240 V','s2'],['Low or high with no load','s3']]},
    s2: {t:'Output under load', d:'Main breaker on, carrying the house. Measure again.', read:'Volts L1–L2, loaded', opts:[['Sags under load','e_gorpm'],['Steady','e_monitorgen']]},
    s3: {t:'Breakers and sense wiring', d:'Check the main line breaker and the alternator sense wires.', photo:'Breaker and sense connections', opts:[['Breaker problem','e_gen_breaker'],['Sense wiring fault','e_wire'],['Both good','e_escalate']]}
  }},

  nostart: {title:'Power went out and it didn’t start', equip:'Model, alarm', start:'s1', steps:{
    s1: {t:'Check the controller', d:'What mode is it in, and is there an alarm?', photo:'Controller screen', opts:[['OFF or MANUAL','e_mode'],['Alarm showing','e_alarm'],['AUTO, no alarm','s2'],['Screen blank','s1b']]},
    s1b: {t:'Control fuse and battery', d:'Check the 7.5 A control fuse and battery voltage.', read:'Battery volts', opts:[['Fuse blown','e_ctlfuse'],['Battery dead','e_gobattery']]},
    s2: {t:'Test utility sense', d:'Open the utility breaker in the transfer switch. Does the controller see the loss? Measure N1–N2 at the generator.', read:'Volts N1–N2, utility on / off', opts:[['Still sees utility with it off','e_sense'],['Sees the loss but doesn’t start','e_goovercrank'],['Starts and transfers now','e_monitorgen']]}
  }},

  transfer: {title:'Runs but the house has no power', equip:'Model, transfer switch model', start:'s1', steps:{
    s1: {t:'Generator main breaker', d:'Check the main line breaker on the generator.', photo:'Generator breaker', opts:[['Off or tripped','e_gen_breaker'],['On','s2']]},
    s2: {t:'Voltage at the transfer switch', d:'Measure at the switch’s generator (emergency) lugs with the unit running.', warn:'The switch has utility voltage on it too.', read:'Volts at emergency lugs', opts:[['No voltage','e_feed'],['About 240 V','s3']]},
    s3: {t:'Transfer signal', d:'Check the transfer signal at the switch (23/194 on Generac) while the unit runs.', opts:[['No signal','e_signal'],['Signal, but the switch doesn’t move','e_ats'],['Switch transfers','s4']]},
    s4: {t:'Follow the power to the panel', d:'Measure at the switch load lugs and at the panel main.', read:'Volts at load lugs / panel', photo:'Panel main', opts:[['No voltage at load lugs','e_ats'],['At load lugs but not at the panel','e_panelfeed'],['Panel live, some circuits off','e_loadmgmt']]}
  }},

  retransfer: {title:'Won’t go back to utility', equip:'Model, transfer switch model', start:'s1', steps:{
    s1: {t:'Utility voltage at the switch', d:'Measure utility voltage at the switch’s utility lugs.', read:'Volts L1–L2 utility', opts:[['Low or unstable','e_utility_gen'],['Normal','s2']]},
    s2: {t:'Utility sense circuit', d:'Check the sense fuse and N1/N2 wiring.', opts:[['Fuse or wiring fault','e_sense'],['Good','s3']]},
    s3: {t:'Timers', d:'Check the retransfer delay and cooldown settings on the controller.', opts:[['It’s just timing out normally','e_normal'],['Stuck on generator','e_ats']]}
  }},

  link: {title:'Missed exercise or Mobile Link offline', equip:'Model, serial', start:'s1', steps:{
    s1: {t:'What’s the problem?', opts:[['Didn’t run its exercise','s2'],['Mobile Link offline','s3']]},
    s2: {t:'Check date, time and schedule', d:'Look at the controller clock and exercise settings.', photo:'Controller settings', opts:[['Reset by a power loss','e_schedule'],['Set right, still missed','e_alarm']]},
    s3: {t:'Check the connection', d:'Has the Wi-Fi changed? Signal strength at the unit? Cellular module subscription active?', opts:[['Wi-Fi changed or weak','e_wifi'],['Cellular module','e_cell']]}
  }},

  maint: {title:'Maintenance visit', equip:'Model, serial', start:'m1', steps:{
    m1: {t:'Alarm log and run hours', d:'Record the alarm history and run hours.', read:'Run hours', photo:'Controller screen', opts:[['Recorded','m2']]},
    m2: {t:'Oil and filter', d:'Change oil and filter per the manual.', photo:'New oil and filter', opts:[['Done','m3'],['Not due','m3']]},
    m3: {t:'Air filter and spark plugs', d:'Inspect and replace as due. Gap the plugs.', opts:[['Done','m4'],['Not due','m4']]},
    m4: {t:'Battery', d:'Load test and clean the terminals.', read:'Load test result', photo:'Battery date code', opts:[['Passes','m5'],['Replaced','m5']]},
    m5: {t:'Site, pad and gas line', d:'Clear vegetation, check the pad is level, inspect the gas line, sediment trap and flex.', photo:'Unit and surroundings', opts:[['Good','m6']]},
    m6: {t:'Full transfer test', d:'Open utility at the transfer switch. Confirm it starts, transfers and carries load, then restore utility.', opts:[['Started, transferred and carried load','e_maintok'],['Problem during the test','e_maintissue']]}
  }}
};
Object.assign(window.EA_FLOWS._ends, {
  e_fueloff: {end:true, t:'Fuel shut off or tank empty', fix:['Open the valve or arrange an LP delivery.','Bleed the line if needed, start and run a transfer test.']},
  e_fuelsel: {end:true, t:'Wrong fuel selection', fix:['Set the unit for the fuel it’s on per the manual.','Retest under load.']},
  e_air: {end:true, t:'Air in the gas line', fix:['Bleed the line per the manual.','Start and run a transfer test.']},
  e_gobattery: {end:true, t:'Weak battery or slow cranking', fix:[], next:'battery'},
  e_control: {end:true, t:'No fuel solenoid signal', fix:['Check the solenoid wiring and connectors.','Controller fault if the wiring is good: call tech support.']},
  e_solenoid: {end:true, t:'Fuel solenoid not opening', fix:['Replace the fuel solenoid.','Leak test and retest.']},
  e_ignition: {end:true, t:'No spark', fix:['Replace the plugs, then check the ignition module and wiring.']},
  e_leak: {end:true, t:'Oil leak', fix:['Repair the leak and refill.','Note oil type and quantity on the report.']},
  e_burning: {end:true, t:'Engine using oil', fix:['Record oil added and run hours.','Schedule follow-up; consider an engine inspection.']},
  e_oillow: {end:true, t:'Oil was low', fix:['Explain the maintenance schedule to the customer.','Offer a maintenance plan.']},
  e_oilswitch: {end:true, t:'Faulty low oil pressure switch', fix:['Replace the switch and retest.']},
  e_oilpump: {end:true, t:'Low engine oil pressure', fix:['Don’t run it. Engine repair: call tech support or schedule service.']},
  e_filter: {end:true, t:'Dirty air filter', fix:['Replace the air filter and retest under load.']},
  e_stepper: {end:true, t:'Throttle or stepper motor problem', fix:['Clean or replace the stepper motor and linkage.','Retest under load.']},
  e_battery: {end:true, t:'Battery failed', fix:['Replace with the specified battery (group 26R, 12 V on Generac air-cooled).','Clear the alarm and run a manual exercise.']},
  e_fuse: {end:true, t:'Charger supply fuse blown', fix:['Replace the fuse in the transfer switch.','Find out why it blew if it fails again.']},
  e_terminals: {end:true, t:'Corroded or loose battery terminals', fix:['Clean, tighten and protect the terminals.']},
  e_charger: {end:true, t:'Battery charger not charging', fix:['Replace the charger (or controller where the charger is built in).']},
  e_airflow: {end:true, t:'Blocked airflow', fix:['Clear the louvers and enclosure.','Tell the customer the clearances to keep clear.']},
  e_rodents: {end:true, t:'Rodent damage', fix:['Remove nests, repair chewed wiring.','Recommend deterrents.']},
  e_gorpm: {end:true, t:'Voltage sags under load', fix:[], next:'rpm'},
  e_monitorgen: {end:true, t:'Working normally today', fix:['Record readings and the alarm history.','Ask the customer to report the next event with the time.']},
  e_mode: {end:true, t:'Controller not in AUTO', fix:['Set to AUTO and show the customer.','Run a transfer test.']},
  e_alarm: {end:true, t:'Active alarm stopped it', fix:['Run the test for that alarm before clearing it.']},
  e_ctlfuse: {end:true, t:'Control fuse blown', fix:['Replace the 7.5 A fuse. If it blows again, look for a short in the control wiring.']},
  e_goovercrank: {end:true, t:'Won’t start on a call', fix:[], next:'overcrank'},
  e_feed: {end:true, t:'No generator power at the switch', fix:['Check the feeder between generator and switch: terminations and breaker.']},
  e_signal: {end:true, t:'No transfer signal', fix:['Repair the 23/194 control wiring or check the controller output.']},
  e_panelfeed: {end:true, t:'Problem between switch and panel', fix:['Check the feeder, lugs and the panel main.']},
  e_loadmgmt: {end:true, t:'Load management holding circuits off', fix:['Confirm it’s working as designed, and explain it to the customer.','Adjust priorities if needed.']},
  e_normal: {end:true, t:'Normal retransfer and cooldown', fix:['Explain the delays to the customer.']},
  e_schedule: {end:true, t:'Exercise schedule lost', fix:['Reset date, time and exercise day.']},
  e_wifi: {end:true, t:'Mobile Link Wi-Fi disconnected', fix:['Re-run Wi-Fi setup in the app.','Suggest a Wi-Fi extender if the signal is weak.']},
  e_cell: {end:true, t:'Mobile Link cellular issue', fix:['Check the subscription and module status with Generac.']},
  e_maintok: {end:true, t:'Maintenance complete, unit passed', fix:['Set the next service date.']},
  e_maintissue: {end:true, t:'Maintenance found a problem', fix:['Run the matching troubleshooting test and note it here.']}
});
