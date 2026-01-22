import express from 'express';
import Joi from 'joi';

const router = express.Router();

// Validation schema for business info
const businessSchema = Joi.object({
    name: Joi.string().required().messages({
        'string.empty': 'Business name is required',
        'any.required': 'Business name is required'
    }),
    industry: Joi.string().required().messages({
        'string.empty': 'Industry is required',
        'any.required': 'Industry is required'
    }),
    platforms: Joi.array().items(
        Joi.string().valid('meta', 'facebook', 'instagram', 'linkedin', 'google', 'tiktok')
    ).min(1).required().messages({
        'array.min': 'At least one platform must be selected',
        'any.required': 'Platforms are required'
    }),
    budget: Joi.number().min(0).required().messages({
        'number.min': 'Budget must be a positive number',
        'number.base': 'Budget must be a number',
        'any.required': 'Budget is required'
    }),
    goals: Joi.array().items(Joi.string()).min(1).required().messages({
        'array.min': 'At least one goal must be defined',
        'any.required': 'Goals are required'
    })
}).unknown(true); // Allow extra fields from frontend

// POST /api/business - Store business information
router.post('/business', async (req, res, next) => {
    try {
        const { error, value } = businessSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                error: 'Validation failed',
                details: error.details.map(d => d.message)
            });
        }

        // Return validated data so frontend can store it
        res.json({
            success: true,
            message: 'Business information validated successfully',
            data: value
        });
    } catch (error) {
        next(error);
    }
});

export default router;
