import BaseRepository from "../../DB/Repositories/base.repository.js";
import { Follow } from "../models/follow.model.js";
export default class FollowRepository extends BaseRepository {
    constructor() {
        super(Follow);
    }
}
