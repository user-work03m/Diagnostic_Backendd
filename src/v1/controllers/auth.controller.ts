import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service.js';
import RESPONSE_CODES from '../../constant/responseCode.js';
import MESSAGES from '../../constant/message.js';
import { handleErrorResponse } from '../../utils/error.util.js';
import { AuthenticatedRequest } from '../../middlewares/authenticate.js';

/**
 * @route POST /api/v1/auth/signup
 */
export const signUp = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.signUp(req.body);
        return res.status(RESPONSE_CODES.CREATED).json({
            success: true,
            message: result.message,
            data: result.user,
        });
    } catch (error) {
        handleErrorResponse(error, res, next);
    }
};

/**
 * @route GET /api/v1/auth/verify
 * @desc Verify via link click
 */
export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token, redirect_to } = req.query;
        if (!token) {
            return res.status(RESPONSE_CODES.BAD_REQUEST).json({
                success: false,
                message: 'Token is required',
            });
        }
        
        const redirectUrl = await authService.verifyEmail(
            token as string, 
            (redirect_to as string) || process.env.FRONTEND_URL || 'http://localhost:3000/auth/callback'
        );
        
        return res.redirect(redirectUrl);
    } catch (error: any) {
        const errorRedirect = `${process.env.FRONTEND_URL}/auth/error?message=${encodeURIComponent(error.message || 'Verification failed')}`;
        return res.redirect(errorRedirect);
    }
};

/**
 * @route POST /api/v1/auth/verify-otp
 * @desc Verify via 6-digit OTP
 */
export const verifyOTP = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(RESPONSE_CODES.BAD_REQUEST).json({
                success: false,
                message: 'Email and OTP are required',
            });
        }

        const result = await authService.verifyOTP(email, otp);
        return res.status(RESPONSE_CODES.OK).json({
            success: true,
            message: 'Email verified successfully',
            data: result,
        });
    } catch (error) {
        handleErrorResponse(error, res, next);
    }
};

/**
 * @route POST /api/v1/auth/signin
 */
export const signIn = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.signIn(req.body);
        return res.status(RESPONSE_CODES.OK).json({
            success: true,
            message: MESSAGES.AUTH.LOGGED_IN,
            data: result,
        });
    } catch (error) {
        handleErrorResponse(error, res, next);
    }
};

/**
 * @route GET /api/v1/auth/me
 */
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.user_id;
        if (!userId) {
            return res.status(RESPONSE_CODES.UNAUTHORIZED).json({
                success: false,
                message: MESSAGES.AUTH.UNAUTHORIZED,
                data: null,
            });
        }
        const user = await authService.getProfile(userId);
        return res.status(RESPONSE_CODES.OK).json({
            success: true,
            message: MESSAGES.USER.FETCHED,
            data: user,
        });
    } catch (error) {
        handleErrorResponse(error, res, next);
    }
};
