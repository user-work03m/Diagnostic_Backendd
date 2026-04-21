import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import authenticate from '../../middlewares/authenticate.js';

const router = Router();

router.post('/signup', authController.signUp);
router.post('/signin', authController.signIn);
router.get('/verify', authController.verifyEmail);
router.post('/verify-otp', authController.verifyOTP);
router.get('/me', authenticate, authController.getMe);

export default router;
