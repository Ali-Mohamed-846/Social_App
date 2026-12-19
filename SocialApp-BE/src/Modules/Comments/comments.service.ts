import { BadRequestException, NotFoundException } from "../../common/Utils/Errors/exception.error.js";
import { Types } from "mongoose";
import CommentsRepository from "../../DB/Repositories/comments.repository.js";
import PostsRepository from "../../DB/Repositories/posts.repository.js";
import NotificationService from "../../Modules/Notifications/notification.service.js";
import Comments from "../../DB/models/comments.model.js";



class CommentService {

    private commentRepo = new CommentsRepository()
    private postRepo = new PostsRepository()


    createComment = async (content: string, createdBy: Types.ObjectId, postId: Types.ObjectId, parentId: Types.ObjectId | null = null) => {

        const post = await this.postRepo.findDocumentById(postId);

        if (!post) throw new NotFoundException("Post not found", null, "NOT_FOUND_POST");

        let recipientId = post.createdBy;

        if (parentId) {
            const parentComment = await this.commentRepo.findDocumentById(parentId);


            if (!parentComment) {
                throw new NotFoundException("Parent Comment not found", null, "NOT_FOUND_COMMENT");
            }

            if (parentComment.postId.toString() !== postId.toString() || parentComment.parentId) {

                throw new BadRequestException("Invalid Parent Comment", null, "INVALID_PARENT");
            }

            recipientId = parentComment.createdBy;
        }

        const comment = await this.commentRepo.createDocument({ postId, createdBy, content, parentId });

        let notificationType;

        if (parentId) {
            notificationType = "reply";
        } else {
            notificationType = "comment";
        }

        await NotificationService.createNotification(recipientId,createdBy, notificationType,  comment._id );

        return comment;
    };


    getComment = async (commentId: Types.ObjectId) => {

        const comment = await this.commentRepo.findDocumentById(commentId);

        if (!comment) {
            throw new NotFoundException("Comment not found", null, "NOT_FOUND_COMMENT");
        }

        const replies = await this.commentRepo.findDocuments({
            parentId: commentId
        });

        comment.set("replies", replies);

        return comment;
    };

    updateComment = async (
        commentId: Types.ObjectId,
        userId: Types.ObjectId,
        data: { content: string }
    ) => {

        const comment = await this.commentRepo.findDocumentById(commentId);

        if (!comment) {
            throw new NotFoundException("Comment not found", null, "NOT_FOUND_COMMENT");
        }

        if (comment.createdBy.toString() !== userId.toString()) {
            throw new BadRequestException("Not allowed", null, "FORBIDDEN");
        }

        const updatedComment = await this.commentRepo.updateDocument(
            commentId,
            { $set: data }
        );

        return updatedComment;
    };


 getPostComments = async (postId: Types.ObjectId) => {

    const comments = await this.commentRepo.findDocuments({  postId,parentId: null });

    await Comments.populate(comments, {path: "replies" });

    return comments;
};



    deleteComment = async (
        commentId: Types.ObjectId,
        userId: Types.ObjectId
    ) => {

        const comment = await this.commentRepo.findDocumentById(commentId);

        if (!comment) {
            throw new NotFoundException("Comment not found", null, "NOT_FOUND_COMMENT");
        }

        const post = await this.postRepo.findDocumentById(comment.postId);

        if (!post) {
            throw new NotFoundException("Post not found", null, "NOT_FOUND_POST");
        }

        const isCommentOwner =
            comment.createdBy.toString() === userId.toString();

        const isPostOwner =
            post.createdBy.toString() === userId.toString();

        if (!isCommentOwner && !isPostOwner) {
            throw new BadRequestException("Not allowed", null, "FORBIDDEN");
        }

        const replies = await this.commentRepo.findDocuments({
            parentId: commentId
        });

        const targetIds = [
            comment._id,
            ...replies.map(reply => reply._id)
        ];

        await NotificationService.deleteByTargetIds(targetIds);

        for (const reply of replies) {
            await this.commentRepo.deleteDocument(reply._id.toString());
        }

        return await this.commentRepo.deleteDocument(commentId.toString());
    };

}

export default new CommentService();