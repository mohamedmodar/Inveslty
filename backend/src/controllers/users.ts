import express from 'express';
import { deleteUserById, getUsers, updateUserById } from '../db/users';

export const getAllUsers = async (req: express.Request, res: express.Response) : Promise<any> =>   {
    try {
        const users = await getUsers();
        return res.status(200).json(users);
    }
    catch (error) {
        console.log(error);
        return res.sendStatus(400);
    }
};

export const DeleteUser = async (req: express.Request, res: express.Response) : Promise<any> =>   {
    try {
        const {id} = req.params;

        const deletedUser = await deleteUserById(id);

        if (!deletedUser) {
            return res.sendStatus(404);
        }

        return res.json(deletedUser);
    }
    catch (error) {
        console.log(error);
        return res.sendStatus(400);
    }
};

export const updateUser = async (req: express.Request, res: express.Response) : Promise<any> => {
    try {
        const { id } = req.params;
        const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';

        if (!username || username.length > 50) {
            return res.sendStatus(400);
        }

        const user = await updateUserById(id, { username });

        if (!user) {
            return res.sendStatus(404);
        }

        return res.status(200).json(user).end();
    } catch (error) {
        console.log(error);
        return res.sendStatus(400);
    }
};
