import { randomUUID } from "node:crypto";
import { createServer } from "node:http";

const port = 3333;

const tarefas = [];

function responder(res, status, dados) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(dados));
}

const server = createServer((req, res) => {
  const { method, url } = req;

  if (method === "POST" && url === "/tarefas") {
    let corpo = "";

    req.on("data", (parte) => {
      corpo += parte;
    });

    req.on("end", () => {
      try {
        const dados = JSON.parse(corpo);

        if (!dados.titulo) {
          return responder(res, 400, { erro: "O campo 'titulo' é obrigatório" });
        }

        const tarefa = { id: randomUUID(), titulo: dados.titulo };
        tarefas.push(tarefa);
        return responder(res, 201, tarefa);
      } catch {
        return responder(res, 400, { erro: "JSON inválido" });
      }
    });
    return;
  }

  if (method === "GET" && url === "/tarefas") {
    return responder(res, 200, tarefas);
  }

  if (method === "GET" && url.startsWith("/tarefas/")) {
    const id = url.split("/")[2];
    const tarefa = tarefas.find((t) => t.id === id);

    if (!tarefa) {
      return responder(res, 404, { erro: "Tarefa não encontrada" });
    }
    return responder(res, 200, tarefa);
  }

  responder(res, 404, { erro: "Rota não encontrada" });
});

server.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});