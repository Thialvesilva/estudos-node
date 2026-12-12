import {createServer} from 'node:http'

const tarefas = []

const server = createServer((req, res)=>{

    if(req.method === 'POST' && req.url === '/'){

        let corpo = ''

        req.on('data', (parte)=>{
            corpo += parte
        });
        req.on('end', ()=>{
            const dados = JSON.parse(corpo)

            const tarefa = {
                id: Date.now(),
                ...dados 
            }
            tarefas.push(tarefa);

            res.writeHead(201, {
                'Content-type': 'application/json'
            })
            res.end(JSON.stringify(tarefa))
        })
    }

    if(req.method === 'GET' && req.url === '/tarefas'){

        res.writeHead(200, {
            'content-type': 'application/json'
        })

        res.end(JSON.stringify(tarefas))
    }
})


server.listen(3333);