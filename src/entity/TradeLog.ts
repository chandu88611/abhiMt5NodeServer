import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class TradeLog {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    symbol!: string;

    @Column("decimal", { precision: 10, scale: 2 })
    volume!: number;

    @Column()
    type!: string; 

    @Column({ nullable: true, type:"bigint" })
    mt5Ticket?: number; 

    @Column({ nullable: true, type:"bigint" })
    mt5Deal?: number;  

    @Column("decimal", { precision: 10, scale: 5, nullable: true })
    openPrice?: number;

    @Column("decimal", { precision: 10, scale: 5, nullable: true })
    closePrice?: number;

    @Column({ nullable: true })
    status!: string; 

    @Column({ nullable: true })
    comment?: string;

    @CreateDateColumn()
    createdAt!: Date;

    @Column({ type: "timestamp", nullable: true })
    closedAt?: Date;

    @Column("text", { nullable: true })
    errorMessage?: string;
}