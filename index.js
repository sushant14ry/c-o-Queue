import {createClient} from "redis"

createClient()

.on('error', ()=>{
    console.log("Error connecting to Redis")
    process.exit(1)
})

.on("connect",()=>{
    console.log("Redis Connected")
})
.connect() 

import ioRedis from "ioredis"
import express from 'express'
import {faker} from "@faker-js/faker"
import { Queue, Worker } from "bullmq"

const app = express()
const redisConnection = new ioRedis({ maxRetriesPerRequest: null })

app.listen(8080,(req,res)=>{
    console.log(`Server is Running on Port : 8080`)
})

app.get('/person',(req,res)=>{
    res.json({
        customerName: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number({style: "international"}),
        address: faker.location.streetAddress(),
        avatar : faker.image.avatar(),
        createdAt: faker.date.anytime()
    })
})

app.post('/message', async (req,res)=>{
    try {
        const payload = {
            email: faker.internet.email(),
            message: faker.lorem.paragraph()
        }

        const messageQ = new Queue("messageQ")
        await messageQ.add("sendMsg", payload)
        res.json({message: "Task Added to Queue", payload})
    } 
    catch (error) 
    {
        res.status(500).json({message: error.message})
    }
})

const sendMessage = (job) =>{
    console.log(job.data)
}

new Worker("msessageQ", sendMessage,{connection: redisConnection})