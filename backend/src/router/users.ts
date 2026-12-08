import express from "express";
import { DeleteUser, updateUser } from "../controllers/users";
import { isAuthenticated, isOwner } from "../middlewares/index";

export default (router: express.Router) => {
  router.delete('/users/:id', isAuthenticated, isOwner, DeleteUser);
  router.patch('/users/:id', isAuthenticated, isOwner, updateUser);
};
