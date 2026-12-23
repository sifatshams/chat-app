import express from 'express';

import loginAndGenerateUserSig, {
  searchUsers,
} from '../controllers/user.controller.js';

const userRoute = express.Router();

// login and generate user sig
userRoute.post('/login', loginAndGenerateUserSig);

// search users
userRoute.get('/search', searchUsers);

export default userRoute;
