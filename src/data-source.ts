import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "mt5_user",
    password: process.env.DB_PASSWORD || "admin@123",
    database: process.env.DB_DATABASE || "mt5_db",
    synchronize: false,
    logging: false,
    entities: [
        `${__dirname}/entity/**/*.ts`
    ],
    migrations: [],
    subscribers: [],
});