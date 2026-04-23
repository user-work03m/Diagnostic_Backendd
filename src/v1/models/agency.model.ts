import { Schema, model, Document, Types } from 'mongoose';
import { EAgencyType } from '../enums/agency.enum';

export interface IAgency extends Document {
    userId: Types.ObjectId;
    name: string;
    type: EAgencyType;
    createdAt: Date;
    updatedAt: Date;
}

const AgencySchema = new Schema<IAgency>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(EAgencyType),
            required: true,
        },
    },
    {
        timestamps: true,
        collection: 'agencies',
    }
);

const Agency = model<IAgency>('Agency', AgencySchema);
export default Agency;
