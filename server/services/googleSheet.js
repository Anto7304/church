import {google} from "googleapis";
import dotenv from 'dotenv';
import {SPREADSHEET_ID,PRIVATE_KEY,GOOGLE_EMAIL} from "../config/env.js"


dotenv.config();

class GoogleSheetService{
    constructor(){
        this.initialized = false;
        this.sheets = null;
        this.spreadsheetId = null;
    }

//helper function to convert column numbers to letter
getColumnLetter(columnNumber){
    let letter = '';
    while (columnNumber>0){
        const temporary = (columnNumber-1)%26;
        letter = String.fromCharCode(temporary + 65) +letter;
        columnNumber = Math.floor((columnNumber - 1)/26);
    }
    return letter;
}
// initializing thegooglesheet
async initialize(){
    try {
        console.log("Initializing google sheets");

        if(!GOOGLE_EMAIL) throw new Error("Google service email not found");
        
        if (!PRIVATE_KEY) throw new Error("Google private key not found");

        if(!SPREADSHEET_ID) throw new Error("Google sheet id not found");

        //creating an authentication client
        const auth =  new google.auth.GoogleAuth({
            credentials:{
                client_email: GOOGLE_EMAIL,
                private_key: PRIVATE_KEY.replace(/\\n/g,'\n'),
            },
            scopes :['https://www.googleapis.com/auth/spreadsheets'],
        });

        //get auth client

        const authClient = await auth.getClient();

        //create a sheet instance

        this.sheets = google.sheets({
            version:'v4',
            auth: authClient
        });

        this.spreadsheetId= SPREADSHEET_ID;
        this.initialized = true;

        console.log("Google sheet initialized successfull");
        console.log(`spreadsheet_Id : ${SPREADSHEET_ID}`);

    } catch (error) {

        console.error("Google sheet initialization Error");
        this.initialized= false;
        throw error;
        
    }
};


//ensuring initialization has happened
async ensureInitialized (){
    if(!this.initialized || this.sheets){
        await this.initialize();
    }
};


//income file
async addIncome (incomeData){
    await this.ensureInitialized();


    try {
        //setting default values to be 0
        const{
            date = new Date().toISOString().split('T')[0],//yyy-mm-dd
            offering = 0,
            missions = 0,
            cream= 0,
            sdc= 0,
            MediaCaptureMoment = 0,
            MediaDesk = 0,
            welfare = 0, 
            refund = 0,
            assets =0,
            instrumentDisposal = 0
        } = incomeData;


        // get first all the current headers
        const headerResponse = await this.sheets.spreadsheets.values.get({
                spreadsheetId: this.spreadsheetId,
                range:'Income!1:1',//it gets the first row header
        });


        const headers  = headerResponse.data.values?.[0] || [];

      

        //getting the last row
        const getLastRow = await this.sheets.spreadsheets.values.get({
            spreadsheetId: this.spreadsheetId,
            range: 'Income!A:A'
        });


        //get next row
        const nextRow= (getLastRow.data.value?.length || 0) +1;

        // create a row data

        const rowData = new Array(headers.length).fill('');


        headers.forEach((header,index)=>{
            const trimmedHeader = header.trim();

            if(fieldMapping[trimmedHeader] !== undefined){
                rowData[index] = fieldMapping[trimmedHeader];
            }

            if(trimmedHeader.toLowerCase() === 'total'){
                //finding numeric column before totals

                const numericColumns=[];

                for(let i =1; i<index;i++){//it will skip date column sinced it is starting at index 1
                    const colHeader = headers[i]?.trim().toLowerCase();
                    if(colHeader && colHeader !== 'total'&& colHeader !== 'timestamp'){
                        numericColumns.push(this.getColumnLetter(i+1));
                    }
                
                }

                if (numericColumns.length > 0){
                    rowData[index]=`=SUM(${numericColumns[0]}${nextRow}:${numericColumns[numericColumns.length - 1]}${nextRow})`;
                }
            }
        });


        const values = [rowData];
        const lastColumnLetter = this.getColumnLetter(headers.length);

        const responses = await this.sheets.spreadsheets.values.append({
            spreadsheetId:this.spreadsheetId,
            range: `Income!A:${lastColumnLetter}`,
            valueInputOption: 'USER_ENTERED',
            resource:{values}
        });

        console.log("Income added successfully");
        return responses;

    } catch (error) {
        console.error("Error when adding income: ",error.message);
        throw error;
    }
}


};






export default GoogleSheetService;