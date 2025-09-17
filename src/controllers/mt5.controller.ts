import { Request, Response } from 'express';
import Mt5Service from '../services/mt5.service';

export class Mt5Controller {

    async getAccountInfo(req: any, res: any) {
        try {
            const accountInfo = await Mt5Service.getAccountInfo();
            return res.json(accountInfo);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getSymbolInfo(req: any, res: any) {
        const { symbol } = req.params;
        try {
            const symbolInfo = await Mt5Service.getSymbolInfo(symbol);
            return res.json(symbolInfo);
        } catch (error: any) {
            return res.status(404).json({ error: error.message });
        }
    }

    async getTradeHistory(req: any, res: any) {
        try {
            const tradeHistory = await Mt5Service.getTradeHistory();
            return res.json(tradeHistory);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getOpenPositions(req: any, res: any) {
        try {
            const positions = await Mt5Service.getOpenPositions();
            return res.json(positions);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async executeTrade(req: any, res: any) {
        const { symbol, volume, type } = req.body;
        if (!symbol || !volume || !type) {
            return res.status(400).json({ message: 'Missing required parameters: symbol, volume, or type' });
        }

        if (!['BUY', 'SELL'].includes(type.toUpperCase())) {
            return res.status(400).json({ message: 'Invalid trade type. Must be "BUY" or "SELL".' });
        }

        try {
            const tradeResult = await Mt5Service.executeTrade(symbol, parseFloat(volume), type.toUpperCase());
            return res.status(200).json(tradeResult);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async closePosition(req: any, res: any) {
        const { ticket, symbol, volume } = req.body;
        if (!ticket || !symbol || !volume) {
            return res.status(400).json({ message: 'Missing required parameters: ticket, symbol, or volume' });
        }

        try {
            const closeResult = await Mt5Service.closePosition(parseInt(ticket), symbol, parseFloat(volume));
            return res.status(200).json(closeResult);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getTradeDetailsFromDB(req: any, res: any) {
        const tradeId = parseInt(req.params.id);
        if (isNaN(tradeId)) {
            return res.status(400).json({ message: 'Invalid trade ID' });
        }

        try {
            const trade = await Mt5Service.getTradeLogById(tradeId);
            if (!trade) {
                return res.status(404).json({ message: 'Trade not found in local database' });
            }
            return res.json(trade);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getAllTradeDetailsFromDB(req: any, res: any) {
        try {
            const trades = await Mt5Service.getAllTradeLogs();
            return res.json(trades);
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }
}
