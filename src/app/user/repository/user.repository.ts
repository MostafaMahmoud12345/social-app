import { userDocument, User } from "../model/user.model";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IUser } from "../interface/user.interface";

export class UserRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    async findByEmail(email: string): Promise<userDocument | null> {
        return await User.findOne({ email });
    }

    async findByIdSafe(id: string): Promise<userDocument | null> {
        return await User.findOne({ _id: id, isDeleted: false }).select("-password");
    }
}

export default new UserRepository();
