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
let nameOptions = [];

function showStatus(message) { status.textContent = message; }

function isConfigured() {
  return firebaseConfig?.apiKey && firebaseConfig.apiKey !== "PREENCHER" &&
    firebaseConfig?.projectId && firebaseConfig.projectId !== "SEU-PROJETO";
}

function renderNames(names) {
  nameOptions = names;
  selectedName = null;
  $("create-guardian").disabled = true;
  $("name-options").replaceChildren();
  names.forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "name-option";
    button.textContent = name;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      selectedName = name;
      $("name-options").querySelectorAll("button").forEach((el) => el.setAttribute("aria-pressed", String(el === button)));
      $("create-guardian").disabled = false;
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
    // Authentication emulator: configure before first auth operation.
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
        showStatus("Sua sessão está pronta. Gere algumas opções de nome.");
      }
    } catch (error) {
      showStatus("A sessão foi iniciada, mas não foi possível consultar seu Guardião.");
      console.error(error);
    }
  });

  $("generate-name").addEventListener("click", async () => {
    try {
      showStatus("Consultando o Livro dos Nomes...");
      const suggest = httpsCallable(functions, "suggestGuardianNames");
      const result = await suggest();
      renderNames(result.data.names);
      showStatus("Escolha o nome que acompanhará suas descobertas.");
    } catch (error) {
      showStatus("Não foi possível gerar nomes agora. Tente novamente.");
      console.error(error);
    }
  });

  $("create-guardian").addEventListener("click", async () => {
    if (!selectedName) return;
    $("create-guardian").disabled = true;
    try {
      const create = httpsCallable(functions, "createGuardian");
      const result = await create({ displayName: selectedName });
      showProfile(result.data.guardian);
    } catch (error) {
      showStatus(error.code === "functions/already-exists" ? "Esse nome acabou de ser escolhido. Gere novas opções." : "Não foi possível criar o Guardião. Tente novamente.");
      $("create-guardian").disabled = false;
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
