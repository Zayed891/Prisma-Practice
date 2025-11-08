import 'dotenv/config';
import express, { RequestHandler } from "express";
import { PrismaClient } from "./generated/client.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

declare global{
    namespace Express{
        interface Request {
            id?: string | number;
        }
    }
}

const client = new PrismaClient();
const app = express();

app.use(express.json());

const JWT_KEY = "MRBEAST"

app.post("/api/v1/user/signup", async(req,res)=>{
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;

    const hashedPassword = await bcrypt.hash(password,5);

    const reponse = await client.user.create({
        data :{
            username,
            email,
            password: hashedPassword
        }
    });

    console.log(reponse);
    res.status(201).json(reponse);
})

app.post("/api/v1/user/signin",async(req,res)=>{
    const email = req.body.email;
    const password = req.body.password;

    const response = await client.user.findFirst({
        where :{
            email
        }
    })

    if(!response){
        res.status(401).json({
            message : "User not found"
        })
        return;
    }

    const hashedPassword  = response?.password;

    const comparePassword = await bcrypt.compare(password,hashedPassword);

    if(!comparePassword){
        res.status(401).json({
            mesaage : "Invalid password"
        })
        return;
    }
    const userId = response.id;

    const token = jwt.sign({
        userId
    },JWT_KEY)

    console.log(token);

    res.status(201).json({
        token
    })
})

const auth : RequestHandler = (req,res,next)=>{
    const token = req.headers["authorization"];

    if(!token){
        res.status(401).json({
            message : "Please Log in"
        })
        return;
    }
    const payload = jwt.verify(token as string,JWT_KEY) as {userId : number};

    if(!payload){
        res.status(401).json({
            message : "Wrong Credentials"
        })
        return;
    }

    req.id = payload.userId ;

    next();
}

app.post("/api/v1/todo", auth, async(req,res)=>{
    const title = req.body.title;
    const description = req.body.description;
    const isDone = req.body.isDone;
    const response = await client.todo.create({
        data: {
            title,
            description,
            isDone,
            userId : req.id as number
        }
    })

    res.status(200).json({
        response
    })
})

app.get("/api/v1/todo", auth, async(req,res)=>{
    const user = req.id;

    const response = await client.todo.findMany({
        where :{
            userId : user as number
        },
        select :{
            user : true,
            title : true,
            description : true
        }
    })

    console.log(response);

    res.status(201).json({
        response
    })
})

app.listen(3000);


