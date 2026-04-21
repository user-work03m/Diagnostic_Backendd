import { Schema, model } from 'mongoose';
import { TUser } from '../types/user.type.js';
import { EAgencyType } from '../enums/agency.enum.js';

const UserSchema = new Schema<TUser>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        fullName: {
            type: String,
            trim: true,
        },
        agencyName: {
            type: String,
            trim: true,
        },
        agencyType: {
            type: String,
            enum: Object.values(EAgencyType),
        },
        password: {
            type: String,
            required: true,
        },
        isConfirmed: {
            type: Boolean,
            default: false,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        verificationToken: {
            type: String,
        },
        verificationExpires: {
            type: Date,
        },
    },
    {
        timestamps: true,
        toObject: { virtuals: true },
        collection: 'users',

    }
);

const User = model<TUser>('User', UserSchema);
export default User;