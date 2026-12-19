import { BadRequestException, NotFoundException } from "../../common/Utils/Errors/exception.error.js";
import { Types } from "mongoose";
import PostsRepository from "../../DB/Repositories/posts.repository.js";
import FileService from "../../common/Services/file.service.js";
class PostService {
    postRepo = new PostsRepository();
    fileService = new FileService();
    async createPost(caption, user, file) {
        if (file) {
            const { url, key } = await this.fileService.uploadFile(file, "posts");
            const post = await this.postRepo.createDocument({
                caption: caption?.trim() || undefined, image: key, createdBy: user._id
            });
            return { post, url, key };
        }
    }
    getAllPosts = async (userId) => {
        const posts = await this.postRepo.findDocuments({
            createdBy: userId
        });
        return posts;
    };
    getPost = async (postId) => {
        const post = await this.postRepo.findDocumentById(postId);
        if (!post) {
            throw new NotFoundException("Post not found", null, "NOT_FOUND_POST");
        }
        return post;
    };
    updatePost = async (postId, userId, data) => {
        const post = await this.postRepo.findDocumentById(postId);
        if (!post) {
            throw new NotFoundException("Post not found", null, "NOT_FOUND_POST");
        }
        if (post.createdBy.toString() !== userId.toString()) {
            throw new BadRequestException("Not allowed", null, "FORBIDDEN");
        }
        const updatedPost = await this.postRepo.updateDocument(postId, { $set: data });
        return updatedPost;
    };
    deletePost = async (postId, userId) => {
        const post = await this.postRepo.findDocumentById(postId);
        if (!post) {
            throw new NotFoundException("Post not found", null, "NOT_FOUND_POST");
        }
        if (post.createdBy.toString() !== userId.toString()) {
            throw new BadRequestException("Not allowed", null, "FORBIDDEN");
        }
        return await this.postRepo.deleteDocument(postId.toString());
    };
}
export default new PostService();
