import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence,
  signInAnonymously, sendSignInLinkToEmail, isSignInWithEmailLink,
  EmailAuthProvider, linkWithCredential
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFunctions, httpsCallable, connectFunctionsEmulator } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";
import { getFirestore, connectFirestoreEmulator } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const EMAIL_KEY = "corvus.pendingEmailLink.email";
const UID_KEY = "corvus.pendingEmailLink.uid";
let firebaseConfig = {};
let useEmulators = true;
try {
  ({ firebaseConfig, useEmulators } = await import("./firebase-config.js"));
} catch {
  // A configuração local ainda não foi criada; a tela explica o próximo passo.
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const entry = $("entry");
const profile = $("profile");
const warning = $("setup-warning");
let auth;
let functions;
let authFlowHandled = false;

function showStatus(message) { status.textContent = message; }

function isConfigured() {
  return firebaseConfig?.apiKey && firebaseConfig.apiKey !== "PREENCHER" &&
    firebaseConfig?.projectId && firebaseConfig.projectId !== "SEU-PROJETO";
}

function renderNames(options) {
  $("name-options").replaceChildren();
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "name-option";
    button.textContent = option.displayName;
    button.setAttribute("aria-label", `Usar ${option.displayName} como inspiração`);
    button.addEventListener("click", () => {
      $("first-name").value = option.firstName;
      $("last-name").value = option.lastName;
      $("first-name").focus();
      showStatus(`${option.displayName} preenchido. Você pode editar os dois campos antes de confirmar.`);
    });
    $("name-options").append(button);
  });
}

async function loadGuardian(user) {
  const getMyGuardian = httpsCallable(functions, "getMyGuardian");
  const result = await getMyGuardian();
  if (result.data.exists) {
    showProfile(result.data.guardian, user);
  } else {
    entry.hidden = false;
    profile.hidden = true;
    showStatus("Sua sessão está pronta. Escolha uma sugestão ou escreva seu próprio nome e sobrenome.");
  }
}

async function completeEmailLink(user) {
  if (authFlowHandled || !isSignInWithEmailLink(auth, window.location.href)) return false;
  authFlowHandled = true;

  const email = localStorage.getItem(EMAIL_KEY);
  const pendingUid = localStorage.getItem(UID_KEY);
  if (!email || !pendingUid || !user || user.uid !== pendingUid || !user.isAnonymous) {
    showStatus("Este link foi aberto fora da sessão original. Por segurança, não vinculamos outra conta. Volte ao navegador onde solicitou o link.");
    return true;
  }

  try {
    showStatus("Confirmando o vínculo do e-mail com seu Guardião...");
    const credential = EmailAuthProvider.credentialWithLink(email, window.location.href);
    const result = await linkWithCredential(user, credential);
    localStorage.removeItem(EMAIL_KEY);
    localStorage.removeItem(UID_KEY);
    await loadGuardian(result.user);
    showStatus("E-mail confirmado e vinculado! Seu Guardião manteve a mesma identidade.");
    history.replaceState({}, document.title, window.location.pathname);
  } catch (error) {
    console.error(error);
    const messages = {
      "auth/credential-already-in-use": "Este e-mail já está vinculado a outra conta. Não alteramos seu Guardião. Será necessário resolver o conflito com segurança.",
      "auth/email-already-in-use": "Este e-mail já pertence a outra conta. Seu Guardião atual continua preservado.",
      "auth/invalid-action-code": "Este link expirou ou já foi utilizado. Solicite um novo link.",
      "auth/expired-action-code": "Este link expirou. Solicite um novo link."
    };
    showStatus(messages[error.code] || "Não foi possível concluir o vínculo. Seu Guardião não foi substituído. Solicite ajuda antes de tentar entrar por outra conta.");
  }
  return true;
}

