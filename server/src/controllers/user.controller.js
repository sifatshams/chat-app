import axios from 'axios';
import TLSSigAPIV2 from 'tls-sig-api-v2';
import User from '../models/user.model.js';

// helper function for generate userSig
const generateUserSig = (userId) => {
  const SDKAppID = parseInt(process.env.TRTC_APP_ID);
  const SDKSecretKey = process.env.TRTC_SECRET_KEY;

  if (!SDKAppID || !SDKSecretKey) {
    throw new Error('SDK configuration missing in .env');
  }

  const api = new TLSSigAPIV2.Api(SDKAppID, SDKSecretKey);
  return api.genSig(userId, 15552000);
};

// create user in tencent server
const importUserToTencent = async (userId, nickName) => {
  try {
    const SDKAppID = parseInt(process.env.TRTC_APP_ID);
    const adminSig = generateUserSig('administrator');
    const random = Math.floor(Math.round() * 100000000);

    const url = `https://console.tim.qq.com/v4/im_open_login_svc/account_import?sdkappid=${SDKAppID}&identifier=administrator&usersig=${adminSig}&random=${random}&contenttype=json`;
    const response = await axios.post(url, {
      UserID: userId,
      Nick: nickName || userId,
      FaceUrl: '',
    });
    return response.data;
  } catch (error) {
    console.error('tencent import error', error.message);
  }
};

const loginAndGenerateUserSig = async (req, res) => {
  try {
    const { userId, nickName } = req.body;
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: 'UserId is required' });
    }

    let user = await User.findOne({ userId });
    const freshSig = generateUserSig(userId);
    if (!user) {
      user = await User.create({
        userId,
        userSig: freshSig,
        lastLogin: new Date(),
      });

      // tencent server import
      await importUserToTencent(userId, nickName);
    } else {
      user.userSig = freshSig;
      user.lastLogin = new Date();
      await user.save();
    }

    // success res
    return res.status(200).json({
      success: true,
      user: {
        userId: user.userId,
        userSig: user.userSig,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

export default loginAndGenerateUserSig;
