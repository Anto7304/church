import { NODE_ENV } from "../config/env.js"

export const healthChecker = (req,res)=>{
    res.status(200).json({
        status:"Success",
        message: "Server is running",
        timestamp :new Date().toISOString(),
        environment: NODE_ENV || 'development',
        database: "Google sheets only",
        endpoints:{
            income :'POST /api/income',
            expenses: 'POST /api/expenses',
            withdrawals: 'POST /api/withdrawals',
            balance:'GET /api/balance',
            summary: 'GET /api/summary'
        }
    })
};


//Root route

export const rootApi = (req,res)=>{
    res.json({
        name:"KARU CU Tracker API",
        version:"1.0.0",
        description: "Backend API for managing finances with google sheets",
        documentation: "api/v1/health",
        status :"Running"
    })
};


