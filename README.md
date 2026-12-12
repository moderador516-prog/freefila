# Fila de Carregamento (PWA)

Motorista: `https://SEU_USUARIO.github.io/REPO/` · Admin: `.../#/admin`

## 1. Firebase (gratuito)
1. Crie um projeto em console.firebase.google.com e um **App Web**; copie a config para `config.js`.
2. **Authentication** → ative *E-mail/senha* e crie os usuários admin (um por pessoa). Em *Settings > User actions*, desative o cadastro público.
3. **Firestore Database** → criar banco → aba **Regras**, cole:
```
rules_version='2';
service cloud.firestore{match /databases/{d}/documents{
 match /fila/{id}{
  allow read:if true;
  allow create:if request.resource.data.status=='espera';
  allow update:if request.auth!=null||(request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status'])&&request.resource.data.status=='saiu');
  allow delete:if request.auth!=null}
 match /dados/{id}{allow create:if request.resource.data.foto.size()<200000;allow read,update,delete:if request.auth!=null}
 match /escalados/{id}{allow read,write:if request.auth!=null}}}
```
Nome, telefone, placa e foto ficam em `dados`, e a escala/gaiolas em `escalados`: ambos legíveis só pelo admin. Motoristas nunca veem CX.
4. **Authentication > Settings > Authorized domains**: adicione `SEU_USUARIO.github.io`.

## 2. GitHub Pages
Suba estes arquivos na raiz do repositório → Settings → Pages → Deploy from branch (`main`, `/root`).

## Observações
- O aviso de vez usa notificação, vibração e som **com o app aberto/em segundo plano recente**. Push com tela bloqueada exige servidor (Firebase Cloud Messaging + Cloud Functions), não incluso.
- A ligação escalado ↔ motorista na fila é feita pela **placa**.
- Tempo médio de carregamento = intervalo médio entre chamadas consecutivas (intervalos > 2h são ignorados). Estimativa do motorista = pessoas à frente × esse intervalo (10 min se ainda não houver dados).
- Use "Encerrar dia" para limpar a fila diariamente.
