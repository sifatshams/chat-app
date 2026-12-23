import { generateUserSig } from '../config/tencent.js';
import User from '../models/user.model.js';
import { ensureTencentAccount } from '../services/tencent.service.js';

// login and generate user sig
const loginAndGenerateUserSig = async (req, res) => {
  try {
    const userId =
      typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';

    const nickName =
      typeof req.body?.nickName === 'string' ? req.body.nickName.trim() : '';

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required.',
      });
    }

    if (userId.length > 32) {
      return res.status(400).json({
        success: false,
        message: 'User ID must not exceed 32 characters.',
      });
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID format.',
      });
    }

    if (nickName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Nickname must not exceed 100 characters.',
      });
    }

    await ensureTencentAccount(userId, nickName);

    const freshSig = generateUserSig(userId);

    // update the profile without overwriting an existing nickname with an empty value
    const updateFields = {
      userSig: freshSig,
      lastLogin: new Date(),
    };

    if (nickName) {
      updateFields.nickName = nickName;
    }

    const user = await User.findOneAndUpdate(
      { userId },
      {
        $set: updateFields,
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).select('userId nickName userSig');

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        userId: user.userId,
        nickName: user.nickName,
        userSig: user.userSig,
      },
    });
  } catch (error) {
    console.error('Tencent login error:', {
      message: error.message,
      status: error.response?.status,
      responseData: error.response?.data,
      code: error.code,
    });

    return res.status(500).json({
      success: false,
      message: 'Unable to login to Tencent Chat.',
      error:
        error.response?.data?.ErrorInfo ||
        error.response?.data?.ErrorCode ||
        error.message ||
        'Unknown server error.',
    });
  }
};

// search users by user id or nickname
export const searchUsers = async (req, res) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (query.length < 2) {
      return res.status(200).json({
        success: true,
        count: 0,
        users: [],
      });
    }

    if (query.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Search query is too long.',
        users: [],
      });
    }

    // escape regex special characters
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const searchRegex = {
      $regex: escapedQuery,
      $options: 'i',
    };

    const users = await User.find({
      $or: [{ userId: searchRegex }, { nickName: searchRegex }],
    })
      .select('userId nickName createdAt')
      .sort({ userId: 1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('User search error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to search users.',
      users: [],
    });
  }
};

export default loginAndGenerateUserSig;
