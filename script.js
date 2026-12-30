
const SENHA = "josebento";

function entrar() {
  const senha = document.getElementById("senha").value;

  if (senha === SENHA) {
    document.getElementById("login").style.display = "none";
    document.getElementById("app").style.display = "block";
    carregar();
  } else {
    document.getElementById("erro").textContent = "Senha incorreta!";
  }
}

function mostrar(id) {
  document.querySelectorAll(".pagina").forEach(p => {
    p.style.display = "none";
  });

  document.getElementById(id).style.display = "block";
}

function salvar(tipo) {
  if (tipo === "anotacao") {
    localStorage.setItem("anotacao", document.getElementById("anotacao").value);
  }

  if (tipo === "dados") {
    const dados = {
      nome: document.getElementById("nome").value,
      nascimento: document.getElementById("nascimento").value,
      horario: document.getElementById("horario").value,
      informacoes: document.getElementById("informacoes").value
    };

    localStorage.setItem("dados", JSON.stringify(dados));
  }

  alert("Salvo com sucesso! 💙");
}

function adicionar(tipo) {
  let item = {};

  if (tipo === "rotina") {
    item = {
      hora: document.getElementById("rotinaHora").value,
      texto: document.getElementById("rotinaTexto").value
    };
  }

  if (tipo === "consultas") {
    item = {
      data: document.getElementById("consultaData").value,
      texto: document.getElementById("consultaTexto").value
    };
  }

  if (tipo === "vacinas") {
    item = {
      nome: document.getElementById("vacinaNome").value,
      data: document.getElementById("vacinaData").value
    };
  }

  if (tipo === "memorias") {
    item = {
      data: document.getElementById("memoriaData").value,
      texto: document.getElementById("memoriaTexto").value
    };
  }

  let lista = JSON.parse(localStorage.getItem(tipo) || "[]");

  lista.push(item);

  localStorage.setItem(tipo, JSON.stringify(lista));

  carregar();

  alert("Registro guardado! 💙");
}

function carregar() {
  document.getElementById("anotacao").value =
    localStorage.getItem("anotacao") || "";

  const dados = JSON.parse(localStorage.getItem("dados") || "{}");

  document.getElementById("nome").value = dados.nome || "José Bento";
  document.getElementById("nascimento").value = dados.nascimento || "";
  document.getElementById("horario").value = dados.horario || "";
  document.getElementById("informacoes").value = dados.informacoes || "";

  ["rotina", "consultas", "vacinas", "memorias"].forEach(tipo => {
    const lista = JSON.parse(localStorage.getItem(tipo) || "[]");
    const ul = document.getElementById("lista" + tipo.charAt(0).toUpperCase() + tipo.slice(1));

    ul.innerHTML = "";

    lista.forEach(item => {
      const li = document.createElement("li");
      li.textContent = Object.values(item).join(" - ");
      ul.appendChild(li);
    });
  });
}

function exportar() {
  const dados = {};

  ["anotacao", "dados", "rotina", "consultas", "vacinas", "memorias"].forEach(tipo => {
    dados[tipo] = localStorage.getItem(tipo);
  });

  const arquivo = new Blob(
    [JSON.stringify(dados, null, 2)],
    { type: "application/json" }
  );

  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = "backup-jose-bento.json";
  link.click();
}

function importar() {
  const arquivo = document.getElementById("arquivo").files[0];

  if (!arquivo) {
    alert("Escolha o arquivo de backup!");
    return;
  }

  const leitor = new FileReader();

  leitor.onload = function() {
    const dados = JSON.parse(leitor.result);

    Object.keys(dados).forEach(tipo => {
      if (dados[tipo] !== null) {
        localStorage.setItem(tipo, dados[tipo]);
      }
    });

    carregar();

    alert("Backup restaurado! 💙");
  };

  leitor.readAsText(arquivo);
}
