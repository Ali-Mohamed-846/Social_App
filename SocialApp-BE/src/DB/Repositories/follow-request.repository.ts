import BaseRepository from "../../DB/Repositories/base.repository.js";
import { FollowRequest } from "../models/follow-Request.model.js";
import type { IFollowRequest } from "../../common/Types/interfaces.types.js";


export default class FollowRequestRepository extends BaseRepository<IFollowRequest> {

    constructor() {
        super(FollowRequest);
    }

}