
import { Router, type Request } from "express";
import { Types } from "mongoose";
import { responseFormatter } from "../../Middlewares/response-formatter.middleware.js";
import { authenticate } from "../../Middlewares/authentication.middleware.js";
import { multerUpload } from "../../Middlewares/multer.middleware.js";
import type { IAuthRequest } from "../../common/Types/interfaces.types.js";
import { BadRequestException } from "../../common/Utils/Errors/exception.error.js";
import postsService from "./posts.service.js";

const postsController = Router();


postsController.post("/create-post", authenticate, multerUpload.single("image"), responseFormatter(async (req: IAuthRequest) => {
const { caption } = req.body;
 const file = req.file;
   const user = req.authUser;

        if (!caption?.trim() && !file) {
            throw new BadRequestException( "Post must contain caption or image", null, "EMPTY_POST");
        }

        const result = await postsService.createPost(caption, user,file);

        return {
            message: "Post created successfully",
            data: result,
            statusCode: 201
        };
    })
);


postsController.get("/all-posts", authenticate, responseFormatter(async (req: IAuthRequest) => {

    const user = req.authUser;

    const result = await postsService.getAllPosts(user._id);

    return {
        message: "All User Posts",
        data: result,
        statusCode: 200
    };
}));


postsController.get("/post/:postId", authenticate, responseFormatter(async (req: Request) => {

    const postId = req.params.postId as string;

    if (!Types.ObjectId.isValid(postId)) {
        throw new BadRequestException("Invalid Post ID", null, "ID_INVALID");
    }

    const result = await postsService.getPost(new Types.ObjectId(postId));

    return {
        message: "Post",
        data: result,
        statusCode: 200
    };
}));

postsController.patch("/post-update/:postId", authenticate, responseFormatter(async (req: IAuthRequest) => {

    const { caption } = req.body;
    const postId = req.params.postId as string;

    if (!Types.ObjectId.isValid(postId)) {
        throw new BadRequestException("Invalid Post ID", null, "ID_INVALID");
    }

    const result = await postsService.updatePost(
        new Types.ObjectId(postId),
        req.authUser._id,
        { caption }
    );

    return {
        message: "Post updated successfully",
        data: result,
        statusCode: 200
    };
}));


postsController.delete("/post-delete/:postId", authenticate, responseFormatter(async (req: IAuthRequest) => {

    const postId = req.params.postId as string;

    if (!Types.ObjectId.isValid(postId)) {
        throw new BadRequestException("Invalid Post ID", null, "ID_INVALID");
    }

    const result = await postsService.deletePost(
        new Types.ObjectId(postId),
        req.authUser._id
    );

    return {
        message: "Post deleted successfully",
        data: result,
        statusCode: 200
    };
}));


export default postsController;
