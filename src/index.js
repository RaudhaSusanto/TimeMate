import dotenv from "dotenv";
dotenv.config();
import express from "express";
import { initWhatsApp } from "./whatsapp.js";
import { initScheduler } from "./scheduler/scheduler.js";

const app = express();
app.use(express.json());

app.get("/", (req,res)=>res.json({message:"TimeMate API aktif 🚀"}));

initWhatsApp();
initScheduler();

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log(`Server berjalan di port ${PORT}`));
