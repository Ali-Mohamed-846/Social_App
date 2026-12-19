import express from "express"
import envConfig from "./config/env.config.js";
import userController from "./Modules/User/user.controller.js";
import authController from "./Modules/Auth/auth.controller.js";
import commentsController from "./Modules/Comments/comments.controller.js";
import postsController from "./Modules/Posts/posts.controller.js";
import dbConnection from "./DB/db.connection.js";
import { redisConnection } from "./common/Clients/redis.client.js";
import globalErrorHandler from "./Middlewares/global-error-handler-middleware.js";
import cors from 'cors'
import { createHandler } from "graphql-http/lib/use/express";
import { mainSchema } from "./GraphQl/main.schema.js";
import notificationsController from "./Modules/Notifications/notification.controller.js";
import { Server, Socket } from "socket.io";
import { ioIntializer } from "./Gateways/socketio.gateways.js";
const app: express.Application = express()


function InitializeControllers(app: express.Application) {

    app.get("/", (req, res) => {
        res.send("Hello you are in social app api")
    })

   app.use('/api/notifications', notificationsController);
   app.all("/graphql", createHandler({ schema: mainSchema }))
    app.use('/api/users/', userController),
        app.use('/api/auth/', authController),
        app.use('/api/comments/', commentsController),
        app.use('/api/posts/', postsController),

        app.use((req, res) => {
            res.status(404).send("Route not found")
        })
        app.use(globalErrorHandler)
}
function InitializeGlobalMiddlewares(app: express.Application) {
    app.use(cors(),express.json())
}

InitializeGlobalMiddlewares(app)
InitializeControllers(app)
dbConnection()
redisConnection()
const server = app.listen(envConfig.port, () => {
    console.log("server is running on", envConfig.port)
})

ioIntializer(server)