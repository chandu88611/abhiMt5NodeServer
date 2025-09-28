import { AppDataSource } from "../data-source";
import { TradeLog } from "../entity/TradeLog";
import axios from "axios";
import { FindManyOptions, FindOneOptions } from "typeorm";

const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:5000";

class Mt5Service {
  private tradeLogRepository = AppDataSource.getRepository(TradeLog);

  async getAccountInfo(): Promise<any> {
    try {
      const response = await axios.get(`${PYTHON_API_URL}/account_info`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Service Error: Failed to get account info from Python MT5 API:",
        error.message
      );
      throw new Error(
        error.response?.data?.error || "Failed to fetch account information"
      );
    }
  }

  async getSymbolInfo(symbol: string): Promise<any> {
    try {
      const response = await axios.get(
        `${PYTHON_API_URL}/symbol_info/${symbol}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        `Service Error: Failed to get symbol info for ${symbol} from Python MT5 API:`,
        error.message
      );
      throw new Error(
        error.response?.data?.error ||
          `Failed to fetch market data for ${symbol}`
      );
    }
  }

  async getTradeHistory(): Promise<any[]> {
    try {
      const response = await axios.get(`${PYTHON_API_URL}/history_trades`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Service Error: Failed to get trade history from Python MT5 API:",
        error.message
      );
      throw new Error(
        error.response?.data?.error || "Failed to fetch trade history"
      );
    }
  }

  async getOpenPositions(): Promise<any[]> {
    try {
      const response = await axios.get(`${PYTHON_API_URL}/positions`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Service Error: Failed to get open positions from Python MT5 API:",
        error.message
      );
      throw new Error(
        error.response?.data?.error || "Failed to fetch open positions"
      );
    }
  }

  async multiAccount(
    symbol: string,
    volume: number,
    type: "BUY" | "SELL",
    endpoint: string
  ) {
    const newTrade = this.tradeLogRepository.create({
      symbol,
      volume,
      type: type.toUpperCase(),
      status: "PENDING",
    });
    await this.tradeLogRepository.save(newTrade);

    try {
      const pythonResponse = await axios.post(`${endpoint}/trade`, {
        symbol,
        volume,
        type: type.toUpperCase(),
      });

      newTrade.mt5Ticket = pythonResponse.data.ticket;
      newTrade.mt5Deal = pythonResponse.data.deal;
      newTrade.openPrice = pythonResponse.data.price;
      newTrade.comment = pythonResponse.data.comment;
      newTrade.status = "EXECUTED";
      await this.tradeLogRepository.save(newTrade);

      return pythonResponse.data;
    } catch (error: any) {
      console.error(
        "Service Error: Error executing trade via Python MT5 API:",
        error.message
      );
      newTrade.status = "FAILED";
      newTrade.errorMessage = error.response?.data?.error || error.message;
      await this.tradeLogRepository.save(newTrade);
      throw new Error(error.response?.data?.error || "Trade execution failed");
    }
  }

  async executeTrade(
    symbol: string,
    volume: number,
    type: "BUY" | "SELL"
  ): Promise<any> {
    try {
      let urls = ["http://127.0.0.1:5000"];
      for (let url of urls) {
        await this.multiAccount(symbol, volume, type, url);
      }
    } catch (error: any) {
      throw error;
    }
  }

  async closePosition(
    ticket: number,
    symbol: string,
    volume: number
  ): Promise<any> {
    try {
      const pythonResponse = await axios.post(
        `${PYTHON_API_URL}/close_position`,
        {
          ticket,
          symbol,
          volume,
        }
      );

      const tradeToUpdate = await this.tradeLogRepository.findOne({
        where: { mt5Ticket: ticket },
      });
      if (tradeToUpdate) {
        tradeToUpdate.status = "CLOSED";
        tradeToUpdate.closePrice = pythonResponse.data.price;
        tradeToUpdate.closedAt = new Date();
        await this.tradeLogRepository.save(tradeToUpdate);
      }

      return pythonResponse.data;
    } catch (error: any) {
      console.error(
        "Service Error: Error closing trade via Python MT5 API:",
        error.message
      );
      throw new Error(
        error.response?.data?.error || "Failed to close position"
      );
    }
  }

  async getTradeLogById(id: number): Promise<TradeLog | null> {
    try {
      return await this.tradeLogRepository.findOneBy({ id });
    } catch (error: any) {
      console.error(
        `Service Error: Error fetching trade log ${id} from DB:`,
        error.message
      );
      throw new Error(`Failed to fetch trade log ${id}`);
    }
  }

  async getAllTradeLogs(
    options?: FindManyOptions<TradeLog>
  ): Promise<TradeLog[]> {
    try {
      return await this.tradeLogRepository.find(options);
    } catch (error: any) {
      console.error(
        "Service Error: Error fetching all trade logs from DB:",
        error.message
      );
      throw new Error("Failed to fetch all trade logs");
    }
  }


    async initTerminal(params: { login: number; password: string; server: string; mt5Path: string }) {
    try {
      const r = await axios.post(`${PYTHON_API_URL}/init`, {
        login: params.login,
        password: params.password,
        server: params.server,
        mt5_path: params.mt5Path,
      });
      return r.data; // { status:"ok", account_id: ... }
    } catch (error: any) {
      throw new Error(error.response?.data?.error || error.message || "Failed to init terminal");
    }
  }

  async shutdownTerminal() {
    try {
      const r = await axios.post(`${PYTHON_API_URL}/shutdown`, {});
      return r.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || error.message || "Failed to shutdown terminal");
    }
  }

}

export default new Mt5Service();
