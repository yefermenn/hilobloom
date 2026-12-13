import type { ImageMetadata } from 'astro';
import stitch from '../assets/productos/Captura de pantalla_20261212_165716.png';
import vaca from '../assets/productos/Captura de pantalla_20261212_165750.png';
import coneja from '../assets/productos/Captura de pantalla_20261212_165821.png';
import parejaAmigurumi from '../assets/productos/Captura de pantalla_20261212_165956.png';
import parejaDetalle from '../assets/productos/Captura de pantalla_20261212_170013.png';
import llaveroCorazon from '../assets/productos/Captura de pantalla_20261212_170140.png';
import llaveroPareja from '../assets/productos/Captura de pantalla_20261212_170305.png';
import llaveroPato from '../assets/productos/Captura de pantalla_20261212_170319.png';
import monederoAzul from '../assets/productos/Captura de pantalla_20261212_170325.png';
import monederoRosa from '../assets/productos/Captura de pantalla_20261212_170333.png';
import detalleTextil from '../assets/productos/Captura de pantalla_20261212_170359.png';
import parejaLlaveros from '../assets/productos/Captura de pantalla_20261212_170420.png';
import parejaReal from '../assets/productos/Captura de pantalla_20261212_170437.png';

export type Categoria = 'Amigurumis' | 'Personajes' | 'Llaveros' | 'Detalles';

export interface Producto {
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  imagen: ImageMetadata;
}

export const productos: Producto[] = [
  { nombre: 'Stitch sobre madera', descripcion: 'Amigurumi tejido a mano con acabado suave y base de madera natural.', categoria: 'Amigurumis', imagen: stitch },
  { nombre: 'Vaca tejida', descripcion: 'Personaje personalizado en hilo suave, con delicados detalles florales.', categoria: 'Amigurumis', imagen: vaca },
  { nombre: 'Ratona bailarina', descripcion: 'Amigurumi tierno y personalizado, hecho punto a punto con mucho cariño.', categoria: 'Amigurumis', imagen: coneja },
  { nombre: 'Desagrado', descripcion: 'Dos personajes tejidos para celebrar momentos especiales, sobre base de madera.', categoria: 'Personajes', imagen: parejaAmigurumi },
  { nombre: 'Odontóloga tejida', descripcion: 'Personalizamos ropa, peinado y accesorios según tu historia.', categoria: 'Personajes', imagen: parejaDetalle },
  { nombre: 'Llavero de vaca', descripcion: 'Hecho a mano con hilo resistente y un detalle diseñado para acompañarte.', categoria: 'Llaveros', imagen: llaveroCorazon },
  { nombre: 'Dinollaveros', descripcion: 'Llaveros complementarios tejidos con cuidado y terminación artesanal.', categoria: 'Llaveros', imagen: llaveroPareja },
  { nombre: 'Llavero de elefante', descripcion: 'Personaje miniatura tejido a mano, ideal para llaves o mochilas.', categoria: 'Llaveros', imagen: llaveroPato },
  { nombre: 'Llaveros de pingüino', descripcion: 'Accesorio práctico tejido a mano con cierre metálico y detalles cuidados.', categoria: 'Llaveros', imagen: monederoAzul },
  { nombre: 'Monedero azul', descripcion: 'Pieza artesanal con bordado floral y acabado delicado.', categoria: 'Detalles', imagen: monederoRosa },
  { nombre: 'Monedero rosa', descripcion: 'Detalle textil personalizado con inspiración artesanal y color pastel.', categoria: 'Detalles', imagen: detalleTextil },
  { nombre: 'Llaveros de capibaras', descripcion: 'Llaveros personalizados que representan a dos personas especiales.', categoria: 'Llaveros', imagen: parejaLlaveros },
  { nombre: 'Llaveros de gatitos mochi', descripcion: 'Amigurumi personalizado de pareja con prendas y detalles inspirados en ustedes.', categoria: 'Llaveros', imagen: parejaReal },
];
