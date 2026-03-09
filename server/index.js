import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import { PORT,NODE_ENV} from "./config/env.js";
import { CLIENT_URL } from "./config/env.js";
import { serverRouter } from "./routes/server.router.js";
import { errorMidleware, globalErrorhandler } from "./middleware/routes.middware.js";
import GoogleSheetService from "./services/googleSheet.js";
import { GOOGLE_EMAIL,PRIVATE_KEY,SPREADSHEET_ID } from "./config/env.js";


dotenv.config();


// Add this debug code right here
console.log("🔍 DEBUG - Private Key Info:");
console.log("GOOGLE_EMAIL:", GOOGLE_EMAIL);
console.log("PRIVATE_KEY exists:", !!PRIVATE_KEY);
console.log("PRIVATE_KEY type:", typeof PRIVATE_KEY);
console.log("PRIVATE_KEY length:", PRIVATE_KEY?.length);
console.log("PRIVATE_KEY starts with:", PRIVATE_KEY?.substring(0, 50));
console.log("PRIVATE_KEY contains \\n:", PRIVATE_KEY?.includes('\\n'));
console.log("PRIVATE_KEY contains actual newlines:", PRIVATE_KEY?.includes('\n'));
console.log("SPREADSHEET_ID:", SPREADSHEET_ID);
console.log("-----------------------------------");

const app = express();

//middleware
app.use(helmet());//for security
app.use(compression())//compreesese  res for better performance

//for fronted communication
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials :true,
    methods: ['GET','PUT','POST','DELETE','OPTION'],
    allowedHeaders: ['Content-Type','Authorization']
}));

//body passing middleware
app.use(express.json());
app.use(express.urlencoded({extended:  true}));

//logging middleware
app.use(morgan('dev'));

//routes
app.use('/api/v1',serverRouter);
app.use('/',serverRouter);
//error middleware
app.use(errorMidleware)
app.use(globalErrorhandler)


// ========== TEST GOOGLE SHEETS SERVICE ==========
async function testGoogleSheets() {
    console.log("\n🔍 Testing Google Sheets Service...");
    
    try {
        // Create instance
        const sheetService = new GoogleSheetService();
        
        // Test with sample data
        const testData = {
            date: new Date().toISOString().split('T')[0],
            offering: 5000,
            missions: 3000,
            cream: 2000,
            sdc: 1500,
            MediaCaptureMoment: 1000,
            MediaDesk: 800,
            welfare: 2000,
            refund: 500,
            assets: 10000,
            instrumentDisposal: 3000
        };
        
        console.log("📝 Test Data:", testData);
        
        // Call the service
        const result = await sheetService.addIncome(testData);
        
        console.log("✅ Google Sheets test PASSED!");
        console.log("📊 Response:", result.data);
        return true;
        
    } catch (error) {
        console.error("❌ Google Sheets test FAILED:", error.message);
        console.error("Stack:", error.stack);
        return false;
    }
}

// Run the test (but don't block server startup)
testGoogleSheets().then(success => {
    if (success) {
        console.log("🎉 Google Sheets is working correctly!\n");
    } else {
        console.log("⚠️  Google Sheets test failed, but server continues...\n");
    }
});



//server

const server = app.listen(PORT,()=>{
    console.log(PORT);
    console.log(`Server is running on http://localhost:${PORT}  and it is in ${NODE_ENV}`);
    console.log(`CLient url is ${CLIENT_URL}`);
})


//handling unhandled promise rejections
process.on('unhandled Rejection',(err,promise)=>{
    console.log("Unhandled Rejections", err.message);

    server.close(()=>process.exit(1));
})


