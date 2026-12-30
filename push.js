// Notificação push. Preencha as duas linhas (passos 1 e 3 das instruções).
const PUSH_VAPID='BCL9GAVyX6n0KiYvrRKtOFnPS86rcUI6UuAtuPDTymdmeno68IZ7Q0YTBMS5zf7J5ca5fW_J0KJEu0aboc_yW04';   // Firebase > Configurações do projeto > Cloud Messaging > Certificados push da Web
const PUSH_URL='https://script.google.com/macros/s/AKfycbwNk_wDEZzEQ0lM2KfVk91PYAm9u96L0riHEL8xt-UA8XDnm5ppMuwd7M2ASjRF3MLe/exec';     // endereço .../exec do Apps Script push-script
let pushFeito='';
// motorista: registra este celular para o lugar dele na fila
async function ligaPush(id){
  if(!PUSH_VAPID||pushFeito===id||!window.Notification||Notification.permission!=='granted'||!firebase.messaging.isSupported())return;
  pushFeito=id;
  try{await ensureAuth();
    const token=await firebase.messaging().getToken({vapidKey:PUSH_VAPID,serviceWorkerRegistration:await navigator.serviceWorker.ready});
    await db.collection('push').doc(id).set({token});
  }catch(e){pushFeito='';console.warn('push',e)}
}
// painel: avisa quem foi chamado e quem é o próximo (o script descarta repetidos)
const pushIdos=new Set();
async function enviaPush(id,chave,titulo,texto){
  if(!PUSH_URL||pushIdos.has(chave))return;pushIdos.add(chave);
  try{const t=(await db.collection('push').doc(id).get()).data();if(!t){pushIdos.delete(chave);return}
    const r=await(await fetch(PUSH_URL,{method:'POST',body:JSON.stringify({idToken:await auth.currentUser.getIdToken(),token:t.token,id,chave,titulo,texto})})).json();
    if(r.erro)console.warn('push',r.erro);
  }catch(e){pushIdos.delete(chave);console.warn('push',e)}
}
