import { EAgencyType } from "../enums/agency.enum.js";

export type TAgencyInput = {
    name: string;
    type: EAgencyType;
};

export type TAgency = TAgencyInput & {
    userId: string;
    createdAt: Date;
    updatedAt: Date;
};
