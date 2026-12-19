import BaseRepository from "../../DB/Repositories/base.repository.js";
import { Follow } from "../models/follow.model.js";
import type { IFollow } from "../../common/Types/interfaces.types.js";

export default class FollowRepository extends BaseRepository<IFollow> {
    constructor() {
        super(Follow);
    }
}