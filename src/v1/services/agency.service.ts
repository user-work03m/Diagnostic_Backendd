import Agency from '../models/agency.model';
import { CustomError } from '@/errors/custom.error';
import RESPONSE_CODES from '@/constant/responseCode';
import MESSAGES from '@/constant/message';

/**
 * Create a new agency for a user
 */
export const createAgency = async (userId: string, data: any) => {
    // Check if user already has an agency
    const existingAgency = await Agency.findOne({ userId: userId as any });
    if (existingAgency) {
        throw new CustomError(RESPONSE_CODES.BAD_REQUEST, 'User already has an agency associated');
    }
    return await Agency.create({ ...data, userId });
};

/**
 * Get agency details for a user
 */
export const getAgencyByUserId = async (userId: string) => {
    const agency = await Agency.findOne({ userId: userId as any });
    if (!agency) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, MESSAGES.AGENCY.NOT_FOUND);
    }
    return agency;
};

/**
 * Update agency details for a user
 */
export const updateAgency = async (userId: string, data: any) => {
    const agency = await Agency.findOneAndUpdate({ userId: userId as any }, data, { new: true });
    if (!agency) {
        throw new CustomError(RESPONSE_CODES.NOT_FOUND, MESSAGES.AGENCY.NOT_FOUND);
    }
    return agency;
};
