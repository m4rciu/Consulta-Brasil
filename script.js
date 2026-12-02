/* ============================================================
   Consulta Brasil - versão para deploy (Aula 7)
   API: BrasilAPI - https://brasilapi.com.br/docs
   ============================================================ */

// Endereço base da API REAL, sempre com https:// (página https que
// chama http:// é "mixed content" e o navegador bloqueia).
// Nada de mock nem de localhost em produção.
const API = "https://brasilapi.com.br/api";

// ---------- pronto: escreve uma mensagem em um elemento ----------
// tipo: "info" (azul), "ok" (verde) ou "erro" (vermelho)
function mostrar(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = `saida ${tipo}`;
}

// Falha de rede: o fetch rejeita a Promise com um TypeError (MDN).
// Os erros que nós lançamos com throw trazem a mensagem pronta.
function mensagemDeErro(erro) {
  if (erro instanceof TypeError) {
    return "Sem conexão com a API. Verifique a internet.";
  }
  return erro.message || "ocorreu um erro";
}


/* ============================================================
   DESAFIOS 2 e 3 - endereço pelo CEP (fetch)
   ============================================================ */
const formCep = document.querySelector("#form-cep");
const campoCep = document.querySelector("#cep");
const botaoCep = formCep.querySelector("button");
const endereco = document.querySelector("#endereco");

async function buscarCep(cep) {
  // template literal: crase, não aspas
  const resposta = await fetch(`${API}/cep/v1/${cep}`);

  // DESAFIO 3: a Promise do fetch NÃO é rejeitada em 404 ou 400.
  // Quem confere o resultado somos nós, pelo status/ok.
  if (resposta.status === 404) {
    throw new Error("CEP não encontrado.");
  }
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} ao consultar o CEP.`);
  }

  // json() também devolve uma Promise; a função async a repassa
  return resposta.json();
}

formCep.addEventListener("submit", async (e) => {
  // sem isto o formulário recarrega a página e o resultado some
  e.preventDefault();

  // DESAFIO 3, item 1: só os dígitos ("01001-000" vira "01001000")
  const cep = campoCep.value.replace(/\D/g, "");
  if (cep.length !== 8) {
    mostrar(endereco, "Digite os 8 números do CEP.", "erro");
    return; // nem gasta uma requisição
  }

  // DESAFIO 3, item 4: avisar que está carregando
  mostrar(endereco, "Buscando...", "info");
  botaoCep.disabled = true;

  try {
    const dados = await buscarCep(cep);
    mostrar(endereco,
      `${dados.street}, ${dados.neighborhood}, ${dados.city}, ${dados.state}`, "ok");
  } catch (erro) {
    mostrar(endereco, mensagemDeErro(erro), "erro");
  } finally {
    // roda com sucesso ou com erro: o botão nunca fica travado
    botaoCep.disabled = false;
  }
});


/* ============================================================
   DESAFIO 4 - feriados do ano (fetch + array)
   ============================================================ */
const formFeriados = document.querySelector("#form-feriados");
const campoAno = document.querySelector("#ano");
const totalFeriados = document.querySelector("#total-feriados");
const listaFeriados = document.querySelector("#feriados");

async function buscarFeriados(ano) {
  const resposta = await fetch(`${API}/feriados/v1/${ano}`);
  if (resposta.status === 404) {
    throw new Error("Ano fora do intervalo aceito (1900 a 2199).");
  }
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} ao consultar os feriados.`);
  }
  return resposta.json(); // um ARRAY de objetos
}

formFeriados.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ano = campoAno.value;
  listaFeriados.replaceChildren(); // limpa a busca anterior
  mostrar(totalFeriados, "Buscando...", "info");

  try {
    const feriados = await buscarFeriados(ano);
    for (const feriado of feriados) {
      // "2026-01-01" -> ["2026", "01", "01"]; a vírgula pula o ano
      const [, mes, dia] = feriado.date.split("-");
      const li = document.createElement("li");
      li.textContent = `${dia}/${mes} (${feriado.weekday}) - ${feriado.name}`;
      listaFeriados.append(li);
    }
    mostrar(totalFeriados, `${feriados.length} feriados nacionais em ${ano}`, "ok");
  } catch (erro) {
    mostrar(totalFeriados, mensagemDeErro(erro), "erro");
  }
});


/* ============================================================
   DESAFIO 5 - cidades pelo DDD (axios)
   ============================================================ */
const formDdd = document.querySelector("#form-ddd");
const campoDdd = document.querySelector("#ddd");
const resumoDdd = document.querySelector("#resumo-ddd");
const listaCidades = document.querySelector("#cidades");

formDdd.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ddd = campoDdd.value.trim();
  listaCidades.replaceChildren();
  mostrar(resumoDdd, "Buscando...", "info");

  try {
    // axios: o JSON já vem convertido em resposta.data
    const resposta = await axios.get(`${API}/ddd/v1/${ddd}`);
    const { state, cities } = resposta.data;

    // cópia ordenada; localeCompare põe as cidades com acento no lugar certo
    const ordenadas = [...cities].sort((a, b) => a.localeCompare(b));
    for (const cidade of ordenadas) {
      const li = document.createElement("li");
      li.textContent = cidade;
      listaCidades.append(li);
    }
    mostrar(resumoDdd, `DDD ${ddd} • ${state} • ${cities.length} cidades`, "ok");
  } catch (erro) {
    // axios rejeita em status fora de 2xx e guarda a resposta em erro.response.
    // Sem rede não existe resposta: erro.response é undefined, daí o ?.
    const status = erro.response?.status;
    if (status === 400) {
      mostrar(resumoDdd, "DDD inválido: use 2 números.", "erro");
    } else if (status === 404) {
      mostrar(resumoDdd, "DDD não encontrado.", "erro");
    } else {
      mostrar(resumoDdd, "Sem conexão com a API.", "erro");
    }
  }
});
