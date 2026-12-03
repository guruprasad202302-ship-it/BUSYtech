import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config();

export async function connectDb() {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}`);
        console.log(`${connectionInstance.connection.host}`)
        
    } catch (error) {
        console.log("something went wrong during database connection ",error)
        process.exit();
    }
}