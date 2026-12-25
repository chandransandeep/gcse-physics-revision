/* Original Waves card mastery is migrated into the unified module deck. */
(function(){
const oldCards=[
['What do waves transfer without transferring matter overall?','Energy.'],['What is amplitude?','Maximum displacement from the rest position.'],['What is wavelength?','Distance between equivalent points on consecutive waves.'],['What is frequency?','Number of complete waves per second (Hz).'],['What is the wave speed equation?','v = fλ'],['What is the equation for time period?','T = 1/f'],['How do transverse waves vibrate?','Perpendicular to wave travel.'],['How do longitudinal waves vibrate?','Parallel to wave travel.'],['What is reflection?','A wave bouncing back from a boundary.'],['What is the law of reflection?','Angle of incidence = angle of reflection.'],['What causes refraction?','A change in wave speed when entering another medium.'],['What happens to frequency during refraction?','It stays the same.'],['What is diffraction?','Waves spreading through gaps or around obstacles.'],['What is absorption?','A material taking in wave energy.'],['What is transmission?','A wave passing through a material.'],['Name the seven EM waves in increasing frequency.','Radio, microwave, infrared, visible, ultraviolet, X-ray, gamma.'],['Which EM wave has the shortest wavelength?','Gamma rays.'],['What is ultrasound?','Sound with a frequency above 20,000 Hz.'],['What does a convex lens do?','Converges light rays.'],['What does a concave lens do?','Diverges light rays.']];
const topicIds=['p5-01','p5-01','p5-01','p5-01','p5-02','p5-02','p5-01','p5-01','p5-08','p5-08','p5-08','p5-08','p5-08','p5-08','p5-08','p5-05','p5-05','p5-03','p5-09','p5-09'];
// These original questions cover the same recall point as the checklist card.
const aliases={11:'p5-08',17:'p5-03',18:'p5-09'};
const key=i=>aliases[i]||'p5-practice-'+String(i+1).padStart(2,'0');
const extra=oldCards.flatMap(([question,answer],i)=>aliases[i]?[]:[{id:key(i),topicId:topicIds[i],question,answer,practice:true}]);
window.PHYSICS_PRACTICE_CARDS=extra;
window.legacyWaveCardKey=key;
window.migrateWaveMastery=function(existing,old){const next={...existing};if(Array.isArray(old))for(const i of old)if(Number.isInteger(i)&&i>=0&&i<oldCards.length)next[key(i)]=true;if(next[key(6)]&&next[key(7)])next['p5-01']=true;return next};
})();

/* Additional, independently written recall and application questions.
   Existing core and legacy Waves IDs are deliberately unchanged. */
