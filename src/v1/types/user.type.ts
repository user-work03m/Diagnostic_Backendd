import { EAgencyType } from "../enums/agency.enum.js";

export type User = {
    id: string;
    email: string;
    fullName?: string | undefined;
    agencyName?: string | undefined;
    agencyType?: EAgencyType | undefined;
    passwordHash: string;
    isConfirmed: boolean;
    isDeleted: boolean;
    verificationToken?: string | undefined;
    verificationExpires?: Date | undefined;
    otp?: string | undefined;
    otpExpires?: Date | undefined;
    createdAt: string;
    updatedAt: string;
}
