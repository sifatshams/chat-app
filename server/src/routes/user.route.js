import express from 'express';
import loginAndGenerateUserSig from '../controllers/user.controller.js';

const userRoute = express.Router();

userRoute.post('/login', loginAndGenerateUserSig);

export default userRoute;
