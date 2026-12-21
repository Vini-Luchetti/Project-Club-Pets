import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFunctions, httpsCallable, connectFunctionsEmulator } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";
import { getFirestore, connectFirestoreEmulator } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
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
let selectedName = null;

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
    if (!user) {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        showStatus("Não foi possível iniciar uma sessão. Verifique a configuração e tente novamente.");
        console.error(error);
      }
      return;
    }

    const getMyGuardian = httpsCallable(functions, "getMyGuardian");
    try {
      const result = await getMyGuardian();
      if (result.data.exists) {
        showProfile(result.data.guardian);
      } else {
        entry.hidden = false;
        showStatus("Sua sessão está pronta. Escolha uma sugestão ou escreva seu próprio nome e sobrenome.");
      }
    } catch (error) {
      showStatus("A sessão foi iniciada, mas não foi possível consultar seu Guardião.");
      console.error(error);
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
      const result = await create({
        firstName,
        lastName
      });
      showProfile(result.data.guardian);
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

function showProfile(guardian) {
  entry.hidden = true;
  profile.hidden = false;
  $("guardian-name").textContent = guardian.displayName;
  $("guardian-id").textContent = guardian.publicId;
  showStatus("Guardião recuperado com sucesso.");
}

start().catch((error) => {
  showStatus("O portal encontrou um problema ao iniciar.");
  console.error(error);
});