(function(){
const questions={
'p1-01':[
['Where are protons, neutrons and electrons found, and what are their charges?','Protons (+) and neutrons (0) are in the nucleus; electrons (−) occupy the space around it.'],
['An atom has atomic number 8 and mass number 16. How many protons, neutrons and electrons does a neutral atom have?','8 protons, 8 neutrons and 8 electrons.'],
['Why is a neutral atom electrically neutral?','It has equal numbers of positive protons and negative electrons.']],
'p1-02':[
['How did Thomson’s model differ from Dalton’s?','Thomson included negative electrons embedded in positive material; Dalton treated atoms as solid spheres.'],
['Why did most alpha particles pass through the gold foil?','Most of an atom is empty space.'],
['What feature did Bohr add to the nuclear model?','Electrons occupy specific energy levels.']],
'p1-03':[
['How do you measure the density of an irregular stone?','Measure its mass with a balance, find volume by water displacement, then divide mass by volume.'],
['A block is 0.2 m × 0.1 m × 0.1 m and has mass 4 kg. Calculate density.','Volume = 0.002 m³; density = 4/0.002 = 2000 kg/m³.']],
'p1-04':[
['What are the two contributions to the internal energy of a substance?','The total kinetic and potential energies of its particles.'],
['Why can heating a substance change its state without increasing temperature?','Energy increases particle potential energy by overcoming attractions rather than raising average kinetic energy.']],
'p1-05':[
['Define specific heat capacity and give its unit.','Energy required to raise the temperature of 1 kg of a substance by 1°C; J/(kg°C).'],
['How much energy heats 2 kg of aluminium (c = 900 J/(kg°C)) by 10°C?','E = mcΔT = 2 × 900 × 10 = 18,000 J.']],
'p1-06':[
['Define specific latent heat and give its unit.','Energy needed to change the state of 1 kg without changing temperature; J/kg.'],
['How much energy melts 0.5 kg of ice if L = 334,000 J/kg?','E = mL = 0.5 × 334,000 = 167,000 J.']],
'p1-07':[
['How do gas particles exert pressure on a container?','Collisions with the walls transfer momentum, producing a force per unit area.'],
['Convert 27°C to kelvin.','27 + 273 = approximately 300 K.']],
'p1-08':[
['State the conditions needed for pV = constant.','A fixed mass of gas at constant temperature.'],
['Gas at 100 kPa occupies 60 cm³. What pressure results if it is compressed to 20 cm³ at constant temperature?','p₂ = p₁V₁/V₂ = 300 kPa.']],
'p1-09':[
['What produces atmospheric pressure?','The weight of air above a surface and gas particle impacts on it.'],
['How does atmospheric pressure change as an aircraft climbs?','It decreases as there is less air above and the air is generally less dense.']],
'p1-10':[
['Calculate liquid pressure 2 m below the surface of water (ρ = 1000 kg/m³, g = 9.8 N/kg).','p = hρg = 19,600 Pa, excluding surface pressure.'],
['At equal depths, which produces greater pressure: water or a denser liquid?','The denser liquid, because pressure is proportional to density.']],
'p1-11':[
['What causes upthrust on an immersed object?','Pressure is greater at its bottom than top, giving a net upward force equal to the weight of fluid displaced.'],
['Why does a hollow steel boat float while a solid steel block sinks?','The hollow boat has lower average density and displaces enough water for upthrust to balance its weight.']],
'p2-01':[
['A vehicle travels 100 m in 5 s, then 60 m in 15 s. What is its average speed?','Total distance / total time = 160/20 = 8 m/s.'],
['Convert 72 km/h to m/s.','72 ÷ 3.6 = 20 m/s.']],
'p2-02':[
['Classify mass, acceleration, time and displacement as scalar or vector.','Mass and time are scalars; acceleration and displacement are vectors.'],
['Walk 5 m east and then 5 m west. What are distance and displacement?','Distance = 10 m; displacement = 0 m.']],
'p2-03':[
['Write the acceleration equation and identify the symbols.','a = (v − u)/t; v is final velocity, u initial velocity, t time.'],
['A car slows from 20 m/s to 8 m/s in 4 s. Calculate acceleration.','(8 − 20)/4 = −3 m/s².']],
'p2-04':[
['How do you find speed from a distance–time graph?','Gradient = change in distance / change in time.'],
['What does a steeper straight line on a distance–time graph mean?','Greater constant speed.']],
'p2-05':[
['What does the gradient of a velocity–time graph represent?','Acceleration.'],
['A velocity–time graph forms a triangle, rising from 0 to 12 m/s over 6 s. Find displacement.','Area = ½ × 6 × 12 = 36 m.']],
'p2-06':[
['Which motion equation connects initial speed, final speed, acceleration and displacement without time?','v² − u² = 2as, for constant acceleration.'],
['Calculate kinetic energy of a 3 kg object moving at 4 m/s.','Eₖ = ½mv² = 24 J.']],
'p2-07':[
['Give two contact forces and two non-contact forces.','Contact: friction and normal contact force; non-contact: gravity and magnetic force.'],
['What two changes can a force cause to an object?','It can change motion (velocity) or deform its shape.']],
'p2-08':[
['In a free-body diagram, what do arrow direction and length represent?','Force direction and relative magnitude.'],
['A stationary book has weight 8 N. What is the upward normal contact force?','8 N, because the vertical resultant is zero.']],
'p2-09':[
['State Newton’s first law.','An object remains at rest or moves at constant velocity unless acted on by a non-zero resultant force.'],
['An object is moving in a circle at constant speed. Is its resultant force zero?','No. Its velocity changes direction, so a resultant force acts towards the centre.']],
'p2-10':[
['State Newton’s second law and the units in F = ma.','Resultant force = mass × acceleration; N = kg × m/s².'],
['A 12 N resultant acts on a 6 kg object. Find acceleration and explain the effect of doubling mass.','2 m/s²; doubling mass at the same force halves acceleration to 1 m/s².']],
'p2-11':[
['What forces act on a falling skydiver before opening the parachute?','Weight downwards and air resistance upwards.'],
['When a parachute opens, why does the skydiver initially decelerate?','Drag increases and exceeds weight; the upward resultant acts opposite to downward motion.']],
'p2-12':[
['Calculate momentum of a 2 kg trolley moving at 6 m/s.','p = mv = 12 kg m/s.'],
['State conservation of momentum.','Total momentum before and after an interaction is equal in an isolated system.'],
['A 2 kg object moving at 3 m/s sticks to a stationary 1 kg object. Find their shared velocity.','Momentum = 6 kg m/s; total mass 3 kg; velocity = 2 m/s in original direction.']],
'p2-13':[
['A motor transfers 600 J in 20 s. Calculate power.','P = E/t = 30 W.'],
['What does work done on an object mean?','Energy transferred by a force acting through a displacement; W = Fs along the force.']],
'p2-14':[
['What does a higher spring constant mean?','A stiffer spring; a larger force is needed for the same extension.'],
['A spring length changes from 12 cm to 17 cm. Calculate extension in metres.','5 cm = 0.05 m.']],
'p2-15':[
['What is plastic deformation?','A permanent change in shape; the material does not return fully to its original shape when the force is removed.'],
['Find elastic energy of a Hookean spring with k = 200 N/m and e = 0.10 m.','E = ½ke² = 1 J.']],
'p2-16':[
['How do mass and weight differ?','Mass is the amount of matter (kg); weight is gravitational force (N), W = mg.'],
['A 5 kg object moves down by 2 m on Earth (g = 9.8 N/kg). What happens to its GPE?','It decreases by mgΔh = 98 J.']],
'p2-17':[
['Define the moment of a force and give its unit.','Force × perpendicular distance from the pivot; N m.'],
['A 10 N force acts 0.3 m from a pivot. What counteracting force is needed 0.6 m away for balance?','Moment = 3 N m; force = 3/0.6 = 5 N.']],
'p2-18':[
['Why does an ideal pulley reduce effort when more rope sections support the load?','The load is shared between the supporting rope sections.'],
['If an ideal machine halves the effort, what happens to the distance moved by the effort?','It doubles; work input equals output in the ideal case.']],
'p2-19':[
['State the equation relating pressure, force and piston area.','p = F/A.'],
['A 20 N force acts on a 2 cm² piston. A connected output piston is 10 cm². Find ideal output force.','Equal pressure means F₂ = 20 × 10/2 = 100 N.']],
'p3-01':[
['What happens between two positive charges and between opposite charges?','Like charges repel; opposite charges attract.'],
['How does a material become positively charged by rubbing?','Electrons are transferred away, leaving a net positive charge.']],
'p3-02':[
['What does electric current measure?','Rate of flow of charge; I = Q/t, measured in amperes.'],
['What direction is conventional current relative to electron flow in a metal?','Conventional current flows from positive to negative; electrons flow in the opposite direction.']],
'p3-03':[
['Define potential difference in terms of energy and charge.','Energy transferred per unit charge, V = E/Q, in volts.'],
['How is an ammeter connected and what does it measure?','In series; it measures current.']],
'p3-04':[
['What happens to current and potential difference in a series circuit?','Current is the same throughout; supply potential difference is shared across components.'],
['A parallel circuit has branch currents 0.5 A and 0.8 A. Find total current.','1.3 A.']],
'p3-05':[
['What is electrical resistance and its unit?','Opposition to current, R = V/I; ohms (Ω).'],
['A constant 6 Ω resistor is connected to 12 V. Calculate current.','I = V/R = 2 A.']],
'p3-06':[
['Describe the current–voltage graph for an ohmic resistor at constant temperature.','A straight line through the origin; current is proportional to voltage.'],
['Why does a diode have an asymmetrical I–V graph?','It conducts well in the forward direction above a threshold and very little in reverse.']],
'p3-07':[
['How does the resistance of an NTC thermistor change as temperature increases?','It decreases.'],
['Give a use for an LDR and a thermistor.','LDR: automatic lighting; thermistor: thermostat or temperature sensor.']],
'p3-08':[
['Two 6 Ω resistors are connected in parallel. Calculate their combined resistance.','1/R = 1/6 + 1/6; R = 3 Ω.'],
['Why does adding a parallel branch lower total resistance?','It provides an additional path for charge; total current increases at fixed voltage.']],
'p3-09':[
['What is the purpose of a potential divider?','To produce a chosen output voltage, which can vary with a sensor’s resistance.'],
['A 6 V supply is split across two equal resistors in series. What is the p.d. across one?','3 V.']],
'p3-10':[
['A 3 A current flows through a 4 Ω resistor. Calculate power.','P = I²R = 9 × 4 = 36 W.'],
['A 60 W device runs for 120 s. Calculate its energy transfer.','E = Pt = 7200 J.']],
'p4-01':[
['How do north–north and north–south magnetic poles interact?','North–north repel; north–south attract.'],
['What does the spacing of magnetic field lines indicate?','Closer field lines show a stronger magnetic field.']],
'p4-02':[
['What shape is the magnetic field around a straight current-carrying wire?','Concentric circles around the wire.'],
['Why is a soft iron core used in an electromagnet?','It strengthens the field and loses most magnetism when current is switched off.']],
'p4-03':[
['Write the motor effect force equation for a wire perpendicular to a magnetic field.','F = BIL; B is flux density (T), I current (A), L length (m).'],
['What happens to motor-effect force direction if current is reversed?','The force reverses direction.']],
'p4-04':[
['Why does a current-carrying coil turn inside a magnetic field?','Opposite sides experience forces in opposite directions, creating a turning moment.'],
['What energy conversion occurs in an electric motor?','Electrical energy to kinetic/mechanical energy, with some dissipation.']],
'p4-05':[
['What is electromagnetic induction?','A potential difference is induced when a conductor cuts magnetic field lines or the magnetic flux through a coil changes.'],
['What happens to the induced voltage if the motion of a magnet is reversed?','The induced potential difference reverses polarity.']],
'p4-06':[
['Why does an alternator produce alternating current?','Rotation repeatedly reverses the direction of induced potential difference.'],
['How does increasing the rotation speed of a simple generator affect the output?','It increases frequency and typically the induced peak voltage.']],
'p4-07':[
['A transformer has 100 primary turns, 500 secondary turns and 12 V input. Calculate ideal output voltage.','Vₛ = 12 × 500/100 = 60 V.'],
['Why does a transformer require an alternating current rather than steady direct current?','A changing magnetic field is needed to induce a voltage in the secondary coil.']],
'p4-08':[
['How does a moving-coil loudspeaker produce sound?','Changing current causes a magnetic force on the coil and diaphragm, creating vibrations.'],
['What energy transfer takes place in a microphone?','Sound/mechanical energy is transferred into electrical energy.']],
'p5-01':[
['A wave oscillates 3 cm above and below its rest position. What is its amplitude and peak-to-peak height?','Amplitude = 3 cm; peak-to-peak = 6 cm.'],
['What is a compression in a longitudinal wave?','A region where particles are closer together.']],
'p5-02':[
['A water wave has speed 12 m/s and frequency 6 Hz. Calculate wavelength.','λ = v/f = 2 m.'],
['A wave has frequency 50 Hz. Calculate period.','T = 1/f = 0.02 s.']],
'p5-03':[
['How do frequency and amplitude affect the sound you hear?','Higher frequency gives higher pitch; greater amplitude gives greater loudness.'],
['Why can sound not travel through a vacuum?','Sound is a mechanical wave and needs particles to pass on vibrations.'],
['An ultrasound pulse returns in 0.004 s in a medium where speed is 1500 m/s. Calculate depth.','d = vt/2 = 3 m.']],
'p5-04':[
['What role do the eardrum and ossicles play in hearing?','The eardrum vibrates; the ossicles transmit vibrations to the inner ear.'],
['What does the cochlea do?','It converts vibrations into nerve signals that are sent to the brain.']],
'p5-05':[
['What do all electromagnetic waves have in common?','They are transverse and travel at about 3 × 10⁸ m/s in a vacuum.'],
['As electromagnetic frequency increases, what happens to wavelength in a vacuum?','Wavelength decreases, since c = fλ.']],
'p5-06':[
['Which electromagnetic waves are used in remote controls, satellite communication and sterilising equipment?','Infrared, microwaves and ultraviolet, respectively.'],
['Why can ultraviolet radiation cause skin damage?','It can damage cells and DNA, increasing sunburn and skin cancer risk.'],
['What can intense microwave or infrared radiation do to body tissues?','Transfer energy and cause heating or burns.']],
'p5-07':[
['How does a thermal imaging camera form an image?','It detects infrared emitted by objects; differences in intensity indicate temperature patterns.'],
['Why must X-ray exposure be limited?','X-rays are ionising and can damage cells and DNA.']],
'p5-08':[
['Light enters glass from air at an angle. What happens to speed, wavelength and direction?','Speed and wavelength decrease; the ray bends towards the normal. Frequency remains unchanged.'],
['When is diffraction most noticeable through a gap?','When the gap width is similar to or smaller than the wavelength.']],
'p5-09':[
['Describe the path of a ray parallel to a convex lens’s principal axis.','It refracts through the principal focus on the other side.'],
['A ray passes through the optical centre of a thin lens. What happens?','It continues in a straight line in the ideal ray model.']],
'p5-10':[
['What colours make up white light?','A mixture of visible wavelengths, including red, orange, yellow, green, blue, indigo and violet.'],
['What happens when white light passes through a red filter?','Red light is transmitted; most other visible wavelengths are absorbed.']],
'p6-01':[
['What are atomic number Z and mass number A?','Z = number of protons; A = total protons plus neutrons.'],
['How many neutrons are in uranium-238 (Z = 92)?','238 − 92 = 146 neutrons.']],
'p6-02':[
['What is emitted in alpha, beta-minus and gamma radiation?','Alpha: helium nucleus; beta-minus: high-speed electron; gamma: electromagnetic radiation.'],
['Which materials typically stop alpha, beta-minus and reduce gamma radiation?','Paper stops alpha; thin aluminium stops beta; thick lead or concrete reduces gamma.'],
['Which of the three common radiations is most strongly ionising?','Alpha.']],
'p6-03':[
['During beta-minus decay, what happens to mass number and atomic number?','Mass number unchanged; atomic number increases by one.'],
['What happens to mass and atomic number during gamma emission?','Neither changes; an excited nucleus loses energy.']],
'p6-04':[
['Define radioactive half-life.','Time for activity or the number of undecayed nuclei to fall to half its initial value.'],
['A detector measures 85 counts/min with background 5 counts/min. Corrected count?','80 counts/min.'],
['Why can we predict the decay of a large sample but not one nucleus?','Individual decay events are random; a large sample follows statistical patterns.']],
'p6-05':[
['How can an electron move to a higher atomic energy level?','By absorbing energy equal to the difference between the levels.'],
['What happens when an excited electron falls to a lower energy level?','It emits a photon with energy equal to the energy-level difference.']],
'p6-06':[
['Why is alpha radiation particularly hazardous inside the body?','It is strongly ionising, so an internal alpha source can cause local cell damage.'],
['Give one medical use of ionising radiation.','Radiotherapy can kill tumour cells; suitable tracers can also be used in imaging.']],
'p6-07':[
['What is nuclear fission?','Splitting a heavy nucleus into smaller nuclei, releasing energy and neutrons.'],
['How do control rods regulate a fission reactor?','They absorb neutrons to control the rate of the chain reaction.']],
'p6-08':[
['What happens to nuclei during fusion?','Light nuclei combine to form a heavier nucleus, releasing energy.'],
['Why is maintaining controlled fusion difficult?','Extremely hot plasma must be confined at suitable density for long enough for fusion to occur.']],
'p7-01':[
['Name four energy stores.','Examples: kinetic, thermal/internal, gravitational potential, elastic potential, chemical, magnetic, electrostatic or nuclear.'],
['What are four ways energy can be transferred?','Mechanically, electrically, by heating and by radiation.']],
'p7-02':[
['When is no work done by a force, even if the object moves?','When displacement is perpendicular to the force; there is no displacement in its direction.'],
['Where does energy go when friction slows an object?','It is transferred to thermal/internal energy stores of the object and surroundings.']],
'p7-03':[
['A 4 kg object is raised 5 m (g = 10 N/kg). Find energy gained.','ΔEₚ = mgΔh = 200 J.'],
['Ignoring air resistance, what happens to energy as a ball falls?','Gravitational potential energy decreases and kinetic energy increases by the same amount.']],
'p7-04':[
['Find the elastic energy stored when k = 100 N/m and e = 0.2 m.','E = ½ke² = 2 J.'],
['Two devices transfer the same energy but one takes half the time. Compare their powers.','The faster device has twice the power.']],
'p7-05':[
['A 1.5 kW appliance runs for 4 h at 30p/kWh. Calculate cost.','6 kWh × 30p = 180p = £1.80.'],
['How many joules are in 1 kWh?','3.6 × 10⁶ J.']],
'p7-06':[
['Calculate electrical power of a 230 V appliance that draws 2 A.','P = VI = 460 W.'],
['Calculate energy transferred by 4 C through a 12 V potential difference.','E = QV = 48 J.']],
'p7-07':[
['How does conduction transfer energy through a solid?','Vibrations pass between particles; free electrons also help transfer energy in metals.'],
['How does thermal radiation differ from conduction and convection?','It transfers energy by infrared electromagnetic waves and needs no material medium.']],
'p7-08':[
['Why does loft insulation contain trapped air?','Air is a poor conductor and small trapped pockets limit convection.'],
['Why are shiny reflective surfaces used in some insulation?','They reduce infrared radiation transfer by being poor emitters and good reflectors.']],
'p7-09':[
['How do you calculate efficiency using input and useful output?','Efficiency = useful output / total input; multiply by 100 for percentage.'],
['A machine is 80% efficient with input 250 J. Find useful and wasted energy.','Useful = 200 J; dissipated = 50 J.']],
'p8-01':[
['A journey covers 180 m in 30 s. Find average speed.','6 m/s.'],
['On a distance–time graph, how can you identify a stationary section?','It is horizontal: distance does not change with time.']],
'p8-02':[
['What is thinking distance?','Distance travelled during the driver’s reaction time, before braking starts.'],
['At 20 m/s and reaction time 0.8 s, calculate thinking distance.','d = vt = 16 m.'],
['Name factors that can increase reaction time.','Tiredness, distractions, alcohol or certain drugs.']],
'p8-03':[
['How can wet roads affect braking distance?','Reduced tyre–road friction increases braking distance.'],
['Thinking distance is 12 m and braking distance is 30 m. Find stopping distance.','42 m.']],
'p8-04':[
['Which equation links collision force to change in momentum?','F = Δp/Δt.'],
['A 60 kg passenger’s velocity changes by 10 m/s in 0.2 s. Calculate average force magnitude.','Δp = 600 kg m/s; F = 600/0.2 = 3000 N.']],
'p8-05':[
['Give one advantage and one limitation of wind power.','Renewable with no fuel combustion during operation; output depends on wind conditions.'],
['Why do fossil fuels contribute to climate change when burned?','They release carbon dioxide, increasing atmospheric greenhouse gas concentration.']],
'p8-06':[
['Distinguish reducing, reusing and recycling.','Reduce: use fewer resources; reuse: use an item again; recycle: process materials into new products.'],
['Why can recycling still require energy?','Collection, transport, separation and processing consume energy.']],
'p8-07':[
['What is the purpose of step-up and step-down transformers in the National Grid?','Step-up raises voltage for efficient transmission; step-down reduces voltage for distribution/use.'],
['At fixed transmitted power, what happens to current and resistive losses if voltage doubles?','Current halves; I²R losses fall to one-quarter at fixed cable resistance.']],
'p8-08':[
['Which wires in a UK mains cable are live, neutral and earth?','Live: brown; neutral: blue; earth: green/yellow.'],
['How does a fuse protect a circuit?','When excessive current flows, the fuse wire heats and melts, breaking the circuit.']],
'p8-09':[
['What evidence besides galaxy red-shift supports the Big Bang model?','The cosmic microwave background (CMB), radiation left from the early hot universe.'],
['What does red-shift mean for the wavelength of observed light?','Wavelength is increased towards the red end of the spectrum.']],
'p8-10':[
['How does a star differ from a planet?','A star produces energy by nuclear fusion; a planet orbits a star and does not sustain fusion.'],
['What is a natural satellite?','A naturally occurring object, such as the Moon, orbiting a planet or other larger body.']],
'p8-11':[
['What provides centripetal force for a satellite in orbit?','Gravitational attraction.'],
['For circular orbits around the same massive body, how does orbital speed change as radius increases?','Greater radius means lower orbital speed.']],
'p8-12':[
['What happens to infrared emission when an object becomes hotter?','The rate of emission increases; the peak emitted wavelength shifts shorter.'],
['Which surface absorbs infrared most effectively: shiny silver or dark matt?','Dark matt.']],
'p8-13':[
['Name Earth’s main internal layers from outside to inside.','Crust, mantle, outer core, inner core.'],
['Which seismic waves can travel through solids and liquids?','P waves; S waves travel through solids but not liquids.']],
'p9-01':[
['What pieces of apparatus are needed to determine the density of an irregular object?','Balance, measuring cylinder or displacement can, water, and the object.'],
['Why should a measuring cylinder be read at eye level?','To reduce parallax error when reading the meniscus.']],
'p9-02':[
['What should you plot to investigate the spring force–extension relationship?','Force against extension, or extension against force with axes clearly labelled.'],
['What indicates the limit of proportionality on a force–extension graph?','The point where the graph stops being a straight line through the origin.']],
'p9-03':[
['How can a light gate measure the speed of a moving trolley?','Divide the measured length of the interrupting card by the time it blocks the beam.'],
['Why repeat the motion experiment?','To identify anomalies and calculate a more reliable mean.']],
'p9-04':[
['How can you measure frequency of water waves?','Count waves passing a fixed point in a measured time, then divide count by time.'],
['Five complete wavelengths span 20 cm, and frequency is 5 Hz. Find wave speed.','λ = 0.04 m; v = fλ = 0.20 m/s.']],
'p9-05':[
['What measurements are needed to find specific heat capacity of a heated block?','Mass, energy transferred (e.g. VIt) and temperature change.'],
['A 1 kg block receives 4500 J and warms by 5°C. Calculate specific heat capacity.','c = E/(mΔT) = 900 J/(kg°C).']],
'p9-06':[
['How is a voltmeter connected in a circuit?','In parallel across the component.'],
['How do circuit symbols for a cell and a battery differ?','A cell has one long/short line pair; a battery has multiple pairs.']],
'p9-07':[
['How would you test whether current is the same through components in series?','Place an ammeter at different positions in the same series loop and compare readings.'],
['How can you test potential difference across parallel branches?','Use a voltmeter across each branch; compare readings to the supply voltage.']],
'p9-08':[
['Describe how to investigate the law of reflection with a ray box and mirror.','Mark the normal and ray paths, measure incidence and reflection angles with a protractor, repeat for several angles.'],
['How can you distinguish reflection from refraction in a ray diagram?','Reflection stays on the same side of a boundary; refraction passes into the next medium and generally changes direction.']]
};
const extra=window.PHYSICS_PRACTICE_CARDS||[];
for(const [topicId,cards] of Object.entries(questions))cards.forEach(([question,answer],i)=>extra.push({id:topicId+'-recall-'+String(i+1).padStart(2,'0'),topicId,question,answer,practice:true}));
window.PHYSICS_PRACTICE_CARDS=extra;
})();
