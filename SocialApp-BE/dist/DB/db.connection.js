import mongoose from 'mongoose';
import { dbConfig } from '../config/db.config.js';
const dbConnection = async () => {
    try {
        await mongoose.connect(dbConfig);
        console.log('Database connected successfully');
    }
    catch (error) {
        console.error('Error connecting to the database:', error);
    }
};
export default dbConnection;
