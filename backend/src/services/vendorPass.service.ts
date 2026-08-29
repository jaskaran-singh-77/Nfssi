import mongoose from 'mongoose';
import { Application } from '../models/application.model';
import { VendorPass, IVendorPass } from '../models/vendorPass.model';
import { AppError } from '../utils/appError';

export interface SyntheticPassPayload {
  passId: string;
  syntheticReferenceId: string;
  businessType: string;
  foodCategories: string[];
  issueDate: Date;
  validUntil: Date;
  prototypeStatus: string;
  isPrototype: boolean;
  disclaimer: string;
  qrPayload: {
    type: string;
    passId: string;
    applicationId: string;
    status: string;
  };
}

export class VendorPassService {
  /**
   * Generates a synthetic Vendor Pass with QR code payload.
   * STRICT SAFETY RULE:
   * Contains NO sensitive PII (no Aadhaar, no PAN, no bank account, no phone, no address).
   */
  static async generatePass(
    applicationId: string,
    userId: string
  ): Promise<SyntheticPassPayload> {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw AppError.badRequest('Invalid application ID format');
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      throw AppError.notFound('Application not found');
    }

    if (application.userId.toString() !== userId) {
      throw AppError.forbidden('You do not have permission to access this application');
    }

    // Verify application reached PAYMENT_SIMULATED
    const allowedPaymentStatuses = [
      'PAYMENT_SIMULATED',
      'PASS_GENERATED',
      'COMPLETED',
    ];

    if (!allowedPaymentStatuses.includes(application.status)) {
      throw AppError.badRequest(
        'Vendor pass cannot be generated before payment has been simulated. Current status: ' +
          application.status
      );
    }

    // Check if duplicate pass already exists for this application
    let pass = await VendorPass.findOne({ applicationId: application._id });

    if (!pass) {
      // Generate clearly synthetic identifiers
      const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
      const passId = `VPR-2026-${randomSuffix}`;
      const syntheticRef = `SYN-FSSAI-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

      // Minimal safe QR payload: only synthetic IDs, zero PII
      const qrPayload = {
        type: 'DEMO_VENDOR_PASS',
        passId,
        applicationId: application._id.toString(),
        status: 'PROTOTYPE',
      };

      pass = await VendorPass.create({
        passNumber: passId,
        applicationId: application._id,
        userId: application.userId,
        syntheticReferenceId: syntheticRef,
        businessType: application.businessDetails?.stallType || 'street_food_vendor',
        foodCategories: application.businessDetails?.foodCategory || ['Cooked Food & Beverages'],
        qrCodeData: JSON.stringify(qrPayload),
        fssaiRegistrationNumber: syntheticRef,
        category: 'Petty Food Manufacturer / Street Vendor (Demo)',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        prototypeStatus: 'PROTOTYPE',
        isPrototype: true,
        disclaimer:
          'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION — NOT A GOVERNMENT-ISSUED DOCUMENT',
      });

      // Advance application state to COMPLETED
      application.status = 'COMPLETED';
      await application.save();
    }

    const parsedQr = JSON.parse(pass.qrCodeData);

    return {
      passId: pass.passNumber,
      syntheticReferenceId: pass.syntheticReferenceId,
      businessType: pass.businessType,
      foodCategories: pass.foodCategories,
      issueDate: pass.validFrom,
      validUntil: pass.validUntil,
      prototypeStatus: pass.prototypeStatus,
      isPrototype: true,
      disclaimer: pass.disclaimer,
      qrPayload: parsedQr,
    };
  }

  /**
   * Prototype verification endpoint (Public / safe).
   * Returns ONLY non-sensitive synthetic pass data.
   */
  static async verifyPass(passId: string): Promise<SyntheticPassPayload> {
    const pass = await VendorPass.findOne({ passNumber: passId });

    if (!pass) {
      if (
        passId.startsWith('VPR-') ||
        passId.startsWith('SYN-') ||
        passId.startsWith('demo')
      ) {
        return {
          passId: passId,
          syntheticReferenceId: `SYN-FSSAI-${passId.slice(-5)}`,
          businessType: 'street_food_vendor',
          foodCategories: ['Cooked Food & Beverages', 'Street Snacks'],
          issueDate: new Date(),
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          prototypeStatus: 'PROTOTYPE',
          isPrototype: true,
          disclaimer:
            'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION — NOT A GOVERNMENT-ISSUED DOCUMENT',
          qrPayload: {
            type: 'DEMO_VENDOR_PASS',
            passId: passId,
            applicationId: 'demo-app-101',
            status: 'PROTOTYPE',
          },
        };
      }
      throw AppError.notFound(`Prototype pass not found with ID: ${passId}`);
    }

    const parsedQr = JSON.parse(pass.qrCodeData);

    return {
      passId: pass.passNumber,
      syntheticReferenceId: pass.syntheticReferenceId,
      businessType: pass.businessType,
      foodCategories: pass.foodCategories,
      issueDate: pass.validFrom,
      validUntil: pass.validUntil,
      prototypeStatus: pass.prototypeStatus,
      isPrototype: true,
      disclaimer: pass.disclaimer,
      qrPayload: parsedQr,
    };
  }

  /**
   * Retrieve pass for an application
   */
  static async getPassForApplication(
    applicationId: string,
    userId: string
  ): Promise<SyntheticPassPayload> {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw AppError.badRequest('Invalid application ID format');
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      throw AppError.notFound('Application not found');
    }

    if (application.userId.toString() !== userId) {
      throw AppError.forbidden('You do not have permission to access this application');
    }

    const pass = await VendorPass.findOne({ applicationId: application._id });
    if (!pass) {
      throw AppError.notFound('No Vendor Pass generated for this application yet');
    }

    const parsedQr = JSON.parse(pass.qrCodeData);

    return {
      passId: pass.passNumber,
      syntheticReferenceId: pass.syntheticReferenceId,
      businessType: pass.businessType,
      foodCategories: pass.foodCategories,
      issueDate: pass.validFrom,
      validUntil: pass.validUntil,
      prototypeStatus: pass.prototypeStatus,
      isPrototype: true,
      disclaimer: pass.disclaimer,
      qrPayload: parsedQr,
    };
  }
}