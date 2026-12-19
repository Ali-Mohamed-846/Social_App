import {Router, type Request} from 'express'
import { responseFormatter } from '../../Middlewares/response-formatter.middleware.js';
import type { IAuthRequest, IUpdateProfile } from "../../common/Types/interfaces.types.js";
import { authenticate } from '../../Middlewares/authentication.middleware.js';
import commentsService from './comments.service.js';
import { Types } from 'mongoose';
import { BadRequestException } from '../../common/Utils/Errors/exception.error.js';

const commentsController = Router()


commentsController.post('/create-comment/:postId', authenticate, responseFormatter(async (req: Request) => {
    const { content, parentId } = req.body;

if (!content || !content.trim())  throw new BadRequestException(   "Content is required", null, "CONTENT_REQUIRED");

    const postId = req.params.postId as string;

    if (!Types.ObjectId.isValid(postId)) {
        throw new BadRequestException("Invalid Post ID", null, "ID_INVALID");
    }

    if (parentId && !Types.ObjectId.isValid(parentId)) {
        throw new BadRequestException("Invalid Parent ID", null, "ID_INVALID");
    }

    const user = (req as IAuthRequest).authUser;

    const result = await commentsService.createComment(content, user._id, new Types.ObjectId(postId),parentId ? new Types.ObjectId(parentId) : null);

    return {
        message: parentId ? "Reply created successfully" : "Comment created successfully",
        data: result,
        statusCode: 201
    };
}));

commentsController.get("/comment/:commentId", authenticate, responseFormatter(async (req: Request) => {

    const commentId = req.params.commentId as string;

    if (!Types.ObjectId.isValid(commentId)) {
        throw new BadRequestException("Invalid Comment ID", null, "ID_INVALID");
    }

    const result = await commentsService.getComment(new Types.ObjectId(commentId));

    return {
        message: "Comment",
        data: result,
        statusCode: 200
    };
}));


commentsController.patch("/comment-update/:commentId", authenticate, responseFormatter(async (req: IAuthRequest) => {

    const { content } = req.body;

    if (!content || !content.trim())  throw new BadRequestException(   "Content is required", null, "CONTENT_REQUIRED");

    const commentId = req.params.commentId as string;

    if (!Types.ObjectId.isValid(commentId)) {
        throw new BadRequestException("Invalid Comment ID", null, "ID_INVALID");
    }

    const result = await commentsService.updateComment( new Types.ObjectId(commentId),req.authUser._id,{ content });

    return {
        message: "Comment updated successfully", data: result,statusCode: 200
    };
}));


commentsController.get("/all-post-comments/:postId",authenticate, responseFormatter(async (req: Request) => {
     const postId = req.params.postId as string
 if (!Types.ObjectId.isValid(postId)) {
            throw new BadRequestException("Invalid ID",  null, "ID_INVALID");
        }
    const result = await commentsService.getPostComments(new Types.ObjectId(postId));

    return {message: "All Post Comments", data: result, statusCode: 200};
}));


commentsController.delete("/:commentId", authenticate, responseFormatter(async (req: Request) => {

    const user = (req as IAuthRequest).authUser;
    const commentId = req.params.commentId as string;
    if (!Types.ObjectId.isValid(commentId)) {
        throw new BadRequestException("Invalid Comment ID", null, "ID_INVALID");
    }
    const result = await commentsService.deleteComment(new Types.ObjectId(commentId),user._id);

    return {message: "Comment deleted successfully",data: result,statusCode: 200};

}));
  


export default commentsController;