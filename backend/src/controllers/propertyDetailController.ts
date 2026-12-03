import { normalizeId } from "../utils/normalizeId.js";
import { propertyService } from "../services/propertyServices.js";

import type { Request, Response } from "express";

export function buscarPropiedadPorId(Request: any,Response: any){
    const id = Request.params.id;
    const idNormalizado = normalizeId(id);
    const propiedad=propertyService.getPropertyById(idNormalizado);
    const propiedades = propertyService.getRelatedProperties(idNormalizado);
    //indica que plantilla usar
    Response.render("pages/propertyDetail", {
    property: propiedad,
    relatedProperties: propiedades,
    title: propiedad.titulo,//mauro configuro para entregar titulo de pagina
estilos: ["property"] // estilo de css
});
}
