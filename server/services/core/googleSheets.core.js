import {google} from "googleapis";
import {SheetUtils} from "./utils.core.js";
import { GOOGLE_EMAIL, PRIVATE_KEY, PRIVATE_KEY, SPREADSHEET_ID } from "../../config/env.js";

//algorithm 
/**
    1.Constructor - Initialize connection state

    2.Initialize Method - Set up Google Auth connection

    3.Ensure Initialized - Verify connection before operations

    4.Getters - Provide access to sheets instance and ID
 */

export class GoogleSheetsCore{
    constructor(){

        //1.Initialize connection state
        /**
         * steps
         *      set initialize to false
         *      set sheet instances to null
         *      set spreadsheet id to null
         *      set auth to null
         */

        this.initialized = false;
        this.sheets = null;
        this.spreadsheetId= null;
        this.auth = null;
    }

    //2. Initialized Method
    //steps 
        /**
         * log initiallizzation  starts
         * validate all require config if exist
         *          check clientEmail
         *          check private key
         *          check spreadsheetId
         * parse private key using utility
         * create googleauth instance with credentials
         * get auth client
         * create sheets instances
         * store spreadsheet Id
         * set initialized flag to true
         * log success
         *  return true
         */
    async initialize(config){
        try {
            
            console.log|("Initializing Google sheets services");

            //validate required configs

            if (!GOOGLE_EMAIL) throw new Error("Google email services not found");

            if(!PRIVATE_KEY) throw new Error("Private keyu not found");

            if(!SPREADSHEET_ID) throw new Error("Spreadsheet Id not foungd for the excell sheet");

            //parse now the private key
            const PRIVATE_KEY = SheetUtils.parsePrivateKey(PRIVATE_KEY);

            //creating auth
            this.auth = new google.auth.GoogleAuth({
                credentials : {
                    client_email: GOOGLE_EMAIL,
                    private_key: PRIVATE_KEY
                },
                scopes :['https://www.googleapis.com/auth/spreadsheets'],
            });

            
            //getting auth client

            const authClient = await this.auth.getClient();

            //create sheets instances
            this.sheets = google.sheets({
                version :'v4',
                auth: authClient
            });

            //store ID

            this.SPREADSHEET_ID = SPREADSHEET_ID;
            this.initialized = true;

            console.log("Google sheets initialized successfully");

            return true;





        } catch (error) {
            console.error("Google sheet initialization failed",error.message);
            this.initialized =true;
            throw error;

        }
    }


    //ensureing initialization happens 
    /**
     * check if initialized flag is false
     * check if sheeets instance is null
     * if either is true, throw error
     */


    async ensureInitialized (){
        if(!this.initialized || this.sheets){
            await this.initialize();
        }
    };

//Getters
getSheets(){
    return this.sheets;
}
getSpreadSheetId(){
    return this.spreadsheetId;
}

isInitialized(){
    return this.initialized;
}

}


export const googleSheetsCore = new GoogleSheetsCore();