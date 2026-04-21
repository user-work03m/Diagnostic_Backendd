import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { generateAuthTokens } from '../../utils/jwt.util.js';
import MESSAGES from '../../constant/message.js';
import RESPONSE_CODES from '../../constant/responseCode.js';
import { CustomError } from '../../errors/custom.error.js';
import { generateToken } from '../../utils/random.util.js';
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
}) => {
    const { email, password, fullName, agencyName, agencyType } = userData;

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
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);// 24 hours

    // Create user object, handling optional fields for exactOptionalPropertyTypes
    const newUserObj: any = {
        email,
        passwordHash,
        isConfirmed: false,
        verificationToken,
        verificationExpires,
    };
    // Create user
    const user = await User.create(newUserObj);

    // Send verification email
    const finalRedirect = process.env.FRONTEND_URL;
    if (!finalRedirect) {
        throw new CustomError(RESPONSE_CODES.INTERNAL_SERVER_ERROR, 'Frontend URL is not configured');
    }
    await sendVerificationEmail(email, verificationToken, finalRedirect);

    return {
        message: 'A verification link has been sent to your email. Please check your inbox.',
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
    // Find user by token and ensure token hasn't expired
    const user = await User.findOne({
        verificationToken: token,
        verificationExpires: { $gt: new Date() },
        isDeleted: false,
    });

    if (!user) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, 'Invalid or expired verification token');
    }

    // Update user status
    user.isConfirmed = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    await user.save();

    // Generate tokens for direct login
    const tokens = generateAuthTokens({
        user_id: user._id.toString(),
    });

    // Construct redirect URL with tokens
    const redirectUrl = new URL(redirectTo);
    redirectUrl.searchParams.append('access_token', tokens.access_token.token);
    redirectUrl.searchParams.append('refresh_token', tokens.refresh_token.token);
    redirectUrl.searchParams.append('type', 'signup');

    return redirectUrl.toString();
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

    // Check if email is confirmed
    if (!user.isConfirmed) {
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, MESSAGES.AUTH.UNVERIFIED_ACCOUNT);
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
        throw new CustomError(RESPONSE_CODES.UNAUTHORIZED, MESSAGES.AUTH.INVALID_CREDENTIALS);
    }

    // Generate tokens
    const tokens = generateAuthTokens({
        user_id: user._id.toString(),
    });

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
