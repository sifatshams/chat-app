import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    nickName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },

    userSig: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  },
);

const User = mongoose.model('User', userSchema);

export default User;
