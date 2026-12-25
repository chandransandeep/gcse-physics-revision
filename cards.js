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
