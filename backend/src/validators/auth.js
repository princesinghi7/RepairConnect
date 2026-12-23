
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must contain at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email address').transform(value => value.toLowerCase()),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  phone: z.string().optional(),
  role: z.enum(['CUSTOMER', 'PROVIDER']).default('CUSTOMER'),
  businessName: z.string().trim().min(2).max(120).optional()
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').transform(value => value.toLowerCase()),
  password: z.string().min(1, 'Password is required')
});

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: result.error.flatten(),
      details: result.error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  req.body = result.data;
  next();
};
