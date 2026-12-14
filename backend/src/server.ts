import app from "./app.js";
//ejecuta valdiaciones de key
import "./config/auth.js";
const puertoConfigurado = process.env.PORT?.trim() || '3000';
const puerto = Number(puertoConfigurado);
if (!/^\d+$/.test(puertoConfigurado) || !Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error('PORT debe ser un puerto entre 1 y 65535.');
}

app.listen(puerto, () => {
    console.log(`Servidor iniciado en el puerto ${puerto}`);
});
