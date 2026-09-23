import Anthropic from '@anthropic-ai/sdk'
import { prisma } from '../config/prisma.js'
import { tools } from '../agent/tools.js'
import { executeTool } from '../agent/execute.js'
import { systemPrompt } from '../agent/systemPrompt.js'
import { AppError } from '../utils/AppError.js'

const client = new Anthropic()
const MAX_ITER = 5
const MAX_INPUT_LENGTH = 1000

export async function sendMessage({ userId, conversationId, content }) {
  if (!content || content.trim().length === 0) {
    throw new AppError(400, 'EMPTY_MESSAGE', 'Le message est vide')
  }
  if (content.length > MAX_INPUT_LENGTH) {
    throw new AppError(400, 'MESSAGE_TOO_LONG', 'Le message est trop long')
  }

  const conversation = await getOrCreateConversation(userId, conversationId)

  await prisma.message.create({
    data: { conversationId: conversation.id, role: 'user', content },
  })

  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
    take: 20,
  })

  const messages = history.map((m) => ({ role: m.role, content: m.content }))
  const ctx = { userId }
  let finalText = ''

  for (let i = 0; i < MAX_ITER; i++) {
    const response = await client.messages.create({
      model: process.env.LLM_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      tools,
      messages,
    })

    messages.push({ role: 'assistant', content: response.content })

    if (response.stop_reason !== 'tool_use') {
      finalText = response.content.find((b) => b.type === 'text')?.text ?? ''
      break
    }

    const toolResults = []
    for (const block of response.content) {
      if (block.type === 'tool_use') {
        let result
        try {
          result = await executeTool(block.name, block.input, ctx)
        } catch {
          result = { error: "Erreur interne lors de l'exécution de l'outil" }
        }
        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(result),
        })
      }
    }
    messages.push({ role: 'user', content: toolResults })
  }

  if (!finalText) finalText = "Désolé, je n'arrive pas à répondre pour le moment."

  await prisma.message.create({
    data: { conversationId: conversation.id, role: 'assistant', content: finalText },
  })

  return { conversationId: conversation.id, reply: finalText }
}

async function getOrCreateConversation(userId, conversationId) {
  if (conversationId) {
    const conv = await prisma.conversation.findFirst({ where: { id: conversationId, userId } })
    if (!conv) throw new AppError(404, 'NOT_FOUND', 'Conversation introuvable')
    return conv
  }
  return prisma.conversation.create({ data: { userId } })
}
