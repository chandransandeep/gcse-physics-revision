(()=>{
 const S=window.ProfileSync,$=id=>document.getElementById(id);
 let signup=false;
 if(S.active)$('profileName').value=S.active.name;
 function change(create){
  signup=create;$('profileHeading').textContent=create?'Create a profile':'Enter your profile';
  $('enterMode').setAttribute('aria-pressed',String(!create));$('createMode').setAttribute('aria-pressed',String(create));
  $('profileSubmit').textContent=create?'Create profile →':'Enter profile →';
  $('migrateOption').hidden=!(create&&S.hasGuestProgress());$('passwordMode').hidden=!create;
  const secure=!create||$('passwordModeSelect').value==='private';
  $('passwordEntry').hidden=!secure;$('profilePassword').required=create&&secure;
  $('passwordFieldLabel').textContent=create?'Create password':'Password (leave blank for simple profiles)';
  $('passwordFieldHint').textContent=create?'Use at least 6 characters. A longer, unique passphrase is safer.':'Required only for password-protected profiles.';
  $('profileMessage').textContent='';
 }
 $('enterMode').onclick=()=>change(false);$('createMode').onclick=()=>change(true);
 $('passwordModeSelect').onchange=()=>{const secure=$('passwordModeSelect').value==='private';$('passwordEntry').hidden=!secure;$('profilePassword').required=signup&&secure;$('passwordFieldLabel').textContent='Create password'};
 $('profileForm').onsubmit=async e=>{
  e.preventDefault();$('profileSubmit').disabled=true;
  $('profileMessage').textContent=$('profilePassword').value?'Checking your secure profile… this may take up to two minutes.':signup?'Creating your profile…':'Checking your profile…';
  try{await S.start($('profileName').value,signup,$('copyGuest').checked,$('profilePassword').value,signup?$('passwordModeSelect').value:'simple')}
  catch(err){$('profileMessage').textContent=err.message;$('profileSubmit').disabled=false}
 };
 $('guestMode').onclick=()=>S.guest().catch(err=>$('profileMessage').textContent=err.message);
 if(S.active&&S.active.authMode!=='private')$('upgradePanel').hidden=false;
 $('upgradeForm').onsubmit=async e=>{
  e.preventDefault();$('upgradeButton').disabled=true;$('upgradeMessage').textContent='Protecting your profile… this may take up to two minutes.';
  try{await S.upgrade($('upgradePassword').value);$('profileMessage').textContent='Password protection enabled. Your progress is unchanged.';$('upgradePanel').hidden=true}
  catch(err){$('upgradeMessage').textContent=err.message;$('upgradeButton').disabled=false}
 };
 change(false);
})();