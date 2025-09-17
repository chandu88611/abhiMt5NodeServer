import "reflect-metadata";
import express from 'express';
import { AppDataSource } from './data-source';
import dotenv from 'dotenv';
import { Mt5Routes } from "./routes/mt5.routes";

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api/mt5', new Mt5Routes().getRouter());

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'Node.js API is healthy' });
});


AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Node.js API listening on port ${PORT}`);
            console.log(`Connecting to Python MT5 API at ${process.env.PYTHON_API_URL}`);
        });

    })
    .catch((error) => console.error("Error during Data Source initialization:", error));