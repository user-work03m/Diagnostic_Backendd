import { Router } from 'express';
import authRoutes from './auth.route';
import agencyRoutes from './agency.route';
import reportRoutes from './report.route';
import analyticsRoutes from './analytics.route';
import checkinRoutes from './checkin.route';
import subscriptionRoutes from './subscription.route';

const router = Router();

router.use('/auth', authRoutes);
router.use('/agencies', agencyRoutes);
router.use('/reports', reportRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/checkins', checkinRoutes);
router.use('/subscriptions', subscriptionRoutes);

export default router;
