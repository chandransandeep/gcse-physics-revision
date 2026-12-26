(()=>{
 const S=window.ProfileSync,$=id=>document.getElementById(id);
 let signup=false;
 if(S.active)$('profileName').value=S.active.name;
 function change(create){
  signup=create;$('profileHeading').textContent=create?'Create a profile':'Enter your profile';
  $('enterMode').setAttribute('aria-pressed',String(!create));$('createMode').setAttribute('aria-pressed',String(create));
  $('profileSubmit').textContent=create?'Create profile →':'Enter profile →';
  $('migrateOption').hidden=!(create&&S.hasGuestProgress());
  $('passwordLabel').hidden=!create;$('passwordMode').hidden=!create;
  $('profilePassword').required=create&&$('passwordModeSelect').value==='private';
  $('loginPasswordWrap').hidden=create;$('profileMessage').textContent='';
 }
 $('enterMode').onclick=()=>change(false);$('createMode').onclick=()=>change(true);
 $('passwordModeSelect').onchange=()=>{$('profilePassword').required=signup&&$('passwordModeSelect').value==='private';$('passwordHint').textContent=$('passwordModeSelect').value==='private'?'Use at least 10 characters. A memorable passphrase is best.':'Anyone knowing the profile name can access its progress.'};
 $('profileForm').onsubmit=async e=>{
  e.preventDefault();$('profileSubmit').disabled=true;
  $('profileMessage').textContent=signup?'Creating your profile…':'Checking your profile…';
  try{await S.start($('profileName').value,signup,$('copyGuest').checked,$('profilePassword').value,signup?$('passwordModeSelect').value:'simple')}
  catch(err){$('profileMessage').textContent=err.message;$('profileSubmit').disabled=false}
 };
 $('guestMode').onclick=()=>S.guest().catch(err=>$('profileMessage').textContent=err.message);
 if(S.active&&S.active.authMode!=='private')$('upgradePanel').hidden=false;
 $('upgradeForm').onsubmit=async e=>{
  e.preventDefault();$('upgradeButton').disabled=true;$('upgradeMessage').textContent='Protecting your profile…';
  try{await S.upgrade($('upgradePassword').value);$('upgradeMessage').textContent='Password protection enabled. Your progress is unchanged.';$('upgradePanel').hidden=true}
  catch(err){$('upgradeMessage').textContent=err.message;$('upgradeButton').disabled=false}
 };
 change(false);
})();