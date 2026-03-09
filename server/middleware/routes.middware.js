import { NODE_ENV } from "../config/env.js";

export const errorMidleware = (req,res)=>{
    res.status(404).json({
        succes: false,
        message : `Route ${req.originalUrl} not found`,
        availableRoutes: [
            "GET /",
            "GET /ap1/v1/health",
            "POST /api/v1/income",
            "POST /api/v1/expenses",
            "POST /api/v1/withdrawals",
            "GET /api/v1/balance",
            "GET /api/v1/summary"
        ]
    })
};


export const globalErrorhandler= (err,req,res,next)=>{
    console.error("Error: ", err.stack);

    //default error
    let error = {...err};
    error.message = err.message;

    //send the responses
    res.status(error.statusCode || 500).json({
        success :false,
        error : error.message || 'Server error',
        stack:NODE_ENV==='development'?err.stack: undefined
    })
}