import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { writeFile } from "node:fs/promises";

const port = 3333; //crio uma constante que recebe a porta do servidor
let tarefas = []; //array vazio que vai receber as tarefas

async function lertarefas() {
  //funcao que acessa o arquivo tarefas.json e le as tarefas que ja tem la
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
  //functao que se escreve a tarefa no arquivo tarefas.json
  await writeFile("tarefas.json", JSON.stringify(tarefas));
}

function responder(req, status, dados) {
  req.writeHead(status, { "content-type": "application/json" });//mande o status http e informe que o conteudo sera JSON
  req.end(JSON.stringify(dados)); // transforme os dados em string JSON para que se possa ser recebido pelo http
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
    return;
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
  // dadosatualizados passa a receber o corpo da requisição
  //se dados enviados for diferente de string ou so espaços: erro
  //filtra por id
  //se id for diferente to temos amarzenado em tarefas ele nao existe
  // tarefa recebe os dados atualizados
  //se o tipo de dados for boolean vc atualiza a tarefa para a nova tarefa atualizada
  // salva a nova no tarefas.json
  // e retorna a resposta ao cliente
  if(method === "PUT" && url.startsWith("/tarefas/")){
    const id = url.split("/")[2]
    req.on("data",(parte)=>{
      corpo += parte
    })
    req.on("end",async ()=>{
      try{
        const dados = JSON.parse(corpo)

        if(typeof dados.titulo !== "string" || dados.titulo.trim() === ""){
          return responder(res,400,{erro:"o campo titulo é obrigatorio"})
        }
        const tarefa = tarefas.find((t)=> t.id === id)
        if(!tarefa){
          return responder(res,404,{erro: "essa tarefa não existe"})
        }
        tarefa.tarefa = dados.titulo
        await SalvarTarefas()
        return responder(res,200, tarefa)
      } catch{
        return responder(res,400, {erro: "json invalido"})
      }
    })
    return;
  }

  if (method === "PATCH" && url.startsWith("/tarefas/")) {
    const id = url.split("/")[2];
    req.on("data", (parte) => {
      corpo += parte;
    });
    req.on("end", async () => {
      let dadosatualizados;
      try {
        dadosatualizados = JSON.parse(corpo);
      } catch {
        return responder(res, 400, { erro: "JSON inválido" });
      }

      if (
        dadosatualizados === null ||
        typeof dadosatualizados !== "object" ||
        Array.isArray(dadosatualizados)
      ) {
        return responder(res, 400, { erro: "Corpo inválido" });
      }

      if (
        typeof dadosatualizados.titulo !== "string" ||
        dadosatualizados.titulo.trim() === ""
      ) {
        return responder(res, 400, { erro: "O campo título é obrigatório" });
      }

      const tarefa = tarefas.find((t) => t.id === id);
      if (!tarefa) {
        return responder(res, 404, { erro: "Tarefa não existe!" });
      }

      tarefa.tarefa = dadosatualizados.titulo.trim();
      if (typeof dadosatualizados.concluido === "boolean") {
        tarefa.concluido = dadosatualizados.concluido;
      }
      await SalvarTarefas();
      return responder(res, 200, tarefa);
    });
    return;
  }
  if (method === "DELETE" && url.startsWith("/tarefas/")) {
    const id = url.split("/")[2];

    let tamanhoOriginal = tarefas.length;
    let restantes = tarefas.filter((t) => t.id !== id);

    if (restantes.length === tamanhoOriginal) {
      return responder(res, 404, { erro: "tarefa nao encontrada!" });
    }
    tarefas = restantes;
    await SalvarTarefas();
    return responder(res, 200, {
      mensagem: "Sua tarefa foi excluída com êxito!",
    });
  }
  return responder(res, 404, { erro: "Essa rota não existe" });
});

await lertarefas();

server.listen(port, () => {
  console.log(`Servidor rodando na url: http://localhost:${port}/tarefas`);
});
