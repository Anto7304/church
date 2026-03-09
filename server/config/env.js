import { config } from "dotenv";


config({path: `.env.${process.env.NODE_ENV || 'development'}`});

export const {PORT,
    NODE_ENV,
    GOOGLE_EMAIL,
    PRIVATE_KEY,
    SPREADSHEET_ID,
    JWT_SECRET,
    JWT_EXPIRES_IN,
    CLIENT_URL
} = process.env;

