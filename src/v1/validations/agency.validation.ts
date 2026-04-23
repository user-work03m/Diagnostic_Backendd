import joi from 'joi';
import { EAgencyType } from '../enums/agency.enum.js';

export const createAgencyValidation = joi.object({
    name: joi.string().required(),
    type: joi.string().valid(...Object.values(EAgencyType)).required(),
});

export const updateAgencyValidation = joi.object({
    name: joi.string(),
    type: joi.string().valid(...Object.values(EAgencyType)),
});
