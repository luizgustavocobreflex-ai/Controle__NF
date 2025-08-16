const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwGZXH7oUugby2AkCu7tmh_xhn4tl2LHpMdcDJoiQNmuYm5uoc2YvCMZzupsSOy2fRqfg/exec";

// Elementos da tela
const loginScreen = document.getElementById("login-screen");
const registerScreen = document.getElementById("register-screen");
const menuScreen = document.getElementById("menu-screen");
const nfScreen = document.getElementById("nf-screen");
const separacaoScreen = document.getElementById("separacao-screen");
const motivoScreen = document.getElementById("motivo-screen");

const loginUser = document.getElementById("usuario");
const loginPass = document.getElementById("senha");
const loginError = document.getElementById("login-error");

const novoUsuario = document.getElementById("novo-usuario");
const novaSenha = document.getElementById("nova-senha");
const registerMsg = document.getElementById("register-msg");

const nfInput = document.getElementById("nf-input");
const nfMsg = document.getElementById("nf-msg");

const pedidoInput = document.getElementById("pedido-input");
const itensInput = document.getElementById("itens-input");
const pedidoMsg = document.getElementById("pedido-msg");
const listaPedidos = document.getElementById("lista-pedidos");
const searchPedido = document.getElementById("search-pedido");

const motivoInput = document.getElementById("motivo-input");
const btnSubmitMotivo = document.getElementById("btn-submit-motivo");
const btnCancelar = document.getElementById("btn-cancelar");

const btnLogin = document.getElementById("btn-login");
const btnRegister = document.getElementById("btn-register");
const btnVoltarLogin = document.getElementById("btn-voltar-login");
const linkRegister = document.getElementById("link-register");
const btnLogout = document.getElementById("btn-logout");
const btnVoltarMenu = document.getElementById("btn-voltar-menu");
const btnVoltarMenu2 = document.getElementById("btn-voltar-menu2");

const btnSendNF = document.getElementById("btn-send-nf");
const btnSendPedido = document.getElementById("btn-send-pedido");
const btnNFMenu = document.getElementById("btn-nf-menu");
const btnSeparacaoMenu = document.getElementById("btn-separacao-menu");

let usuarioLogado = "";
let nfDuplicada = "";
let usuarioResponsavel = "";
let nfOriginalDate = ""; // NOVO: Variável para armazenar a data original da NF

// --- Tempo de Sessão (expiração de sessão) ---
const sessionExpirationTime = 1 * 60 * 1000;  // 1 minuto em milissegundos

function checkSessionExpiration() {
  const loginTime = localStorage.getItem("loginTime");
  if (loginTime) {
    const currentTime = new Date().getTime();
    const timeElapsed = currentTime - loginTime;

    if (timeElapsed > sessionExpirationTime) {
      localStorage.removeItem("loginTime");
      usuarioLogado = "";
      showLogin();
      alert("Sua sessão expirou. Por favor, faça login novamente.");
    }
  }
}

window.onload = checkSessionExpiration;
setInterval(checkSessionExpiration, 60 * 1000);

// --- Funções de Navegação ---
function hideAll() {
  [loginScreen, registerScreen, menuScreen, nfScreen, separacaoScreen, motivoScreen].forEach(s => s.classList.remove("active"));
}
function showLogin() {
  hideAll();
  loginScreen.classList.add("active");
  loginUser.value = "";
  loginPass.value = "";
  loginError.textContent = "";
}
function showRegister() {
  hideAll();
  registerScreen.classList.add("active");
  novoUsuario.value = "";
  novaSenha.value = "";
  registerMsg.textContent = "";
}
function showMenu() {
  hideAll();
  menuScreen.classList.add("active");
}
function showNF() {
  hideAll();
  nfScreen.classList.add("active");
  nfInput.value = "";
  nfMsg.textContent = "";
}
function showSeparacao() {
  hideAll();
  separacaoScreen.classList.add("active");
  pedidoInput.value = "";
  itensInput.value = "";
  pedidoMsg.textContent = "";
  loadPedidos();
}
function showMotivo() {
  hideAll();
  motivoScreen.classList.add("active");
  motivoInput.value = "";
}


