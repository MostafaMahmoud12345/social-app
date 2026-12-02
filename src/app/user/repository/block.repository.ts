import { Types } from "mongoose";
import { AbstractRepository } from "../../../lib/abstract.repository/abstract.repository";
import { IBlock } from "../interface/block.interface";
import { Block } from "../model/block.model";

export class BlockRepository extends AbstractRepository<IBlock> {
    constructor() {
        super(Block);
    }

}

export default new BlockRepository();
