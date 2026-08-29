import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Application } from '../models/application.model';
import { EligibilityService } from '../services/eligibility.service';
import { AppError } from '../utils/appError';

export class ApplicationController {
  /**
   * GET /api/v1/applications/:id
   * Fetch application by ID for review screen
   */
  static async getApplication(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        return next(AppError.unauthorized('Authentication required'));
      }

      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(AppError.badRequest('Invalid application ID format'));
      }

      const application = await Application.findById(id);
      if (!application) {
        return next(AppError.notFound('Application not found'));
      }

      if (application.userId.toString() !== req.user._id.toString()) {
        return next(AppError.forbidden('You do not have permission to access this application'));
      }

      res.status(200).json({
        success: true,
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/applications/:id
   * Confirm or update AI-extracted business profile
   * Transitions status: AI_PROCESSED / REVIEW_PENDING -> USER_CONFIRMED
   */
  static async confirmBusinessReview(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        return next(AppError.unauthorized('Authentication required'));
      }

      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(AppError.badRequest('Invalid application ID format'));
      }

      const application = await Application.findById(id);
      if (!application) {
        return next(AppError.notFound('Application not found'));
      }

      if (application.userId.toString() !== req.user._id.toString()) {
        return next(AppError.forbidden('You do not have permission to update this application'));
      }

      const {
        kind_of_business,
        food_categories,
        business_description,
        annual_turnover_estimated,
      } = req.body;

      application.businessDetails = {
        ...application.businessDetails,
        stallType: kind_of_business,
        foodCategory: food_categories,
        annualTurnoverEstimated:
          annual_turnover_estimated ?? application.businessDetails?.annualTurnoverEstimated,
      };

      application.status = 'USER_CONFIRMED';
      await application.save();

      res.status(200).json({
        success: true,
        message: 'Business review confirmed successfully',
        data: {
          applicationId: application._id.toString(),
          status: application.status,
          businessDetails: application.businessDetails,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/applications/:id/check-eligibility
   * Deterministic prototype eligibility engine
   * Transitions status: USER_CONFIRMED -> ELIGIBILITY_CHECKED
   */
  static async checkEligibility(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        return next(AppError.unauthorized('Authentication required'));
      }

      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(AppError.badRequest('Invalid application ID format'));
      }

      const application = await Application.findById(id);
      if (!application) {
        return next(AppError.notFound('Application not found'));
      }

      if (application.userId.toString() !== req.user._id.toString()) {
        return next(AppError.forbidden('You do not have permission to access this application'));
      }

      // Verify that the application has confirmed business data
      const confirmedStatuses = ['USER_CONFIRMED', 'ELIGIBILITY_CHECKED', 'COMPLETED'];
      if (!confirmedStatuses.includes(application.status)) {
        return next(
          AppError.badRequest(
            'Cannot evaluate eligibility: Business information must be reviewed and confirmed first.'
          )
        );
      }

      // Run deterministic eligibility rules engine
      const eligibilityResult = EligibilityService.evaluate({
        kind_of_business: application.businessDetails?.stallType,
        food_categories: application.businessDetails?.foodCategory,
        annual_turnover_estimated: application.businessDetails?.annualTurnoverEstimated,
      });

      // Save eligibility results
      application.eligibility = {
        path: eligibilityResult.path,
        fee: eligibilityResult.fee,
        currency: eligibilityResult.currency,
        isPrototype: eligibilityResult.isPrototype,
        message: eligibilityResult.message,
        disclaimer: eligibilityResult.disclaimer,
        criteriaNotes: eligibilityResult.criteriaNotes,
        checkedAt: new Date(),
      };

      application.status = 'ELIGIBILITY_CHECKED';
      await application.save();

      res.status(200).json({
        success: true,
        data: {
          applicationId: application._id.toString(),
          eligibility: {
            path: eligibilityResult.path,
            fee: eligibilityResult.fee,
            currency: eligibilityResult.currency,
            isPrototype: eligibilityResult.isPrototype,
            message: eligibilityResult.message,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}