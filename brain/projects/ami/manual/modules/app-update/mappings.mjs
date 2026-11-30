/**
 * Mapeo captura -> ruta dentro de static/img/AppMovil, para el aviso de actualización.
 *
 * El aviso es una sola pantalla que pasa por varios momentos: lo que hay por enviar, la
 * confirmación del borrado de los formularios a medias, el envío en curso, la descarga de la
 * versión nueva y el desenlace cuando algo queda sin enviar.
 */
export const MAPPINGS = {
	"app-update": {
		"aviso.png": "Actualizacion/aviso.png",
		"contando.png": "Actualizacion/contando.png",
		"borradores.png": "Actualizacion/borradores.png",
		"envio.png": "Actualizacion/envio.png",
		"actualizacion.png": "Actualizacion/actualizacion.png",
		"resultado.png": "Actualizacion/resultado.png",
	},
};
