import { EAgencyType } from "../enums/agency.enum.js";



export type TAuthBase = {
    email: string;
    password: string;
};

export type TSignUpInput = TAuthBase & {
    fullName: string;
    agencyName: string;
    agencyType: EAgencyType;
};

export type TUserAccount = TSignUpInput & {
    isConfirmed: boolean;
    verificationToken: string | undefined;
    verificationExpires: Date | undefined;
};

export type TUser = TUserAccount & {
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}
