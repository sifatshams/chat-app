import axios from 'axios';
import { generateUserSig, getTencentConfig } from '../config/tencent.js';

// generate a valid 32-bit random number
const generateRandom = () => {
  return Math.floor(Math.random() * 4294967296);
};

// call tencent im rest api (errors are logged by the controller)
const callTencentAPI = async (endpoint, payload) => {
  const { SDKAppID, apiHost, adminId } = getTencentConfig();
  const url = `https://${apiHost}/v4/${endpoint}`;

  const response = await axios.post(url, payload, {
    params: {
      sdkappid: SDKAppID,
      identifier: adminId,
      usersig: generateUserSig(adminId),
      random: generateRandom(),
      contenttype: 'json',
    },
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

  const data = response.data;

  if (!data || data.ErrorCode !== 0 || data.ActionStatus !== 'OK') {
    throw new Error(
      data?.ErrorInfo || `Tencent API returned ErrorCode: ${data?.ErrorCode}`,
    );
  }

  return data;
};

// check whether a user exists in tencent
const checkTencentAccount = async (userId) => {
  const result = await callTencentAPI('im_open_login_svc/account_check', {
    CheckItem: [{ UserID: userId }],
  });

  const account = result.ResultItem?.find((item) => item.UserID === userId);

  if (!account) {
    throw new Error('Tencent account check returned no result.');
  }

  if (account.ResultCode !== 0) {
    throw new Error(account.ResultInfo || 'Unable to check Tencent account.');
  }

  return account.AccountStatus === 'Imported';
};

// import user into tencent
const importUserToTencent = async (userId, nickName) => {
  return await callTencentAPI('im_open_login_svc/account_import', {
    UserID: userId,
    Nick: nickName || userId,
    FaceUrl: '',
  });
};

// ensure account exists in tencent
export const ensureTencentAccount = async (userId, nickName) => {
  const exists = await checkTencentAccount(userId);

  if (exists) {
    return true;
  }

  await importUserToTencent(userId, nickName);

  const imported = await checkTencentAccount(userId);

  if (!imported) {
    throw new Error('Tencent account import verification failed.');
  }

  return true;
};
