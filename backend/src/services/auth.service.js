import bcrypt from 'bcrypt'
import { prisma } from '../config/prisma.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js'
import { hashToken } from '../utils/hashToken.js'
import { AppError } from '../utils/AppError.js'

const REFRESH_TTL_DAYS = 7

export async function register({ email, password, fullName }) {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'Cet email est déjà utilisé')

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      profile: fullName ? { create: { fullName } } : undefined,
    },
  })
  return issueTokens(user)
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email ou mot de passe incorrect')

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email ou mot de passe incorrect')

  return issueTokens(user)
}

export async function refresh(refreshToken) {
  let payload
  try {
    payload = verifyRefreshToken(refreshToken)
  } catch {
    throw new AppError(401, 'INVALID_REFRESH', 'Refresh token invalide')
  }

  const tokenHash = hashToken(refreshToken)
  const stored = await prisma.refreshToken.findFirst({
    where: { userId: payload.sub, tokenHash, revokedAt: null },
  })
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError(401, 'INVALID_REFRESH', 'Refresh token invalide ou expiré')
  }

  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } })

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  return issueTokens(user)
}

export async function logout(userId, refreshToken) {
  const tokenHash = hashToken(refreshToken)
  await prisma.refreshToken.updateMany({
    where: { userId, tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000),
    },
  })

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, role: user.role },
  }
}
