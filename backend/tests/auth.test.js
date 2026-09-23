import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('Auth flow', () => {
  const email = `test_${Date.now()}@example.com`
  const password = 'Password123!'

  it('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password })
    expect(res.status).toBe(201)
    expect(res.body.accessToken).toBeDefined()
  })

  it('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password })
    expect(res.status).toBe(409)
  })

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password })
    expect(res.status).toBe(200)
    expect(res.body.accessToken).toBeDefined()
  })

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong' })
    expect(res.status).toBe(401)
  })
})
