import TLSSigAPIV2 from 'tls-sig-api-v2';

// get tencent configuration
export const getTencentConfig = () => {
  const SDKAppID = Number(process.env.TRTC_APP_ID);
  const SDKSecretKey = process.env.TRTC_SECRET_KEY;
  const apiHost = process.env.TRTC_REST_DOMAIN;
  const adminId = process.env.TENCENT_ADMIN_ID || 'administrator';

  if (!Number.isSafeInteger(SDKAppID) || SDKAppID <= 0) {
    throw new Error('Invalid Tencent SDK App ID.');
  }

  if (!SDKSecretKey) {
    throw new Error('Tencent SDK Secret Key is missing.');
  }

  if (!apiHost) {
    throw new Error('Tencent REST API domain is missing.');
  }

  if (!adminId.trim()) {
    throw new Error('Tencent Admin ID is missing.');
  }

  return {
    SDKAppID,
    SDKSecretKey,
    apiHost: apiHost.replace(/^https?:\/\//, '').replace(/\/+$/, ''),
    adminId,
  };
};

// generate user sig
export const generateUserSig = (userId) => {
  const { SDKAppID, SDKSecretKey } = getTencentConfig();
  const api = new TLSSigAPIV2.Api(SDKAppID, SDKSecretKey);
  const expireTime = Number(process.env.USER_SIG_EXPIRE_SECONDS || 15552000);

  if (!Number.isInteger(expireTime) || expireTime <= 0) {
    throw new Error('Invalid UserSig expiration time.');
  }

  return api.genSig(userId, expireTime);
};
