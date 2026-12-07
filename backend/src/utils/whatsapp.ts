import { contactInfo } from "../config/contact.js";

export function buildWhatsAppUrl(mensaje: string): string {
    return `https://wa.me/${contactInfo.telefono}?text=${encodeURIComponent(mensaje)}`;
}