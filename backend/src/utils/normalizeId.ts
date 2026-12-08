import { normalize } from "path"
import { BadRequestError } from "./httpErrors.js";

export function normalizeId(id:string):number{
    const idNormalizado = Number(id);
    if(Number.isSafeInteger(idNormalizado)&&idNormalizado>0){
        return idNormalizado;
    }
    throw new BadRequestError("Identificador inválido");
}