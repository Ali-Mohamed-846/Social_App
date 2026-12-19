import BaseRepository from "../../DB/Repositories/base.repository.js";
import { FollowRequest } from "../models/follow-Request.model.js";
export default class FollowRequestRepository extends BaseRepository {
    constructor() {
        super(FollowRequest);
    }
}
