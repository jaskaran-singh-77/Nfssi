import { Request, Response, NextFunction } from 'express';
import { VendorPassService } from '../services/vendorPass.service';
import { AppError } from '../utils/appError';

export class VendorPassController {
  /**
   * POST /api/v1/applications/:id/pass
   * Generate synthetic Vendor Pass with QR payload
   */
  static async generatePass(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        return next(AppError.unauthorized('Authentication required'));
      }

      const { id } = req.params;
      const result = await VendorPassService.generatePass(
        id,
        req.user._id.toString()
      );

      res.status(200).json({
        success: true,
        message: 'Synthetic Vendor Pass generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/applications/:id/pass
   * Retrieve pass for an application
   */
  static async getPassForApplication(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        return next(AppError.unauthorized('Authentication required'));
      }

      const { id } = req.params;
      const result = await VendorPassService.getPassForApplication(
        id,
        req.user._id.toString()
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendor-pass/:passId
   * Public prototype verification endpoint
   */
  static async verifyPass(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { passId } = req.params;
      if (!passId) {
        return next(AppError.badRequest('passId parameter is required'));
      }

      const result = await VendorPassService.verifyPass(passId);

      res.status(200).json({
        success: true,
        message: 'Prototype pass verified',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}