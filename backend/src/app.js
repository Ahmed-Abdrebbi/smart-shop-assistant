import express from "express"
import cors from "cors"
import helmet from "helmet"
import authRoutes from "./routes/auth.routes.js"
import productsRoutes from "./routes/products.routes.js"
import agentRoutes from "./routes/agent.routes.js"
import { errorHandler } from "./middlewares/error.middleware.js"

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
    res.json({status: 'ok'})
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/agent', agentRoutes)

app.use(errorHandler)

export default app
