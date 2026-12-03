//express es el encargado de recibir las petisiones http
import express from "express";
import homeRoutes from "./routes/homeRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js"
import contactRoutes from "./routes/contactRoutes.js"
import currentPath from "./middlewares/currentPath.js";
//evitar duplicar partes de paginas 
import expressLayouts from "express-ejs-layouts";
const app = express();
app.set("view engine", "ejs");
//carpeta raiz de vistas 
app.set("views", "./views");
//middleware para acceder a css e imagenes,recursos que necesita el navegador
app.use(express.static("./public"));
app.use(expressLayouts);
//layout por defecto en main
app.set("layout", "layouts/main");

app.use(currentPath);
//montaje de rutas 
app.use("/", homeRoutes);
app.use("/properties", propertyRoutes);
app.use("/contact", contactRoutes);
export default app