// --- Login ---
btnLogin.addEventListener("click", () => {
  const user = loginUser.value.trim();
  const pass = loginPass.value.trim();

  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ acao: "login_user", user: user, pass: pass })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      usuarioLogado = user;
      const loginTime = new Date().getTime();
      localStorage.setItem("loginTime", loginTime);
      showMenu();
    } else {
      loginError.textContent = "Usuário ou senha incorretos.";
    }
  })
  .catch(err => {
    loginError.textContent = "Erro de conexão: " + err.message;
  });
});

// --- Cadastro ---
btnRegister.addEventListener("click", () => {
  const user = novoUsuario.value.trim();
  const pass = novaSenha.value.trim();

  if (!user || !pass) {
    registerMsg.style.color = "red";
    registerMsg.textContent = "Preencha todos os campos.";
    return;
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ acao: "register_user", user: user, pass: pass })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      registerMsg.style.color = "green";
      registerMsg.textContent = "Usuário cadastrado com sucesso!";
    } else {
      registerMsg.style.color = "red";
      registerMsg.textContent = data.message;
    }
  })
  .catch(err => {
    registerMsg.style.color = "red";
    registerMsg.textContent = "Erro de conexão: " + err.message;
  });
});

// --- Event Listeners de Navegação ---
btnVoltarLogin.addEventListener("click", showLogin);
linkRegister.addEventListener("click", e => {
  e.preventDefault();
  showRegister();
});
btnLogout.addEventListener("click", () => {
  usuarioLogado = "";
  localStorage.removeItem("loginTime");
  showLogin();
});
btnNFMenu.addEventListener("click", showNF);
btnSeparacaoMenu.addEventListener("click", showSeparacao);
btnVoltarMenu.addEventListener("click", showMenu);
btnVoltarMenu2.addEventListener("click", showMenu);


// --- Registro NF (FLUXO MODIFICADO PARA DUPLICAÇÃO COM DATA ORIGINAL) ---
btnSendNF.addEventListener("click", () => {
  const nf = nfInput.value.trim();
  if (!nf) {
    nfMsg.style.color = "red";
    nfMsg.textContent = "Digite o número da NF.";
    return;
  }
  nfMsg.style.color = "black";
  nfMsg.textContent = "Verificando NF...";
  btnSendNF.disabled = true;

  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ acao: "check_nf_duplicate", nf: nf })
  })
  .then(res => res.json())
  .then(data => {
    btnSendNF.disabled = false;
    // NOVO: Verifica se a NF é duplicada E se a data original foi retornada
    if (data.success && data.data && data.data.duplicate) {
      nfDuplicada = nf;
      usuarioResponsavel = usuarioLogado;
      nfOriginalDate = data.data.firstRegisteredDate; // CAPTURA A DATA ORIGINAL
      showMotivo();
    } else {
      // Se não for duplicada, registra normalmente (motivo vazio)
      sendNFData(nf, "");
    }
  })
  .catch(err => {
    btnSendNF.disabled = false;
    nfMsg.style.color = "red";
    nfMsg.textContent = "Erro de conexão: " + err.message;
  });
});

// --- Envio da NF para o Google Apps Script ---
function sendNFData(nf, motivo) {
  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      acao: "registrar_nf",
      nf: nf,
      usuario: usuarioLogado,
      motivo: motivo
    })
  })
  .then(res => res.json())
  .then(data => {
    nfMsg.style.color = data.success ? "green" : "red";
    nfMsg.textContent = data.message;
    if (data.success) {
      nfInput.value = "";
      if (motivo === "") {
        showNF();
      }
    }
  })
  .catch(err => {
    nfMsg.style.color = "red";
    nfMsg.textContent = "Erro ao registrar NF: " + err.message;
  });
}

// --- Lógica da Tela de Motivo ---
btnSubmitMotivo.addEventListener("click", () => {
  const motivo = motivoInput.value.trim();
  if (!motivo) {
    alert("Por favor, digite um motivo para a duplicação.");
    return;
  }

  // 1. Registra a NF duplicada (com o motivo) na planilha
  sendNFData(nfDuplicada, motivo);
  // 2. Envia o e-mail de alerta com o motivo E A DATA ORIGINAL
  sendNFAlertEmail(nfDuplicada, usuarioResponsavel, motivo, nfOriginalDate); // PASSA A DATA ORIGINAL

  // Limpa as variáveis temporárias
  nfDuplicada = "";
  usuarioResponsavel = "";
  nfOriginalDate = ""; // Limpa a data original também

  showNF();
});

