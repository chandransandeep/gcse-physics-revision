(()=>{
 const S=window.ProfileSync,$=id=>document.getElementById(id);
 let signup=false;
 if(S.active)$('profileName').value=S.active.name;
 function change(create){signup=create;$('profileHeading').textContent=create?'Create a profile':'Enter your profile';$('enterMode').setAttribute('aria-pressed',String(!create));$('createMode').setAttribute('aria-pressed',String(create));$('profileSubmit').textContent=create?'Create profile →':'Enter profile →';$('migrateOption').hidden=!(create&&S.hasGuestProgress());$('profileMessage').textContent=''}
 $('enterMode').onclick=()=>change(false);$('createMode').onclick=()=>change(true);
 $('profileForm').onsubmit=async e=>{e.preventDefault();$('profileSubmit').disabled=true;$('profileMessage').textContent=signup?'Checking name and creating profile…':'Loading your saved progress…';try{await S.start($('profileName').value,signup,$('copyGuest').checked)}catch(err){$('profileMessage').textContent=err.message;$('profileSubmit').disabled=false}};
 $('guestMode').onclick=()=>S.guest().catch(err=>$('profileMessage').textContent=err.message);
})();
