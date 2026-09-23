import { verifyAccessToken } from '../utils/jwt.js'
import { AppError } from '../utils/AppError.js'

export function authenticate(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Token manquant'))
  }
  try {
    const payload = verifyAccessToken(header.slice(7))
    req.user = { id: payload.sub, role: payload.role }
    next()
  } catch {
    next(new AppError(401, 'UNAUTHORIZED', 'Token invalide ou expiré'))
  }
}