btnCancelar.addEventListener("click", () => {
  nfDuplicada = "";
  usuarioResponsavel = "";
  nfOriginalDate = ""; // Limpa a data original
  showNF();
});

// --- Envio do E-mail de Alerta (MODIFICADO PARA RECEBER DATA ORIGINAL) ---
function sendNFAlertEmail(nf, usuario, motivo, originalDate) { // NOVO: originalDate como parâmetro
  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      acao: "send_alert_email",
      nf: nf,
      usuario: usuario,
      motivo: motivo,
      originalDate: originalDate // ENVIA A DATA ORIGINAL PARA O APPS SCRIPT
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert("E-mail de alerta enviado com sucesso!");
    } else {
      alert("Erro ao enviar o e-mail de alerta: " + data.message);
    }
  })
  .catch(err => {
    alert("Erro de conexão ao enviar e-mail: " + err.message);
  });
}

// --- Funções da Tela de Separação (CÓDIGO EXISTENTE) ---
btnSendPedido.addEventListener("click", () => {
  const pedido = pedidoInput.value.trim();
  const itens = itensInput.value.trim();
  if (!pedido || !itens) {
    pedidoMsg.style.color = "red";
    pedidoMsg.textContent = "Preencha o número do pedido e os itens.";
    return;
  }
  pedidoMsg.style.color = "black";
  pedidoMsg.textContent = "Enviando...";
  btnSendPedido.disabled = true;

  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ acao: "registrar_separacao", pedido: pedido, itens: itens, usuario: usuarioLogado })
  })
  .then(res => res.json())
  .then(data => {
    pedidoMsg.style.color = data.success ? "green" : "red";
    pedidoMsg.textContent = data.message;
    if (data.success) {
      pedidoInput.value = "";
      itensInput.value = "";
      loadPedidos();
    }
  })
  .catch(err => {
    pedidoMsg.style.color = "red";
    pedidoMsg.textContent = "Erro: " + err.message;
  })
  .finally(() => btnSendPedido.disabled = false);
});

function loadPedidos() {
  listaPedidos.innerHTML = "Carregando pedidos...";
  fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ acao: "get_pedidos" })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success && data.data && data.data.pedidos) {
      renderPedidos(data.data.pedidos);
    } else {
      listaPedidos.innerHTML = "<li>Erro ao carregar pedidos: " + (data.message || "Desconhecido") + "</li>";
    }
  })
  .catch(err => {
    listaPedidos.innerHTML = "<li>Erro de conexão ao carregar pedidos: " + err.message + "</li>";
  });
}

function renderPedidos(pedidos) {
  listaPedidos.innerHTML = "";
  if (pedidos.length === 0) {
    listaPedidos.innerHTML = "<li>Nenhum pedido registrado ainda.</li>";
    return;
  }

  const termoBusca = searchPedido.value.trim().toLowerCase();
  const pedidosFiltrados = pedidos.filter(pedido => {
    const dataMatch = pedido.data.toLowerCase().includes(termoBusca);
    const pedidoMatch = pedido.pedido.toLowerCase().includes(termoBusca);
    const itensMatch = pedido.itens.toLowerCase().includes(termoBusca);
    const usuarioMatch = pedido.usuario.toLowerCase().includes(termoBusca);
    return dataMatch || pedidoMatch || itensMatch || usuarioMatch;
  });

  if (pedidosFiltrados.length === 0) {
    listaPedidos.innerHTML = "<li>Nenhum resultado encontrado para a pesquisa.</li>";
    return;
  }

  pedidosFiltrados.forEach(pedido => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>Pedido:</strong> ${pedido.pedido}<br>
      <strong>Itens:</strong> ${pedido.itens}<br>
      <small>Registrado por: ${pedido.usuario} em ${pedido.data}</small>
    `;
    listaPedidos.appendChild(li);
  });
}

searchPedido.addEventListener("input", () => {
  loadPedidos();
});
