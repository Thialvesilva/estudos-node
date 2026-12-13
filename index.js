import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'

const port = 3333
const tarefas = []

function responder(req, status, dados){
    req.writeHead(status,{"content-type": "application/json"})
    req.end(JSON.stringify(dados))
}

const server = createServer((req, res)=>{
    const {method, url} = req
    let corpo = ''
    try{
            if(method === 'POST' && url === '/tarefas'){
        req.on('data', (parte)=>{
            corpo += parte
        });
        req.on('end', ()=>{
            const dados = JSON.parse(corpo)

            if(!dados.titulo){
               return responder(res, 400, {erro: "O campo título é obrigatorio!"});
            }
            

        })
    }catch{

    }
})