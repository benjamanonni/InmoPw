import type { Request, Response } from "express";
import { buildWhatsAppUrl } from "../utils/whatsapp.js";
import { contactInfo } from "../config/contact.js";
export function mostrarContacto(req: Request, res: Response): void {
    const mensaje = "Hola, quisiera recibir información sobre Umbral Inmobiliaria";
const whatsappUrl = buildWhatsAppUrl(mensaje);
    res.render("pages/contact",{
        contact: contactInfo,
        whatsappUrl: whatsappUrl,
        title: "Contacto",//mauro configuro para entregar titulo de pagina
estilos: ["contact"] // estilo de css
    })
}