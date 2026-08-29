import mongoose, { Document, Schema, Model } from 'mongoose';

export const APPLICATION_STATUSES = [
  'DRAFT',
  'VOICE_CAPTURED',
  'AI_PROCESSED',
  'REVIEW_PENDING',
  'USER_CONFIRMED',
  'ELIGIBILITY_CHECKED',
  'HYGIENE_GENERATED',
  'PAYMENT_PENDING',
  'PAYMENT_SIMULATED',
  'PASS_GENERATED',
  'COMPLETED',
] as const;

export type ApplicationStatus = typeof APPLICATION_STATUSES[number];

export interface IApplication extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  status: ApplicationStatus;
  voiceIntake?: {
    rawTranscript?: string;
    audioUrl?: string;
    detectedLanguage?: string;
    confidence?: number;
  };
  businessDetails?: {
    businessName?: string;
    ownerName?: string;
    phone?: string;
    stallType?: string; // e.g. tea_stall, street_food_vendor, hawker
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    monthlyTurnover?: number;
    annualTurnoverEstimated?: number;
    foodCategory?: string[]; // e.g. Snacks, Beverages, Meals
    waterSource?: string;
    wasteDisposalMethod?: string;
  };
  eligibility?: {
    path?: string;
    fee?: number;
    currency?: string;
    isPrototype?: boolean;
    message?: string;
    disclaimer?: string;
    criteriaNotes?: string[];
    fssaiTier?: 'BASIC_REGISTRATION' | 'STATE_LICENSE' | 'CENTRAL_LICENSE';
    isEligibleForBasic?: boolean;
    statutoryFee?: number;
    schemeName?: string;
    checkedAt?: Date;
  };
  hygieneChecklist?: {
    overallScore?: number;
    isPrototype?: boolean;
    completedItems?: string[];
    items?: Array<{
      id: string;
      title: string;
      description?: string;
      compliant: boolean;
      mandatory: boolean;
      guidance?: string;
    }>;
    generatedAt?: Date;
  };
  syntheticDocument?: {
    applicationRefNumber?: string;
    formType?: string; // Form A (FSSAI)
    documentTitle?: string;
    documentData?: string;
    mimeType?: string;
    fileSize?: number;
    isSynthetic?: boolean;
    generatedAt?: Date;
    downloadUrl?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'DRAFT',
      index: true,
    },
    voiceIntake: {
      rawTranscript: { type: String },
      audioUrl: { type: String },
      detectedLanguage: { type: String, default: 'en' },
      confidence: { type: Number },
    },
    businessDetails: {
      businessName: { type: String },
      ownerName: { type: String },
      phone: { type: String },
      stallType: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
      monthlyTurnover: { type: Number },
      annualTurnoverEstimated: { type: Number },
      foodCategory: [{ type: String }],
      waterSource: { type: String },
      wasteDisposalMethod: { type: String },
    },
    eligibility: {
      path: { type: String, default: 'basic_registration' },
      fee: { type: Number, default: 100 },
      currency: { type: String, default: 'INR' },
      isPrototype: { type: Boolean, default: true },
      message: { type: String },
      disclaimer: { type: String },
      criteriaNotes: [{ type: String }],
      fssaiTier: {
        type: String,
        enum: ['BASIC_REGISTRATION', 'STATE_LICENSE', 'CENTRAL_LICENSE'],
        default: 'BASIC_REGISTRATION',
      },
      isEligibleForBasic: { type: Boolean, default: true },
      statutoryFee: { type: Number, default: 100 },
      schemeName: { type: String, default: 'FSSAI Basic Registration Prototype' },
      checkedAt: { type: Date },
    },
    hygieneChecklist: {
      overallScore: { type: Number },
      isPrototype: { type: Boolean, default: true },
      completedItems: [{ type: String }],
      items: [
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          compliant: { type: Boolean, default: false },
          mandatory: { type: Boolean, default: true },
          guidance: { type: String },
        },
      ],
      generatedAt: { type: Date },
    },
    syntheticDocument: {
      applicationRefNumber: { type: String },
      formType: { type: String, default: 'FORM_A_BASIC_REGISTRATION' },
      documentTitle: { type: String },
      documentData: { type: String },
      mimeType: { type: String },
      fileSize: { type: Number },
      isSynthetic: { type: Boolean, default: true },
      generatedAt: { type: Date },
      downloadUrl: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

export const Application: Model<IApplication> = mongoose.model<IApplication>(
  'Application',
  ApplicationSchema
);