async function start() {
  if (!isConfigured()) {
    warning.hidden = false;
    showStatus("Aguardando configuração do Firebase.");
    return;
  }

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  const db = getFirestore(app);
  functions = getFunctions(app, "southamerica-east1");

  if (useEmulators) {
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    const { connectAuthEmulator } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js");
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }

  await setPersistence(auth, browserLocalPersistence);

  onAuthStateChanged(auth, async (user) => {
    try {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        if (!user) {
          showStatus("Aguardando a sessão original para concluir o vínculo. Não feche este navegador.");
          return;
        }
        await completeEmailLink(user);
        return;
      }
      if (!user) {
        await signInAnonymously(auth);
        return;
      }
      await loadGuardian(user);
    } catch (error) {
      showStatus("Não foi possível consultar sua identidade. Seus dados não foram alterados.");
      console.error(error);
    }
  });

  $("send-email-link").addEventListener("click", async () => {
    const email = $("guardian-email").value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus("Informe um endereço de e-mail válido.");
      return;
    }
    const user = auth.currentUser;
    if (!user || !user.isAnonymous) {
      showStatus("Este Guardião já possui uma conta protegida ou a sessão não está pronta.");
      return;
    }

    const button = $("send-email-link");
    button.disabled = true;
    try {
      showStatus("Preparando o link de confirmação...");
      const actionCodeSettings = {
        url: window.location.origin + window.location.pathname,
        handleCodeInApp: true
      };
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      localStorage.setItem(EMAIL_KEY, email);
      localStorage.setItem(UID_KEY, user.uid);
      showStatus("Link solicitado! No emulador, procure a URL no terminal em que os Firebase Emulators estão rodando. Abra o link neste mesmo navegador e perfil para preservar seu Guardião.");
    } catch (error) {
      console.error(error);
      const messages = {
        "auth/unauthorized-continue-uri": "O endereço de retorno não está autorizado no Firebase Authentication.",
        "auth/operation-not-allowed": "O login por link de e-mail ainda não está habilitado no Firebase Authentication.",
        "auth/invalid-email": "O endereço de e-mail não é válido."
      };
      showStatus(messages[error.code] || "Não foi possível solicitar o link. Confira o emulador e as configurações de Authentication.");
    } finally {
      button.disabled = false;
    }
  });

  $("generate-name").addEventListener("click", async () => {
    const button = $("generate-name");
    button.disabled = true;
    try {
      showStatus("Consultando o Livro dos Nomes...");
      const suggest = httpsCallable(functions, "suggestCompoundGuardianNames");
      const result = await suggest();
      renderNames(result.data.options);
      showStatus("Sugestões prontas. Clique em uma para preencher os campos ou escreva seu próprio nome.");
    } catch (error) {
      showStatus("Não foi possível gerar nomes agora. Tente novamente.");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  $("create-guardian").addEventListener("click", async () => {
    const firstName = $("first-name").value.trim();
    const lastName = $("last-name").value.trim();
    if (!firstName || !lastName) {
      showStatus("Preencha o nome e o sobrenome.");
      return;
    }
    const button = $("create-guardian");
    button.disabled = true;
    try {
      const create = httpsCallable(functions, "createCompoundGuardian");
      const result = await create({ firstName, lastName });
      showProfile(result.data.guardian, auth.currentUser);
    } catch (error) {
      showStatus(error.code === "functions/already-exists"
        ? "Esse nome completo já está reservado. Escolha outro."
        : error.code === "functions/failed-precondition"
          ? "As sugestões expiraram. Gere novas sugestões antes de confirmar."
          : error.code === "functions/invalid-argument"
            ? "Nome inválido ou não permitido. Confira os campos e tente novamente."
            : "Não foi possível criar o Guardião. Tente novamente.");
      button.disabled = false;
      console.error(error);
    }
  });
}

function showProfile(guardian, user) {
  entry.hidden = true;
  profile.hidden = false;
  $("guardian-name").textContent = guardian.displayName;
  $("guardian-id").textContent = guardian.publicId;
  const protectedAccount = user && !user.isAnonymous;
  $("account-state").textContent = protectedAccount
    ? `Conta protegida · ${user.email || "método permanente vinculado"}`
    : "Conta temporária neste navegador";
  $("email-link-panel").hidden = protectedAccount;
  showStatus(protectedAccount
    ? "Identidade recuperável vinculada com sucesso."
    : "Guardião ativo. Vincule um e-mail para proteger sua identidade.");
}

start().catch((error) => {
  showStatus("O portal encontrou um problema ao iniciar.");
  console.error(error);
});
