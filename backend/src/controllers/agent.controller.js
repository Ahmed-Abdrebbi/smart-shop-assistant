import * as agentService from '../services/agent.service.js'

export async function sendMessageHandler(req, res, next) {
  try {
    const result = await agentService.sendMessage({
      userId: req.user.id,
      conversationId: req.params.id === 'new' ? null : req.params.id,
      content: req.body.content,
    })
    res.json(result)
  } catch (err) { next(err) }
}
