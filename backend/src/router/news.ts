import express from 'express';
import { getNews } from '../controllers/news';

export default (router: express.Router) => {
  router.get('/news', getNews);
};
