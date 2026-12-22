/* Guided tests for the generator codes that used to have none: setup / admin codes, controller faults,
   shutdown switches, diesel fuel level, CAN / ECU faults (Generac liquid-cooled), and the leftover
   Kohler, Briggs and Cummins codes. Load after flows-generac-lc.js. */
(function(F){
  var E = F._ends;
  Object.assign(E, {
    e_cfgdone: {end:true, t:'Setting corrected: code cleared', fix:['Record what was set (model, kW, fuel type, exercise time, activation) on this report.','Run the unit in MANUAL, then AUTO, and confirm the code doesn\u2019t come back.']},
    e_cfgcall: {end:true, t:'Setting won\u2019t take: manufacturer support', fix:['The setting can\u2019t be entered or won\u2019t hold after a power cycle. Call the manufacturer\u2019s tech line (below) with the model, serial, firmware version and the code.','Serial number, model sync and activation problems usually need the manufacturer to push a fix or authorize a controller.']},
    e_ctrlharness: {end:true, t:'Loose or damaged controller harness', fix:['Reseat or repair the connector between the boards (display / keypad / main board / ECM) that was loose, corroded or damaged.','Power-cycle (battery and utility off a full minute) and confirm the code is gone.']},
    e_ctrlok: {end:true, t:'Cleared after a power cycle / firmware update', fix:['Note the firmware version before and after on this report.','If the same code comes back, start this test again: it will lead to the controller replacement.']},
    e_ctrlreplace: {end:true, t:'Controller (or display / keypad) failed', fix:['Harness good and the fault returns after a full power cycle and a firmware update: replace the part the code names (controller, display board or keypad).','Before ordering, call the manufacturer\u2019s tech line: some of these are known firmware issues with a fix.','Set model, kW, fuel type, calibration and exercise on the new controller.']},
    e_stopreset: {end:true, t:'Shutdown switch was active: reset', fix:['Release the emergency stop / reset the remote shutdown, then clear the alarm (Generac: OFF, hold OFF about 3 seconds).','Ask the customer why it was pressed; note it on the report.']},
    e_stopwire: {end:true, t:'Shutdown circuit open or shorted', fix:['Repair the E-stop / remote shutdown wiring or the switch itself (it should read closed / normal when not pressed, per the unit\u2019s wiring diagram).','Clear the alarm and run in MANUAL and AUTO.']},
    e_dieselfill: {end:true, t:'Low diesel fuel', fix:['Have the tank filled. Check for water in the fuel and the fuel filter / water separator.','Bleed the fuel system if it ran dry, then run under load.']},
    e_dieselsender: {end:true, t:'Fuel level sender or its wiring', fix:['Tank level is fine but the controller reads low: test the level sender and its wiring to the controller; replace the sender if it reads out of range.']},
    e_tankrupture: {end:true, t:'Fuel in the containment basin', fix:['Treat as a leak: stop and contain it. Find the source (primary tank, fittings, return line). The tank may need replacing.','Notify the customer and follow the site\u2019s spill procedure.']},
    e_canwire: {end:true, t:'CAN bus wiring or terminator fault', fix:['Repair the open / shorted CAN-H or CAN-L wire or the bad connector, or replace the missing terminator.','About 60 \u03a9 across CAN-H and CAN-L with both ends connected (two 120 \u03a9 terminators). Clear the code and run.']},
    e_ecu: {end:true, t:'Engine ECU / ignition module fault', fix:['ECU or ignition module has power, ground and a good CAN bus but still reports the fault: read its own code (J1939 SPN / FMI on diesel) and follow that, or replace the module.','Call the manufacturer\u2019s tech line with the module code before replacing.']},
    e_ecupower: {end:true, t:'ECU / module power or ground missing', fix:['Repair the fuse, relay, power or ground wire feeding the ECU / ignition module. Recheck battery voltage at the module while cranking.']},
    e_o2clear: {end:true, t:'O2 sensor warning', fix:['The warning clears by itself after three clean runs. If it keeps returning, test the O2 sensor and its heater (liquid-cooled: heater about 5.4 \u03a9) and look for exhaust leaks ahead of it.']},
    e_accyload: {end:true, t:'Accessory / controller output overloaded', fix:['An accessory on the controller\u2019s output (load-shed modules, remote panel, monitoring module, relays) is drawing too much or shorted. Disconnect accessories one at a time to find it.','Repair the short or replace the accessory; check the related fuse.']},
    e_mainload: {end:true, t:'Generator overloaded', fix:['Clamp the load: it\u2019s above the unit\u2019s rating. Shed load or add load management, and tell the customer which loads to avoid running together.']},
    e_ambsensor: {end:true, t:'Ambient temperature sensor or its wiring', fix:['Repair the open wire / connector at the controller pin, or replace the sensor if it reads open at its own leads.']},
    e_failstop: {end:true, t:'Fuel or ignition not shutting off', fix:['Fuel solenoid stuck open or still powered, run relay stuck closed, or the ignition kill circuit open: repair the part that stayed on.','Confirm the unit stops within a few seconds of OFF and on a cooldown from AUTO.']}
  });

  Object.assign(F, {
    cfgsetup: {title:'Setup or configuration code (model, fuel, serial, exercise, activation, calibration)', equip:'Model, serial, firmware, app access', start:'c1', steps:{
      c1: {t:'Read the code and the settings', d:'Write down the code and look at the setting it names: model / kW, fuel type, exercise day and time, activation, serial number, or calibration. On Next Gen use the Field Pro app; on Evolution / Nexus the controller menu; on liquid-cooled the controller\u2019s programming menu.', read:'Code / current setting', opts:[['Setting is missing or wrong','c2'],['Setting looks right','c3']]},
      c2: {t:'Enter the correct setting', d:'Set it from the data plate (model, kW, fuel). Activation on Evolution / Nexus needs the activation code for the serial number. Hall calibration: run it from the menu with the unit stopped.', opts:[['Took the setting and the code cleared','e_cfgdone'],['Won\u2019t accept it, or it doesn\u2019t hold','c3']]},
      c3: {t:'Power cycle and retry', d:'Unit OFF, pull the controller fuse (or disconnect the battery) and turn off utility to the unit for a full minute. Restore, then check the setting and the code again.', opts:[['Code cleared','e_cfgdone'],['Code back / setting won\u2019t hold','e_cfgcall']]}
    }},
    ctrlfault: {title:'Controller, display, keypad or memory fault', equip:'Model, serial, firmware, controller part number', start:'k1', steps:{
      k1: {t:'Connections between the boards', d:'Power off (battery and utility). Check the harness and plugs between the display / keypad, the main controller board and (on Next Gen / liquid-cooled) the ECM: seated, no green corrosion, no pushed-back pins, no chafed wires.', photo:'Controller connectors', opts:[['Loose, corroded or damaged','e_ctrlharness'],['All good','k2']]},
      k2: {t:'Full power cycle', d:'Battery disconnected and utility to the unit off for at least one minute. Reconnect and see whether the fault returns (some only show on the next start or exercise).', opts:[['Gone','e_ctrlok'],['Comes back','k3']]},
      k3: {t:'Firmware', d:'Check the firmware version against the manufacturer\u2019s current release (Generac dealer tools / Field Pro; Kohler, Cummins and Briggs dealer software). Update if it\u2019s behind, then power-cycle again.', read:'Firmware before / after', opts:[['Cleared after the update','e_ctrlok'],['Already current, or still returns','e_ctrlreplace']]}
    }},
    shutdown: {title:'Emergency stop or remote shutdown', equip:'Model, serial, any remote E-stop on site', start:'x1', steps:{
      x1: {t:'Is a stop switch pressed?', d:'Check the E-stop on the unit and any remote stop or auxiliary shutdown on the site (building fire panel, remote switch).', photo:'E-stop / remote switch', opts:[['One is pressed or active','e_stopreset'],['None pressed, code stays','x2']]},
      x2: {t:'Shutdown circuit', d:'Power off. Ohm the E-stop / auxiliary shutdown circuit at the controller per the wiring diagram (normally closed: continuity when not pressed; normally open input: OL). Then the wiring to any remote switch.', opts:[['Reads open / shorted when it shouldn\u2019t','e_stopwire'],['Reads normal','ctrlfault:k1']]}
    }},
    dieselfuel: {title:'Diesel fuel level or tank alarm', equip:'Model, tank size, sender type', start:'d1', steps:{
      d1: {t:'Which alarm?', d:'Read the code: low fuel level (warning or alarm), or ruptured tank / fuel in the basin.', opts:[['Low fuel level','d2'],['Ruptured tank / fuel in basin','e_tankrupture']]},
      d2: {t:'Real level vs the controller', d:'Check the tank level with the mechanical gauge or a stick and compare it with the controller\u2019s reading.', read:'Actual % / controller %', opts:[['Tank really is low','e_dieselfill'],['Tank is fine, controller reads low','e_dieselsender']]}
    }},
    gcan: {title:'Generac liquid-cooled: CAN bus or engine ECU / ignition module fault', equip:'Model, serial, engine, module code', start:'n1', steps:{
      n1: {t:'Module power and ground', d:'Back-probe the ECU / ignition module power and ground with the unit powered and while cranking: battery voltage (above about 10 V cranking) and no voltage on ground.', read:'Power / ground volts', opts:[['Missing power or ground','e_ecupower'],['Good','n2']]},
      n2: {t:'CAN bus resistance', d:'Unit powered down (battery off). Ohm CAN-H to CAN-L at the controller connector with everything connected: about 60 \u03a9. About 120 \u03a9 means one terminator / end is open; near 0 means a short.', read:'CAN-H to CAN-L ohms', opts:[['Not about 60 \u03a9','e_canwire'],['About 60 \u03a9','n3']]},
      n3: {t:'Read the module\u2019s own code', d:'Read the active code on the module (diesel: the J1939 SPN / FMI the controller shows). Note it here.', read:'Module code', opts:[['Points to a sensor or wire','glcrun:r0'],['Module fault / nothing else wrong','e_ecu']]}
    }},
    o2warn: {title:'O2 sensor warning (liquid-cooled)', equip:'Model, run hours', start:'w1', steps:{
      w1: {t:'Does it keep coming back?', d:'This warning clears by itself after three clean runs. Check the alarm log for how often it\u2019s logged.', opts:[['First time / rare','e_o2clear'],['Keeps returning','w2']]},
      w2: {t:'Sensor heater and exhaust leaks', d:'Unplug the O2 sensor and ohm the heater (about 5.4 \u03a9 on Generac liquid-cooled). Look for exhaust leaks ahead of the sensor and check fuel pressure under load.', opts:[['Heater out of range','e_o2clear'],['Exhaust leak or fuel pressure off','glcrun:r0'],['All good','e_ecu']]}
    }},
    accyload: {title:'Kohler RDC2: controller main or accessory power output overload', equip:'Model, accessories installed', start:'a1', steps:{
      a1: {t:'Which overload?', d:'Both mean an overcurrent or short on a 12 V output of the controller: MainPwrOverL on the main power output, Accy PwrOver on the accessory output. It is not a generator AC overload.', opts:[['MainPwrOverL (main power output)','a2'],['Accy PwrOver (accessory output)','a3']]},
      a2: {t:'Main power output wiring', d:'Power off. Follow the controller\u2019s main power output wiring per the wiring diagram and look for chafed or pinched wire. Ohm it to ground with the controller end unplugged.', read:'Ohms to ground', opts:[['Short or chafed wire found','e_accyload'],['No short','a3']]},
      a3: {t:'Accessories one at a time', d:'Power off. Disconnect accessories from the controller\u2019s accessory output (load-shed modules, remote annunciator, OnCue / monitoring module, relays) one at a time and power up after each.', opts:[['Clears when one is unplugged','e_accyload'],['Still overloaded with all off','ctrlfault:k1']]}
    }},
    ambsensor: {title:'Briggs GC-1030: ambient temperature sensor circuit open', equip:'Model, serial', start:'t1', steps:{
      t1: {t:'Sensor and wiring at pin 24', d:'Power off. Check the plug and pin 24 at the controller. Ohm the sensor at its own leads, then each wire from the sensor to the controller connector.', read:'Sensor ohms / wire ohms', opts:[['Sensor reads open','e_ambsensor'],['Wire or pin open','e_ambsensor'],['Sensor and wiring good','ctrlfault:k2']]}
    }},
    failstop: {title:'Fails to stop', equip:'Model, fuel', start:'f1', steps:{
      f1: {t:'Does fuel stay on?', d:'Turn the unit OFF and watch: if it keeps running, check whether the fuel solenoid still has 12 V (back-probe its supply).', read:'Solenoid volts after OFF', opts:[['12 V still on the solenoid','f2'],['0 V but it keeps running','f3']]},
      f2: {t:'Run relay / controller output', d:'Find what still feeds the solenoid: a run relay stuck closed, or the controller output stuck on.', opts:[['Relay stuck','e_failstop'],['Controller output stuck on','ctrlfault:k2']]},
      f3: {t:'Solenoid or ignition', d:'With no voltage it should close: a stuck-open solenoid lets gas through. On engines that stop by grounding the ignition, check the kill circuit.', opts:[['Solenoid stuck open / ignition kill open','e_failstop'],['Not found','e_escalate']]}
    }},
    servicefault: {title:'Cummins: service fault (3 blinks)', equip:'Model, serial', start:'b1', steps:{
      b1: {t:'Read the full code', d:'Three blinks marks a service fault: read the two-digit code on the display (or count the next blink group / connect the Cummins service tool), then look that number up here.', read:'Full code', opts:[['Got the number: look it up','e_codelookup2'],['Can\u2019t read it','ctrlfault:k2']]}
    }}
  });
  E.e_codelookup2 = {end:true, t:'Look up the full code', fix:['Close this test, select Cummins in the code lookup and enter the number you counted. Its own step-by-step test starts from there.']};

  // diesel ECU code routes through the liquid-cooled book only when the unit is liquid-cooled
})(window.EA_FLOWS);
