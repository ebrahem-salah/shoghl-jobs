import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompanyDocument extends Document {
  name: string;
  nameEn?: string;
  slug: string;
  logo: string;
  coverImage?: string;
  industry: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  description: string;
  employeesCount: string;
  foundedYear?: number;
  verified: boolean;
  featured: boolean;
  viewsCount: number;
  openJobsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema: Schema<ICompanyDocument> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم الشركة مطلوب'],
      trim: true,
    },
    nameEn: {
      type: String,
      trim: true,
      default: '',
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    logo: {
      type: String,
      default: '🏢',
    },
    coverImage: {
      type: String,
      default: '',
    },
    industry: {
      type: String,
      required: [true, 'قطاع وتصنيف الشركة مطلوب'],
      trim: true,
    },
    city: {
      type: String,
      required: true,
      default: 'السويس',
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'الحي أو المنطقة مطلوبة'],
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    whatsapp: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    employeesCount: {
      type: String,
      default: '+50 موظف',
    },
    foundedYear: {
      type: Number,
      default: 2000,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    openJobsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Search indexes
CompanySchema.index({ name: 'text', description: 'text', industry: 'text', district: 'text' });
CompanySchema.index({ city: 1, district: 1 });

const Company: Model<ICompanyDocument> =
  mongoose.models.Company || mongoose.model<ICompanyDocument>('Company', CompanySchema);

export default Company;
