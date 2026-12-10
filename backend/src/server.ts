import app from "./app.js";
//ejecuta valdiaciones de key
import "./config/auth.js";
const puerto = 3000;
app.listen(puerto, () => {
    console.log("Servidor iniciado");
});