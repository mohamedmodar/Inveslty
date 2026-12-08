import express from 'express';
import { getUserByEmail, createUser, hashSessionToken, isInvestmentType } from '../db/users';
import { random, hashPassword, verifyPassword, verifyLegacyPassword } from '../helpers';
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72;
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;
// Real bcrypt hash used only so a missing account takes about as long as a real check.
const DUMMY_PASSWORD_HASH = '$2b$12$XllipxDMJa3Y/UJtiYMzbOwF4XtFfzGfjLC4PU.RLerhwMGntpto2';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type PublicUserSource = {
  _id?: unknown;
  id?: unknown;
  username: string;
  email: string;
  occupation?: string;
  investmentType?: string;
};

const toPublicUser = (user: PublicUserSource) => ({
  id: user._id ?? user.id,
  username: user.username,
  email: user.email,
  occupation: user.occupation,
  investmentType: user.investmentType,
});

const readString = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

const isBcryptHash = (hash: string): boolean =>
  hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$');

const passwordMatches = async (
  password: string,
  storedHash: string,
  salt?: string
): Promise<boolean> => {
  if (isBcryptHash(storedHash)) {
    return verifyPassword(password, storedHash);
  }

  if (!salt) {
    return false;
  }

  return verifyLegacyPassword(salt, password, storedHash);
};

const setSessionCookie = (res: express.Response, sessionToken: string) => {
  res.cookie('MODAR-AUTH', sessionToken, {
    path: '/',
    httpOnly: true,
    // COOKIE_SECURE lets a plain-HTTP Docker/local deployment keep working.
    secure:
      process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === 'true'
        : process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE_MS,
  });
};

export const login = async (
  req: express.Request,
  res: express.Response
): Promise<any> => {
  try {
    const email = readString(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await getUserByEmail(email).select(
      '+authentication.salt +authentication.password'
    );

    const passwordOk = await passwordMatches(
      password,
      user?.authentication?.password ?? DUMMY_PASSWORD_HASH,
      user?.authentication?.salt
    );

    if (!user || !user.authentication?.password || !passwordOk) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!isBcryptHash(user.authentication.password)) {
      user.authentication.password = await hashPassword(password);
      user.authentication.salt = undefined;
    }

    const sessionToken = random();
    user.authentication.sessionToken = hashSessionToken(sessionToken);
    await user.save();

    setSessionCookie(res, sessionToken);

    return res.status(200).json(toPublicUser(user));
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const register = async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const email = readString(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const username = readString(req.body?.username);
    const occupation = readString(req.body?.occupation);
    const investmentType = readString(req.body?.investmentType);

    if (!email || !password || !username) {
      return res.status(400).json({ message: 'Email, password, and username are required' });
    }

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }

    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `Password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters`,
      });
    }

    if (username.length > 50) {
      return res.status(400).json({ message: 'Username must be 50 characters or fewer' });
    }

    if (occupation.length > 100) {
      return res.status(400).json({ message: 'Occupation must be 100 characters or fewer' });
    }

    if (investmentType && !isInvestmentType(investmentType)) {
      return res.status(400).json({ message: 'Invalid investment type' });
    }

    const parsedInvestmentType = isInvestmentType(investmentType) ? investmentType : undefined;

    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await hashPassword(password);
    const user = await createUser({
      email,
      username,
      occupation: occupation || undefined,
      investmentType: parsedInvestmentType,
      passwordHash: hashedPassword,
    });

    return res.status(201).json(toPublicUser(user));
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    ) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
