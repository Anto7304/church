//utility function
//algorithmn
/*
    1.Column Letter Conversion - Convert number to Excel column letter (1→A, 2→B, etc.)

    2.Column Number Conversion - Convert letter back to number

    3.Date Formatting - Standardize date format

    4. Number Conversion - Safely convert any value to number

    5.Private Key Parsing - Handle Google private key formatting

    6.Sleep Function - Add delays when needed


*/



export class SheetUtils{
    /*
    1.ALgortihm for Convert column number to letter

    steps--
    start with empty string
    while number > 0:
        a. get a remainder (number - 1) %26;
        b.convert reamainder to letter (65+number)
        c. prepend now letter to result
        d.divide numberby 26 (floor)
    return final letter
    */

    static getColumnLetter(columnNumber){
        let letter = '';
        while(columnNumber > 0){
            const temp = (columnNumber-1)%26;
            letter = String.fromCharCode(temp+65) + letter;//converts number to string and concatinate with the letter 
            columnNumber = Math.floor((columnNumber-1)/26);//controls the number of loops to happpend and terminate when columnNumber =0
        };

        return letter;
    }

    /*
    
    2. conver column letter to Number
    steps
        start with 0
        for each character in letter:
            a.multiply current number by 26
            b.add character value(charCode - 64)
        return final number
    */


    static getColumnNumber(columnLetter){
        let number = 0;
        for (let i =0;i < columnLetter.length; i++){
            number = number *26 + (columnLetter.charCodeAt(i)-64);
        }
        return number;
    };

    /*
    3. Date formatting
     steps
        if date provided, use it
        otherwise use current date
        convert to ISO String
        split at 'T' and take first part
        return YYYY-MM-DD
    */

    static formatDate(date = new Date()){
        return date.toISOString().split('T')[0];
    };

    //number convertion
    /*
    4.Number convertion

    steps
        try to convert value to number
        if results is NaN,return 0
        otherwise return the Number
    */


    static toNumber(value){
        const num = Number(value);
        return isNan(num)? 0 :num;
    }




    //private key parse

    /*
    4.PARSED key

    steps

        if no key, return as is
        remove sorrounding  qoutes
        if contains \n, replace with actual newlines
        return parsed key
    */
    static parsePrivateKey(key){
        if(!key) return key;
        let parsed = key.replace(/^["']|["']$/g,'');
        if(pasrsed.includes('\\n')){
            parsed = parsed.replace(/\\n/g,'\n');
        }
        return parsed;
    }



    /*
    
    5. SLEEP for milliseconds

    steps
        create promise
        set timeout to resolve after ms
        return promise
    */

    static sleep(ms){
        return new Promise(resolve => setTimeout(resolve,ms));
    }

}