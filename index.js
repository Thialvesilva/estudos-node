import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { writeFile } from "node:fs/promises";

const port = 3333;
let tarefas = [];

async function lertarefas() {
  try {
    const conteudo = await readFile("./tarefas.json", "utf-8");
    console.log(conteudo);
    const leitura = JSON.parse(conteudo);
    tarefas.push(...leitura);
  } catch (erro) {
    console.error("Erro ao ler o arquivo!", erro);
  }
}

async function SalvarTarefas() {
  await writeFile("tarefas.json", JSON.stringify(tarefas));
}

function responder(req, status, dados) {
  req.writeHead(status, { "content-type": "application/json" });
  req.end(JSON.stringify(dados));
}

const server = createServer(async (req, res) => {
  const { method, url } = req;
  let corpo = "";
  if (method === "POST" && url === "/tarefas") {
    req.on("data", (parte) => {
      corpo += parte;
    });
    req.on("end", async () => {
      try {
        const dados = JSON.parse(corpo);

        if (!dados.titulo) {
          return responder(res, 400, { erro: "O campo título é obrigatorio!" });
        }
        const tarefa = { id: randomUUID(), tarefa: dados.titulo };
        tarefas.push(tarefa);
        await SalvarTarefas();
        return responder(res, 201, tarefa);
      } catch {
        return responder(res, 400, { erro: "JSON inválido" });
      }
    });
    return
  }
  if (method === "GET" && url === "/tarefas") {
    return responder(res, 200, tarefas);
  }

  if (method === "GET" && url.startsWith("/tarefas/")) {
    const id = url.split("/")[2];
    const tarefa = tarefas.find((t) => t.id === id);

    if (!tarefa) {
      return responder(res, 404, { erro: "tarefa não encontrada!" });
    }
    return responder(res, 200, tarefa);
  }
  if (method === "PUT" && url.startsWith("/tarefas/")) {
    const id = url.split("/")[2];
    req.on("data", (parte) => {
      corpo += parte;
    });
    req.on("end", async () => {
      try {
        const dados = JSON.parse(corpo);

        if (!dados.titulo.trim()) {
          return responder(res, 400, { erro: "o campo titulo é obrigatorio!" });
        }

        const tarefa = tarefas.find((t) => t.id === id);

        if (!tarefa) {
          return responder(res, 404, { erro: "Tarefa não encontrada!" });
        }

        tarefa.tarefa = dados.titulo;
        await SalvarTarefas();
        return responder(res, 200, tarefa);
      } catch {
        return responder(res, 400, { erro: "JSON inválido" });
      }
    });
    return
  }
  if(method === 'DELETE' && url.startsWith("/tarefas/")){
    const id = url.split("/")[2]

    let tamanhoOriginal = tarefas.length
    let restantes = tarefas.filter((t)=> t.id !== id)

    if(restantes.length === tamanhoOriginal){
      return responder(res,404, {erro: "tarefa nao encontrada!"})
    }
    tarefas = restantes
    await SalvarTarefas()
    return responder(res, 200, {mensagem: "Sua tarefa foi excluída com êxito!"})
  }
  return responder(res, 404, { erro: "Essa rota não existe" });
});

await lertarefas();

server.listen(port, () => {
  console.log(`Servidor rodando na url: http://localhost${port}/tarefas`);
});
