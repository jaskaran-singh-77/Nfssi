import mongoose, { Document, Schema, Model } from 'mongoose';

export type PassStatus = 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'PROTOTYPE';

export interface IVendorPass extends Document {
  _id: mongoose.Types.ObjectId;
  passNumber: string;
  applicationId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  syntheticReferenceId: string;
  businessType: string;
  foodCategories: string[];
  qrCodeData: string;
  vendorName?: string;
  businessName?: string;
  fssaiRegistrationNumber: string;
  vendingZone?: string;
  category: string;
  validFrom: Date;
  validUntil: Date;
  status: PassStatus;
  prototypeStatus: string;
  isPrototype: boolean;
  disclaimer: string;
  createdAt: Date;
  updatedAt: Date;
}

const VendorPassSchema = new Schema<IVendorPass>(
  {
    passNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    syntheticReferenceId: {
      type: String,
      required: true,
      index: true,
    },
    businessType: {
      type: String,
      required: true,
    },
    foodCategories: [{ type: String }],
    qrCodeData: {
      type: String,
      required: true,
    },
    vendorName: {
      type: String,
    },
    businessName: {
      type: String,
    },
    fssaiRegistrationNumber: {
      type: String,
      required: true,
      index: true,
    },
    vendingZone: {
      type: String,
      default: 'Designated Municipal Street Vending Zone A-1 (Demo)',
    },
    category: {
      type: String,
      default: 'Petty Food Manufacturer / Street Vendor',
    },
    validFrom: {
      type: Date,
      required: true,
      default: Date.now,
    },
    validUntil: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'EXPIRED', 'PROTOTYPE'],
      default: 'ACTIVE',
      index: true,
    },
    prototypeStatus: {
      type: String,
      default: 'PROTOTYPE',
    },
    isPrototype: {
      type: Boolean,
      default: true,
    },
    disclaimer: {
      type: String,
      default: 'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION — NOT A GOVERNMENT-ISSUED DOCUMENT',
    },
  },
  {
    timestamps: true,
  }
);

export const VendorPass: Model<IVendorPass> = mongoose.model<IVendorPass>(
  'VendorPass',
  VendorPassSchema
);