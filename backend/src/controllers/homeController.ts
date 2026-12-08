import type { Request, Response } from "express";
import { propertyService } from "../services/propertyServices.js";
import { buildWhatsAppUrl } from "../utils/whatsapp.js";

export const homeController = {
  index(_req: Request, res: Response): void {
    const featuredProperties = propertyService.getFeaturedProperties();
    const propertyTypes = propertyService.getPropertyTypes();
    const whatsappUrl = buildWhatsAppUrl("Hola, quisiera recibir información sobre las propiedades de Umbral Inmobiliaria.");
    res.render("pages/index", {
      title: "Inicio",
      featuredProperties,
      propertyTypes,
      whatsappUrl,
      estilos: ["home"],
    });
  },
};
