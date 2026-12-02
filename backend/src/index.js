import "dotenv/config";
import { server } from "./server.js";
import { connectDb } from "./database/db.js";


connectDb()
.then(()=>{
    server.on("error",(err)=>{
        console.log("error in server",err)
    })
    server.listen(process.env.PORT || 8080,()=>{
        console.log("server is listening on port 8080")
    })
})
.catch((error)=>{
    console.log("their is an error during starting the server",error)
})

