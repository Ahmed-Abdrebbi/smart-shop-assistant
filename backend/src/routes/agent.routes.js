import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { authenticate } from '../middlewares/auth.middleware.js'
import { sendMessageHandler } from '../controllers/agent.controller.js'

const router = Router()
const agentLimiter = rateLimit({ windowMs: 60 * 1000, max: 15 })

router.post('/conversations/:id/messages', authenticate, agentLimiter, sendMessageHandler)

export default router
