import express from 'express';
import authntecation from './authntecation';
import users from './users';
import chatbot from './chatbot';
import prediction from './prediction';
import investment from './investment';
import news from './news';

const router = express.Router();

export default () => {
    authntecation(router);
    users(router);
    chatbot(router);
    prediction(router);
    investment(router);
    news(router);
  return router;
};
