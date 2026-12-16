//express es el encargado de recibir las petisiones http
import express from "express";
import homeRoutes from "./routes/homeRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js"
import contactRoutes from "./routes/contactRoutes.js"
import currentPath from "./middlewares/currentPath.js";
import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";
import { contactInfo } from "./config/contact.js";
//evitar duplicar partes de paginas 
import expressLayouts from "express-ejs-layouts";
//puerto para frontend
import 'dotenv/config';
//import cors
import cors from "cors";
//import api routes
import apiRoutes from "./routes/api/apiRoutes.js"
import spa from "./middlewares/spa.js";
const corsOrigin = process.env.CORS_ORIGIN?.trim() || 'http://localhost:5173';
const app = express();
app.set("view engine", "ejs");
//carpeta raiz de vistas 
app.set("views", "./views");
//middleware para acceder a css e imagenes,recursos que necesita el navegador
app.use(express.static("./public"));
app.use(expressLayouts);
//layout por defecto en main
app.set("layout", "layouts/main");
app.locals.contactInfo = contactInfo;


app.use(currentPath);
//montaje de rutas 
app.use("/", homeRoutes);
app.use("/properties", propertyRoutes);
app.use("/contact", contactRoutes);
app.use("/api", cors({
    origin: corsOrigin
}));
app.use("/api", express.json({
    limit: "100kb"
}));
app.use("/api",apiRoutes);
app.use("/app", spa);
app.use(notFound);
app.use(errorHandler);
export default app