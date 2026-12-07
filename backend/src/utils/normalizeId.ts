import { normalize } from "path"

export function normalizeId(id:string):number{
    const idNormalizado = Number(id);
    if(Number.isSafeInteger(idNormalizado)&&idNormalizado>0){
        return idNormalizado;
    }
    throw new Error("Identificador inválido");
}