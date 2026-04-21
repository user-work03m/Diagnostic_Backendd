import { Schema, model } from 'mongoose';
import { User as IUser } from '../types/user.type.js';
import { EAgencyType } from '../enums/agency.enum.js';

const UserSchema = new Schema<IUser>(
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
        passwordHash: {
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
        otp: {
            type: String,
        },
        otpExpires: {
            type: Date,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

const User = model<IUser>('User', UserSchema);
export default User;