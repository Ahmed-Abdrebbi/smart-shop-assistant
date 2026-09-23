import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validate } from '../middlewares/validate.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { registerSchema, loginSchema, refreshSchema } from '../validators/auth.validator.js'
import {
  registerHandler, loginHandler, refreshHandler, logoutHandler, meHandler,
} from '../controllers/auth.controller.js'

const router = Router()

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })

router.post('/register', validate(registerSchema), registerHandler)
router.post('/login', loginLimiter, validate(loginSchema), loginHandler)
router.post('/refresh', validate(refreshSchema), refreshHandler)
router.post('/logout', authenticate, validate(refreshSchema), logoutHandler)
router.get('/me', authenticate, meHandler)

export default router
