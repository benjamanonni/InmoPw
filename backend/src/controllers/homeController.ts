import type { Request, Response } from "express";
import { propertyService } from "../services/propertyServices.js";

export const homeController = {
  index(_req: Request, res: Response): void {
    const featuredProperties = propertyService.getFeaturedProperties();
    const propertyTypes = propertyService.getPropertyTypes();
    res.render("pages/index", {
      title: "Inicio",
      featuredProperties,
      propertyTypes,
      estilos: ["home"],
    });
  },
};
