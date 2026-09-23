import * as authService from '../services/auth.service.js'
import { prisma } from '../config/prisma.js'

export async function registerHandler(req, res, next) {
  try {
    const result = await authService.register(req.body)
    res.status(201).json(result)
  } catch (err) { next(err) }
}

export async function loginHandler(req, res, next) {
  try {
    const result = await authService.login(req.body)
    res.json(result)
  } catch (err) { next(err) }
}

export async function refreshHandler(req, res, next) {
  try {
    const result = await authService.refresh(req.body.refreshToken)
    res.json(result)
  } catch (err) { next(err) }
}

export async function logoutHandler(req, res, next) {
  try {
    await authService.logout(req.user.id, req.body.refreshToken)
    res.status(204).send()
  } catch (err) { next(err) }
}

export async function meHandler(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, role: true, createdAt: true },
    })
    res.json(user)
  } catch (err) { next(err) }
}
