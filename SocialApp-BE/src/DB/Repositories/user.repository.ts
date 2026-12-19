import type { IUser } from "../../common/Types/interfaces.types.js";
import User from "../models/user.model.js";

import BaseRepository from "./base.repository.js";

export default class UserRepository extends BaseRepository<IUser>{
constructor(){
    super(User)
}
}