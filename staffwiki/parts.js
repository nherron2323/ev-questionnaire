/* Replacement part suggestions shown when a guided test ends on a failed component.
   Row: {brand, model (regex, optional), ends: [result ids], part, desc, fit, note, src}
     fit: 'model'  = matched to this model number (still confirm on the unit's parts list)
          'common' = the usual part for this brand/family; varies by engine or build, confirm first
          'spec'   = no single part number; buy to this spec
   EA_PART_WORDS gives the search words for each result, used for the "Look up the part" link. */
window.EA_PARTS = [
  // ---------- HVAC ----------
  {brand:'Fujitsu', model:/^AOU36RLXFZH/, ends:['e_ofanmotor', 'e_ofanshort'], part:'9604173011', desc:'Outdoor DC fan motor (supersedes 9603496012)', fit:'model',
   note:'Fujitsu advises replacing the outdoor main PCB along with the motor when the motor has shorted. Check the label on the old motor; part numbers get superseded.', src:'33 Broadway diagnostic report (Fujitsu AOU36RLXFZH)'},
  {brand:'*', ends:['e_cap'], part:'Match the old capacitor', desc:'Run capacitor: same µF (each section on a dual cap) and the same or higher voltage (370 / 440 V)', fit:'spec', note:'Read the old can’s label before you pull it. A 440 V cap can replace a 370 V one, not the reverse.'},
  {brand:'*', ends:['e_contactor'], part:'Match the old contactor', desc:'Contactor: same coil voltage (usually 24 V AC), poles and FLA / LRA rating or higher', fit:'spec'},
  {brand:'*', ends:['e_transformer'], part:'Match the old transformer', desc:'Control transformer: same primary voltage, 24 V secondary, same or higher VA', fit:'spec'},

  // ---------- Generators ----------
  {brand:'Generac', ends:['e_fuse', 'e_ctlfuse'], part:'0D7178T', desc:'7.5 A ATO control fuse (brown)', fit:'common',
   note:'Used in pre-Nexus 2008-style, Nexus and Evolution controllers. If it blows again right away, find the short before replacing it again.', src:'https://shop.gentekpower.com/products/generac-0d7178t-7-5a-ato-fuse-for-air-cooled-liquid-cooled-controllers'},
  {brand:'Generac', ends:['e_battery', 'e_gobattery'], part:'Group 26R, 540 CCA (or Group 35 AGM, 650 CCA)', desc:'12 V starting battery for air-cooled units (Generac 26R: 0H3421S)', fit:'spec',
   note:'PowerPact takes a Group U1, 300 CCA minimum. Some units don’t charge AGM batteries: check the manual. Liquid-cooled: check the spec sheet.', src:'https://support.generac.com/articles/Knowledge/What-Battery-Do-I-Need-for-My-Home-Standby-Generator'},
  {brand:'Generac', ends:['e_oilswitch'], part:'0D9235BSRV', desc:'Low oil pressure switch kit, 5 psi (air-cooled)', fit:'common',
   note:'Varies by engine: other air-cooled engines use 0L2917A (5 psi, replaces 0H1315) or G099236 (8 psi, older Guardian). Confirm on the model’s parts list.', src:'https://www.ebay.com/p/1900256596'},
  {brand:'Generac', ends:['e_solenoid'], part:'0F5022', desc:'Fuel solenoid (common on Guardian air-cooled)', fit:'common',
   note:'Fuel solenoids vary by model and fuel. Confirm on the model’s parts list before ordering.', src:'https://apelectric.com/generac-0f5022-fuel-solenoid'},
  {brand:'Briggs & Stratton', ends:['e_battery', 'e_gobattery'], part:'Group 26R', desc:'12 V starting battery', fit:'spec', note:'Check the owner’s manual for the minimum CCA.'},
  {brand:'Kohler', ends:['e_battery', 'e_gobattery'], part:'Group 51', desc:'12 V starting battery (residential air-cooled)', fit:'spec', note:'Check the spec sheet for the minimum CCA.'},

  // ---------- Electrical ----------
  {brand:'*', ends:['e_breaker'], part:'Same brand and type as the panel', desc:'Breaker listed for that panel (e.g. Square D QO vs Homeline, Eaton BR vs CH), same amps, poles and AFCI / GFCI type', fit:'spec', note:'Read the panel label for the listed breaker types. Don’t mix brands unless the breaker is classified for that panel.'},
  {brand:'*', ends:['e_badgfci'], part:'GFCI receptacle, tamper-resistant', desc:'15 or 20 A to match the circuit; weather-resistant (WR) outdoors and in wet locations', fit:'spec'},
  {brand:'*', ends:['e_device'], part:'Tamper-resistant receptacle or switch', desc:'Match the circuit amps; AFCI / GFCI protection where now required', fit:'spec'}
];
window.EA_PART_WORDS = {
  e_ofanmotor:'outdoor fan motor', e_ofanshort:'outdoor fan motor', e_ofanboard:'outdoor main control board PCB', e_ifanmotor:'indoor fan motor', e_ifanboard:'indoor control board PCB',
  e_sensorbad:'thermistor sensor', e_sensorboard:'control board PCB', e_ipmboard:'outdoor inverter board PCB', e_valvecoil:'4-way reversing valve coil', e_valveboard:'outdoor control board PCB',
  e_boardreplace:'control board PCB', e_board:'control board PCB', e_cap:'run capacitor', e_contactor:'contactor', e_transformer:'control transformer', e_pump:'condensate pump', e_interconnect:'interconnect cable',
  e_battery:'battery', e_gobattery:'battery', e_fuse:'control fuse', e_ctlfuse:'control fuse', e_solenoid:'fuel solenoid', e_oilswitch:'oil pressure switch', e_ignition:'ignition coil spark plug',
  e_stepper:'stepper motor throttle', e_charger:'battery charger', e_control:'controller', e_filter:'air filter', e_ats:'transfer switch contactor', e_gen_breaker:'main line circuit breaker',
  e_plugs:'spark plug', e_coil:'ignition coil', e_brushes:'brush assembly', e_rotor:'rotor', e_stator:'stator', e_excitation:'controller voltage regulator', e_atscoil:'transfer switch solenoid coil', e_atscontacts:'transfer switch contact kit', e_atslimit:'transfer switch limit switch', e_tempsensor:'temperature sensor', e_regulator:'fuel regulator', e_choke:'stepper motor choke', e_controllerout:'controller', e_flywheelkey:'flywheel key', e_valvelash:'rocker cover gasket', e_pressensor:'pressure sensor', e_eev:'EEV coil', e_indoorboard:'indoor control board PCB', e_outdoorboard:'outdoor control board PCB', e_boardfuse:'control board fuse', e_startparts:'hard start kit', e_afcibreaker:'AFCI breaker',
  e_starterrelay:'starter contactor relay', e_starter:'starter motor', e_poscable:'battery cable', e_groundpath:'engine ground strap battery cable', e_crankwire:'wiring harness', e_rpmsignal:'ignition coil wiring harness', e_compground:'compressor', e_compwinding:'compressor', e_neutralfound:'', e_cordplug:'',
  e_breaker:'circuit breaker', e_badgfci:'GFCI receptacle', e_device:'receptacle'
};
