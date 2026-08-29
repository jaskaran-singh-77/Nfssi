import { Router } from 'express';
import authRoutes from './auth.routes';
import intakeRoutes from './intake.routes';
import applicationRoutes from './application.routes';
import hygieneRoutes from './hygiene.routes';
import paymentRoutes from './payment.routes';
import vendorPassRoutes from './vendorPass.routes';
import { VendorPassController } from '../controllers/vendorPass.controller';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'StreetSanitation & VendorPass API',
    version: '1.0.0',
  });
});

router.use('/auth', authRoutes);
router.use('/intake', intakeRoutes);
router.use('/applications', applicationRoutes);
router.use('/applications', hygieneRoutes);
router.use('/applications', paymentRoutes);
router.use('/applications', vendorPassRoutes);

// Public prototype verification endpoint
router.get('/vendor-pass/:passId', VendorPassController.verifyPass);

export default router;