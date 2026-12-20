import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import TokenService from "../common/Services/token.service.js";
import { ChatInitiation } from "../Modules/Chat/Services/chat.js";
const tokenService = new TokenService;
export const connectedSockets = new Map();
let io = null;
function socketAuthentication(socket, next) {
    const token = socket.handshake.auth.authorization;
    if (!token) {
        return next(new Error("Authentication token is required"));
    }
    const decodedData = tokenService.verifyToken({
        token,
        secret: process.env.USER_ACCESS_TOKEN_SECRET
    });
    if (typeof decodedData === "string" || !("_id" in decodedData)) {
        return next(new Error("Invalid token payload"));
    }
    socket.data = { userId: decodedData._id };
    const userTabs = connectedSockets.get(socket.data.userId);
    if (!userTabs)
        connectedSockets.set(socket.data.userId, [socket.id]);
    else
        userTabs.push(socket.id);
    socket.emit('connected', { user: { _id: socket.data.userId, firstName: decodedData.firstName, lastName: decodedData.lastName } });
    next();
}
function socketDisconnection(socket) {
    socket.on('disconnect', () => {
        const userId = socket.data.userId;
        let userTabs = connectedSockets.get(userId);
        if (userTabs && userTabs.length) {
            userTabs = userTabs.filter((tab) => tab !== socket.id);
            if (!userTabs.length)
                connectedSockets.delete(userId);
        }
        socket.broadcast.emit('disconnect_user', { userId, socketId: socket.id });
    });
}
export const ioIntializer = (server) => {
    io = new Server(server, { cors: { origin: '*' } });
    io.use(socketAuthentication);
    io.on('connection', (socket) => {
        ChatInitiation(socket);
        socketDisconnection(socket);
    });
};
export const getIo = () => {
    try {
        if (!io)
            throw new Error('Socket.io not initialized');
        return io;
    }
    catch (error) {
        console.log(error);
    }
};
