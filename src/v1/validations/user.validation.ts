import joi from 'joi';
export const signInValidation = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(6).required()
})
export const signUpValidation = joi.object({
    fullName: joi.string().required(),
    email: joi.string().email().required(),
    agencyName: joi.string().required(),
    agencyType: joi.string().required(),
    password: joi.string().min(6).required()
})
export const getMeValidation = joi.object({
    user_id: joi.string().required()
})