import { Router } from 'express';
import {Mt5Controller} from '../controllers/mt5.controller';

export class Mt5Routes {
    public router: Router;

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    initializeRoutes():void {
        const mt5Controller: Mt5Controller = new Mt5Controller()

        this.router.get('/trades/history', mt5Controller.getTradeHistory.bind(mt5Controller));
        this.router.get('/trades/local', mt5Controller.getAllTradeDetailsFromDB.bind(mt5Controller));
        this.router.get('/trades/local/:id', mt5Controller.getTradeDetailsFromDB.bind(mt5Controller));

        this.router.get('/market_watch/:symbol', mt5Controller.getSymbolInfo.bind(mt5Controller));

        this.router.get('/positions', mt5Controller.getOpenPositions.bind(mt5Controller));

        this.router.get('/account_info', mt5Controller.getAccountInfo.bind(mt5Controller));

        this.router.post('/trade', mt5Controller.executeTrade.bind(mt5Controller));

        this.router.post('/close_trade', mt5Controller.closePosition.bind(mt5Controller));
         this.router.post('/terminals/launch', mt5Controller.launchTerminal.bind(mt5Controller));
  this.router.post('/terminals/shutdown', mt5Controller.shutdownTerminal.bind(mt5Controller));
    }
    getRouter(){
        return this.router;
    }
}
