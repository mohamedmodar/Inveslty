import crypto from 'crypto';
import mongoose from 'mongoose';

export const INVESTMENT_TYPES = ['real-estate', 'gold', 'dollars', 'stocks', 'other'] as const;

export type InvestmentType = (typeof INVESTMENT_TYPES)[number];

export const isInvestmentType = (value: string): value is InvestmentType =>
  (INVESTMENT_TYPES as readonly string[]).includes(value);

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, maxlength: 50 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  occupation: { type: String, trim: true, maxlength: 100 },
  investmentType: { type: String, enum: INVESTMENT_TYPES },
  authentication: {
    password: { type: String, required: true, select: false },
    // Kept so a pre-bcrypt password can be checked once, then replaced.
    salt: { type: String, select: false },
    // SHA-256 of the cookie value. The raw token is never stored.
    sessionToken: { type: String, select: false, unique: true, sparse: true },
  },
});

export const UserModel = mongoose.model('User', UserSchema);

export type PublicUser = {
  _id: unknown;
  username: string;
  email: string;
  occupation?: string;
  investmentType?: string;
};

export type CreateUserInput = {
  username: string;
  email: string;
  occupation?: string;
  investmentType?: InvestmentType;
  passwordHash: string;
};

export type UpdateUserInput = {
  username?: string;
  occupation?: string;
  investmentType?: InvestmentType;
};

const PUBLIC_FIELDS = 'username email occupation investmentType';

export const hashSessionToken = (sessionToken: string) =>
  crypto.createHash('sha256').update(sessionToken).digest('hex');

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const toPublicUser = (user: PublicUser): PublicUser => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  occupation: user.occupation,
  investmentType: user.investmentType,
});

export const getUsers = () => UserModel.find().select(PUBLIC_FIELDS);

export const getUserByEmail = (email: string) =>
  UserModel.findOne({ email: normalizeEmail(email) });

export const getUserBySessionToken = (sessionToken: string) => {
  if (!sessionToken) {
    return Promise.resolve(null);
  }

  return UserModel.findOne({
    'authentication.sessionToken': hashSessionToken(sessionToken),
  });
};

export const getUserById = (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    return Promise.resolve(null);
  }

  return UserModel.findById(id).select(PUBLIC_FIELDS);
};

export const createUser = async (input: CreateUserInput): Promise<PublicUser> => {
  const user = await new UserModel({
    username: input.username,
    email: normalizeEmail(input.email),
    occupation: input.occupation,
    investmentType: input.investmentType,
    authentication: {
      password: input.passwordHash,
    },
  }).save();

  return toPublicUser(user);
};

export const deleteUserById = (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    return Promise.resolve(null);
  }

  return UserModel.findByIdAndDelete(id).select(PUBLIC_FIELDS);
};

export const updateUserById = (id: string, values: UpdateUserInput) => {
  if (!mongoose.isValidObjectId(id)) {
    return Promise.resolve(null);
  }

  const update: UpdateUserInput = {};

  if (values.username !== undefined) {
    update.username = values.username;
  }

  if (values.occupation !== undefined) {
    update.occupation = values.occupation;
  }

  if (values.investmentType !== undefined) {
    update.investmentType = values.investmentType;
  }

  return UserModel.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).select(PUBLIC_FIELDS);
};
