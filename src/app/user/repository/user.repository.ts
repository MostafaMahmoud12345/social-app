import { userDocument, User } from "../model/user.model";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { Iuser } from "../interface/user.interface";

export class UserRepository extends AbstractRepository<Iuser> {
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
