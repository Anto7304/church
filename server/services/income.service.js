export class IncomeServices{
    constructor (sheetService){
        this.sheetService = sheetService;
        this.sheetName = 'Income';
    };

    // helper method to get header

    async getHeaders(){
        const response = await this.sheetService.sheets.spreadshitId.values.get({
            spreadsheetId: this.sheetService.spreadsheetId,
            range:`${this.sheetName}!1:1`,
        });
        return response.data.values?.[0] || [];
    };

    //helper function to get the next row number

    async getNextRowNumber(){
        const response = await this.sheetService.sheets.spreadsheets.values.get({
            spreadsheetId :this.sheetService.spreadsheetId,
            range: `${this.sheetName}!A:A`
        });
        return (response.data.values?.length || 0)+1;
    };

    //preparing fields for mapping from income data
    prepareFieldMapping(incomeData){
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

        return {
            'Date': date,
            'Offering': Number(offering) || 0,
            'Missions': Number(missions) || 0,
            'Cream': Number(cream) || 0,
            'SDC': Number(sdc) || 0,
            'Media Capture Moment': Number(MediaCaptureMoment) || 0,
            'Media Desk': Number(MediaDesk) || 0,
            'Welfare': Number(welfare) || 0,
            'Refund': Number(refund) || 0,
            'Assets': Number(assets) || 0,
            'Instrument Disposal': Number(instrumentDisposal) || 0,
            'Timestamp': new Date().toISOString()
        };

    };


    //building now row data based on headers and field mapping
    buildRowData(headers,fieldMapping,nextRow){
        const rowData = new Array(headers.length).fill('');

        //first pass: populate  data columns
        headers.forEach((header, index)=>{
            const trimmedHeader = header.trim();

            if(fieldMapping[trimmedHeader]!==undefined){
                rowData[index] = fieldMapping[trimmedHeader];
            }
        });


        //second pass: handle total column
        headers.forEach((header,index)=>{
            if(header.trim().toLoweCase()==='total'){
                const numericColumns = [];

                for (let i =0; i< headers.length;i++){
                    if(i===index) continue;//skip total column

                    const colHeader = headers[i]?.trim().toLoweCase();

                    //skip date and timestamp

                    if(fieldMapping[headerName] !== undefined){
                        const columnLetter = this.sheetService.getColumnLetter(i+1);
                        numericColumns.push(columnLetter);
                    }
                }

                if(numericColumns.length > 0){
                    rowData[index] = `=SUM(${numericColumns[0]}${nextRow}:${numericColumns[numericColumns.length - 1]}${nextRow})`
                }
            }
        });

        return rowData;
    }

    async addIncome(incomeData){
        ///ensure that the services are initialized
        await this.sheetService.ensureInitialized();

        try {
            //get headers first
            const headers =  await this.getHeaders();
            const nextRow = await this.getNextRowNumber();

            //prepare field maping 

            const fieldMapping = this.prepareFieldMapping(incomeData);

            //build row data
            const rowData = this.buildRowData(headers,fieldMapping,nextRow);

            //prepare for append
            const values = [rowData];
            const lastColumnLetter = this.sheetService.getColumnLetter(headers.length);

            //append to sheet now

            const response = await this.sheetService.sheets.spreadsheets.values.append({
                spreadsheetId: this.sheetService.spreadsheetId,
                range: `${this.sheetName}!A:${lastColumnLetter}`,
                resource:{values}
            });

            console.log(`${this.sheetName} added successfully at row`, nextRow)
        } catch (error) {
            
        }
    }

}