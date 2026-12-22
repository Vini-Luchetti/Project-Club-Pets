import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence,
  signInAnonymously, sendSignInLinkToEmail, isSignInWithEmailLink,
  EmailAuthProvider, linkWithCredential, signInWithEmailLink, signOut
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
let incomingEmailLink = false;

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

function showEntry(message) {
  entry.hidden = false;
  profile.hidden = true;
  $("recovery-panel").hidden = false;
  showStatus(message);
}

async function getGuardianForCurrentUser() {
  const getMyGuardian = httpsCallable(functions, "getMyGuardian");
  const result = await getMyGuardian();
  return result.data;
}

async function loadGuardian(user) {
  const data = await getGuardianForCurrentUser();
  if (data.exists) {
    showProfile(data.guardian, user);
    return true;
  }
  entry.hidden = false;
  profile.hidden = true;
  $("recovery-panel").hidden = false;
  showStatus("Sua sessão está pronta. Você pode recuperar um Guardião existente ou criar uma nova identidade.");
  return false;
}

async function completeOriginalLink(user) {
  const email = localStorage.getItem(EMAIL_KEY);
  const pendingUid = localStorage.getItem(UID_KEY);
  if (!email || !pendingUid || !user || user.uid !== pendingUid || !user.isAnonymous) return false;

  showStatus("Confirmando o vínculo do e-mail com seu Guardião...");
  const credential = EmailAuthProvider.credentialWithLink(email, window.location.href);
  const result = await linkWithCredential(user, credential);
  localStorage.removeItem(EMAIL_KEY);
  localStorage.removeItem(UID_KEY);
  await loadGuardian(result.user);
  showStatus("E-mail confirmado e vinculado! Seu Guardião manteve a mesma identidade.");
  history.replaceState({}, document.title, window.location.pathname);
  return true;
}

