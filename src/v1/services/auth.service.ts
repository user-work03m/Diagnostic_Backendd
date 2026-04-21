import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { generateAuthTokens } from '../../utils/jwt.util.js';
import MESSAGES from '../../constant/message.js';
import RESPONSE_CODES from '../../constant/responseCode.js';
import { CustomError } from '../../errors/custom.error.js';
import { generateOTP, generateToken } from '../../utils/random.util.js';
import { sendVerificationEmail } from '../../email/auth.email.js';

/**
 * Register a new user
 */
export const signUp = async (userData: {
    email: string;
    password: string;
    fullName?: string;
    agencyName?: string;
    agencyType?: any;
    redirectTo?: string;
}) => {
    const { email, password, fullName, agencyName, agencyType, redirectTo } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email, isDeleted: false });
    if (existingUser) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, MESSAGES.AUTH.EMAIL_ALREADY_EXISTS);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Generate verification token (for link)
    const verificationToken = generateToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Generate OTP (for manual entry)
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user object, handling optional fields for exactOptionalPropertyTypes
    const newUserObj: any = {
        email,
        passwordHash,
        isConfirmed: false,
        verificationToken,
        verificationExpires,
        otp,
        otpExpires,
    };

    if (fullName !== undefined) newUserObj.fullName = fullName;
    if (agencyName !== undefined) newUserObj.agencyName = agencyName;
    if (agencyType !== undefined) newUserObj.agencyType = agencyType;

    // Create user
    const user = await User.create(newUserObj);

    // Send verification email
    const finalRedirect = redirectTo || process.env.FRONTEND_URL || 'http://localhost:3000/auth/callback';
    await sendVerificationEmail(email, verificationToken, finalRedirect);

    return {
        message: 'A verification link and OTP have been sent to your email.',
        user: {
            id: user._id,
            email: user.email,
        },
    };
};

/**
 * Verify user email via Link and log them in
 */
export const verifyEmail = async (token: string, redirectTo: string) => {
    const user = await User.findOne({
        verificationToken: token,
        verificationExpires: { $gt: new Date() },
        isDeleted: false,
    });

    if (!user) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, 'Invalid or expired verification token');
    }

    user.isConfirmed = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const tokens = generateAuthTokens({ user_id: user._id.toString() });

    const redirectUrl = new URL(redirectTo);
    redirectUrl.searchParams.append('access_token', tokens.access_token.token);
    redirectUrl.searchParams.append('refresh_token', tokens.refresh_token.token);
    redirectUrl.searchParams.append('type', 'signup');

    return redirectUrl.toString();
};

/**
 * Verify user via OTP and return tokens
 */
export const verifyOTP = async (email: string, otp: string) => {
    const user = await User.findOne({
        email,
        otp,
        otpExpires: { $gt: new Date() },
        isDeleted: false,
    });

    if (!user) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, 'Invalid or expired OTP');
    }

    user.isConfirmed = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const tokens = generateAuthTokens({ user_id: user._id.toString() });

    return {
        user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
        },
        tokens,
    };
};

/**
 * Login user
 */
export const signIn = async (credentials: { email: string; password: string }) => {
    const { email, password } = credentials;

    const user = await User.findOne({ email, isDeleted: false });
    if (!user) {
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, MESSAGES.AUTH.INVALID_CREDENTIALS);
    }

    if (!user.isConfirmed) {
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, MESSAGES.AUTH.UNVERIFIED_ACCOUNT);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, MESSAGES.AUTH.INVALID_CREDENTIALS);
    }

    const tokens = generateAuthTokens({ user_id: user._id.toString() });

    return {
        user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            agencyName: user.agencyName,
            agencyType: user.agencyType,
            createdAt: user.createdAt,
        },
        tokens,
    };
};

/**
 * Get user profile by ID
 */
export const getProfile = async (userId: string) => {
    const user = await User.findById(userId).select('-passwordHash');
    if (!user || user.isDeleted) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, MESSAGES.USER.NOT_FOUND);
    }
    return user;
};
