// api/index.js — Vercel Serverless Function 入口
import serverless from 'serverless-http';
import app from '../backend/src/app.js';

export const config = { maxDuration: 60 };

export default serverless(app);