async function confirmRecovery() {
  const email = $("recovery-email").value.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showStatus("Informe o mesmo e-mail que foi vinculado ao Guardião.");
    return;
  }
  if (!isSignInWithEmailLink(auth, window.location.href)) {
    showStatus("Solicite primeiro um novo link de recuperação.");
    return;
  }

  const current = auth.currentUser;
  if (current && !current.isAnonymous) {
    showStatus("Este navegador já está conectado a outra conta. Não vamos substituí-la automaticamente.");
    return;
  }

  const button = $("recover-email-link");
  button.disabled = true;
  try {
    if (current?.isAnonymous) {
      const existing = await getGuardianForCurrentUser();
      if (existing.exists) {
        showStatus("Este navegador já possui outro Guardião. Por segurança, não vamos substituir essa identidade.");
        return;
      }
    }

    showStatus("Validando o link e recuperando seu Guardião...");
    const result = await signInWithEmailLink(auth, email, window.location.href);
    localStorage.removeItem(EMAIL_KEY);
    localStorage.removeItem(UID_KEY);
    const found = await loadGuardian(result.user);
    if (!found) {
      await signOut(auth);
      showEntry("O e-mail foi autenticado, mas não encontramos um Guardião associado. Nenhuma nova identidade foi criada.");
      return;
    }
    showStatus("Guardião recuperado! Esta é a mesma identidade vinculada anteriormente.");
    history.replaceState({}, document.title, window.location.pathname);
  } catch (error) {
    console.error(error);
    const messages = {
      "auth/invalid-action-code": "Este link já foi utilizado ou é inválido. Solicite um novo link.",
      "auth/expired-action-code": "Este link expirou. Solicite um novo link.",
      "auth/invalid-email": "O e-mail informado não corresponde ao link.",
      "auth/user-disabled": "Esta conta está desativada. Entre em contato com o suporte."
    };
    showStatus(messages[error.code] || "Não foi possível recuperar o Guardião. A conta atual não foi substituída.");
  } finally {
    button.disabled = false;
  }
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
  incomingEmailLink = isSignInWithEmailLink(auth, window.location.href);
  if (incomingEmailLink) {
    const savedEmail = localStorage.getItem(EMAIL_KEY);
    if (savedEmail) $("recovery-email").value = savedEmail;
    $("recovery-panel").hidden = false;
    $("new-guardian-panel").hidden = true;
    $("send-recovery-link").hidden = true;
    $("recover-email-link").hidden = false;
    $("recover-email-link").textContent = "Confirmar e recuperar Guardião";
    showEntry("Link de recuperação detectado. Confirme o e-mail vinculado para acessar seu Guardião. A criação de um novo Guardião fica suspensa durante a recuperação.");
  }

  onAuthStateChanged(auth, async (user) => {
    try {
      if (incomingEmailLink) {
        // The original linking flow must be completed against the same anonymous UID.
        // A recovery link in another browser has no matching pending UID and stays explicit.
        if (authFlowHandled) return;
        const pendingUid = localStorage.getItem(UID_KEY);
        if (user?.isAnonymous && pendingUid && user.uid === pendingUid) {
          authFlowHandled = true;
          await completeOriginalLink(user);
        }
        // Never create or replace a session automatically while processing an email link.
        return;
      }
      if (!user) {
        // Keep the visitor unauthenticated until they choose recovery or new registration.
        showEntry("Sua sessão está pronta. Você pode recuperar um Guardião existente ou criar uma nova identidade.");
        return;
      }
      await loadGuardian(user);
    } catch (error) {
      showStatus("Não foi possível consultar sua identidade. Seus dados não foram alterados.");
      console.error(error);
    }
  });

  $("send-email-link").addEventListener("click", async () => {
    const email = $("guardian-email").value.trim().toLowerCase();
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
      const actionCodeSettings = { url: window.location.origin + window.location.pathname, handleCodeInApp: true };
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      localStorage.setItem(EMAIL_KEY, email);
      localStorage.setItem(UID_KEY, user.uid);
      showStatus("Link solicitado! No emulador, procure a URL no terminal dos Firebase Emulators e abra neste mesmo navegador.");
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

  $("send-recovery-link").addEventListener("click", async () => {
    const email = $("recovery-email").value.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus("Informe o e-mail que foi vinculado ao seu Guardião.");
      return;
    }
    const user = auth.currentUser;
    if (user && !user.isAnonymous) {
      showStatus("Este navegador já está conectado a uma conta protegida.");
      return;
    }
    if (user?.isAnonymous) {
      const existing = await getGuardianForCurrentUser();
      if (existing.exists) {
        showStatus("Este navegador já possui um Guardião. Não vamos substituir essa identidade.");
        return;
      }
    }
    const button = $("send-recovery-link");
    button.disabled = true;
    try {
      const settings = { url: window.location.origin + window.location.pathname, handleCodeInApp: true };
      await sendSignInLinkToEmail(auth, email, settings);
      localStorage.setItem(EMAIL_KEY, email);
      localStorage.removeItem(UID_KEY);
      showStatus("Link de recuperação solicitado. No emulador, copie o novo link do terminal e abra-o neste navegador.");
    } catch (error) {
      console.error(error);
      showStatus(error.code === "auth/invalid-email"
        ? "O endereço de e-mail não é válido."
        : "Não foi possível solicitar a recuperação. Confira as configurações de Authentication.");
    } finally {
      button.disabled = false;
    }
  });

  $("recover-email-link").addEventListener("click", confirmRecovery);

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
    if (incomingEmailLink || isSignInWithEmailLink(auth, window.location.href)) {
      showStatus("Conclua ou descarte a recuperação antes de criar um Guardião novo. Nenhuma identidade será criada enquanto este link estiver ativo.");
      return;
    }
    const firstName = $("first-name").value.trim();
    const lastName = $("last-name").value.trim();
    if (!firstName || !lastName) {
      showStatus("Preencha o nome e o sobrenome.");
      return;
    }
    const button = $("create-guardian");
    button.disabled = true;
    try {
      // Create an anonymous Firebase identity only after the visitor explicitly chooses
      // to create a new Guardian. Recovery visitors never get an unused anonymous account.
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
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
