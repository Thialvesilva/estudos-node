import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'

const port = 3333

const tarefas = []

function responder(req, status, dados){
    req.writeHead(status,{"Content-type":"application/json"})
    req.end(JSON.stringify(dados))
}

const server = createServer((req, res)=>{
    const {method, url} = req

    if(method === 'POST' && url === '/tarefas'){
        let corpo = ''

        req.on('data', (parte)=>{
            corpo += parte
        });
        req.on('end', ()=>{
            try {
                const dados = JSON.parse(corpo)

                if(!dados.titulo){
                    return responder(res,400, {"O campo 'Titulo' é obrigatório"})
                }
            }
        })
    }
})