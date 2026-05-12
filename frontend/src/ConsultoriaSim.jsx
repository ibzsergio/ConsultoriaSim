/* Página principal de Consultoría Sim */
import emailjs from "@emailjs/browser";
import { useEffect, useRef, useState } from "react";
import "./consultoria-sim.css";
import imgGaleriaCodigo from "./assets/galeria-codigo-fuente.jpg";
import imgGaleriaDesarrollo from "./assets/galeria-desarrollo-ti.jpg";
import imgGaleriaIngenieria from "./assets/galeria-ingenieria-software.jpg";
import logoSim from "./assets/SIM.png";
import urlRedesTwitterX from "./assets/redes-twitter-x.svg?url";
import urlRedesFacebook from "./assets/redes-facebook.svg?url";
import urlRedesInstagram from "./assets/redes-instagram.svg?url";
import urlRedesYoutube from "./assets/redes-youtube.svg?url";
import urlRedesLinkedin from "./assets/redes-linkedin.svg?url";

/* Estilo inline del <caption> de la tabla (ubicación del texto respecto a la tabla) */
const captionStyle = {
  captionSide: "bottom",
  padding: "0.5rem",
  color: "var(--color-texto-suave)",
  fontSize: "0.85rem",
};

/* Mapa embebido: por defecto Google Maps (WeWork CDMX — enlace maps.app.goo.gl/FTGy25KXn9XGRUwM9). Sustituible vía .env */
const MAPA_GOOGLE_ENLACE = "https://maps.app.goo.gl/FTGy25KXn9XGRUwM9";
/* URL de embed: mismas coordenadas, zoom 10 (vista regional tipo Valle de México, como en Google Maps embebido) */
const MAPA_GOOGLE_EMBED =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s19.3642076%2C-99.2673023!6i10!3m1!1ses!5m1!1ses";

const mapaEmbedSrc =
  String(import.meta.env.VITE_OSM_EMBED_URL ?? "").trim() || MAPA_GOOGLE_EMBED;

const ubicacionTextoEnv = String(import.meta.env.VITE_UBICACION_TEXTO ?? "").trim();

const mapaIframeTitle =
  String(import.meta.env.VITE_MAPA_IFRAME_TITLE ?? "").trim() || "Mapa — WeWork, Ciudad\u00A0de\u00A0México";

/* Tras envío correcto, cuánto tiempo se muestra el aviso antes de ocultarlo */
const MS_OCULTAR_MENSAJE_EXITO = 4000;

export default function ConsultoriaSim() {
  /* Menú móvil: true = navegación desplegada */
  const [menuAbierto, setMenuAbierto] = useState(false);
  /* Mensaje tras enviar el formulario (texto + si fue éxito); null = oculto */
  const [mensajeForm, setMensajeForm] = useState(null);
  /* Evita doble envío mientras EmailJS procesa la solicitud */
  const [enviando, setEnviando] = useState(false);
  /* Referencia al <form> para validación nativa (checkValidity / reportValidity) */
  const formRef = useRef(null);

  /* Título de pestaña y meta descripción para buscadores / compartir enlace */
  useEffect(() => {
    document.title = "Consultoría Sim | Tecnología y negocio";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      "content",
      "Consultoría Sim — consultoría en tecnologías, transformación digital y soluciones empresariales."
    );
  }, []);

  /* Mensaje de éxito: se oculta solo al cabo de unos segundos (los errores siguen visibles) */
  useEffect(() => {
    if (!mensajeForm?.exito) return undefined;
    const id = window.setTimeout(() => setMensajeForm(null), MS_OCULTAR_MENSAJE_EXITO);
    return () => window.clearTimeout(id);
  }, [mensajeForm]);

  /* Cierra el menú al elegir un enlace en pantallas estrechas */
  function alClickNav() {
    if (window.matchMedia("(max-width: 900px)").matches) {
      setMenuAbierto(false);
    }
  }

  /* Envío del formulario: validación local + correo real con EmailJS (claves en .env) */
  async function enviarFormulario(e) {
    e.preventDefault();
    setMensajeForm(null);
    const form = formRef.current;
    if (!form?.checkValidity()) {
      form?.reportValidity();
      return;
    }

    const publicKey = String(import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? "").trim();
    const serviceId = String(import.meta.env.VITE_EMAILJS_SERVICE_ID ?? "").trim();
    const templateId = String(import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? "").trim();

    if (!publicKey || !serviceId || !templateId) {
      setMensajeForm({
        texto:
          "Falta configurar EmailJS: crea frontend/.env con VITE_EMAILJS_PUBLIC_KEY, VITE_EMAILJS_SERVICE_ID y VITE_EMAILJS_TEMPLATE_ID (ver .env.example). Reinicia npm run dev tras guardar .env.",
        exito: false,
      });
      return;
    }

    if (publicKey === "tu_clave_publica" || templateId === "tu_id_de_plantilla") {
      setMensajeForm({
        texto:
          "En .env debes sustituir tu_clave_publica y tu_id_de_plantilla por la Public Key y el Template ID reales de tu cuenta EmailJS.",
        exito: false,
      });
      return;
    }

    const fd = new FormData(form);
    const correo = String(fd.get("correo") ?? "").trim();
    /* name/title: cuerpo de tu plantilla. email / user_email / to_email: suelen mapear el campo "Para" en EmailJS */
    const templateParams = {
      name: String(fd.get("nombre") ?? "").trim(),
      title: String(fd.get("mensaje") ?? "").trim(),
      email: correo,
      user_email: correo,
      to_email: correo,
      reply_to: correo,
      phone: String(fd.get("telefono") ?? "").trim(),
    };

    setEnviando(true);
    try {
      await emailjs.send(serviceId, templateId, templateParams, { publicKey });
      setMensajeForm({ texto: "Mensaje enviado con éxito.", exito: true });
      form.reset();
    } catch (err) {
      console.error("EmailJS:", err);
      const apiText = typeof err?.text === "string" ? err.text.trim() : "";
      const status = typeof err?.status === "number" ? err.status : null;
      const sugerencia =
        status === 400
          ? " Revisa el Template ID y que la plantilla declare las mismas variables que envía el código ({{name}} y {{title}})."
          : status === 422
            ? " En la plantilla EmailJS, el campo «Para» debe usar una variable con el correo del visitante, p. ej. {{email}} o {{user_email}} (el formulario ya envía esos valores)."
            : status === 403 || status === 401
              ? " Revisa la Public Key en Cuenta → API keys y que el dominio (p. ej. localhost) esté permitido en restricciones de EmailJS."
              : "";
      setMensajeForm({
        texto: apiText
          ? `No se pudo enviar: ${apiText}${status != null ? ` (código ${status})` : ""}.${sugerencia}`
          : `No se pudo enviar el correo.${sugerencia || " Revisa .env, la plantilla en EmailJS y reinicia el servidor de desarrollo."}`,
        exito: false,
      });
    } finally {
      setEnviando(false);
    }
  }

  /* Clases CSS del mensaje post-envío: .visible y opcionalmente .exito */
  const clasesMensaje = [];
  if (mensajeForm) clasesMensaje.push("visible");
  if (mensajeForm?.exito) clasesMensaje.push("exito");

  return (
    <>
      {/* Cabecera fija: marca (logo + nombre), botón menú móvil y navegación por anclas (#secciones) */}
      <header className="cabecera">
        <div className="cabecera__inner">
          <a href="#inicio" className="marca" title="Ir al inicio">
            <span className="marca__logo">
              <img src={logoSim} alt="Logotipo Consultoría Sim" width="48" height="48" />
            </span>
            <span className="marca__titulo">Consultoría Sim</span>
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuAbierto}
            aria-controls="menuPrincipal"
            onClick={() => setMenuAbierto((v) => !v)}
          >
            Menú
          </button>
          <nav
            className={`nav-principal${menuAbierto ? " is-open" : ""}`}
            id="menuPrincipal"
            aria-label="Principal"
          >
            <ul>
              <li>
                <a href="#inicio" onClick={alClickNav}>
                  Inicio
                </a>
              </li>
              <li>
                <a href="#sobre-nosotros" onClick={alClickNav}>
                  Sobre nosotros
                </a>
              </li>
              <li>
                <a href="#mision-vision" onClick={alClickNav}>
                  Misión y visión
                </a>
              </li>
              <li>
                <a href="#servicios" onClick={alClickNav}>
                  Servicios
                </a>
              </li>
              <li>
                <a href="#clientes" onClick={alClickNav}>
                  Clientes / Aliados
                </a>
              </li>
              <li>
                <a href="#galeria" onClick={alClickNav}>
                  Galería
                </a>
              </li>
              <li>
                <a href="#testimonios" onClick={alClickNav}>
                  Testimonios
                </a>
              </li>
              <li>
                <a href="#contacto" onClick={alClickNav}>
                  Contacto
                </a>
              </li>
              <li>
                <a href="#legal" onClick={alClickNav}>
                  Legal
                </a>
              </li>
              <li>
                <a href="#pie" onClick={alClickNav}>
                  Síguenos
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Inicio / hero: mensaje principal, ancla #inicio y CTA hacia #contacto */}
      <section id="inicio" className="hero" aria-labelledby="titulo-principal">
        <div className="contenedor">
          <p className="tagline">Consultoría en tecnologías</p>
          <h1 id="titulo-principal">Impulsamos tu negocio con soluciones digitales claras y medibles</h1>
          <p>
            En <strong>Consultoría Sim</strong> acompañamos a pymes e instituciones en arquitectura de software,
            ciberseguridad y adopción de buenas prácticas, alineadas a los requerimientos de tu organización.
          </p>
          <a className="btn btn--primario" href="#contacto">
            Solicitar información
          </a>
        </div>
      </section>

      {/* Contenido principal: bloques temáticos con id para navegación interna */}
      <main className="contenedor">
        {/* Sobre nosotros: texto institucional + hipervínculos externos (W3C, MDN) */}
        <section id="sobre-nosotros" className="seccion" aria-labelledby="titulo-sobre">
          <h2 id="titulo-sobre" className="seccion__titulo">
            Sobre nosotros
          </h2>
          <p className="seccion__intro">
            Somos un equipo multidisciplinar con experiencia en desarrollo, infraestructura y gestión de proyectos.
            Trabajamos con metodologías ágiles y documentación que facilita la continuidad operativa. Con más de 300 proyectos de integración, alianzas con los principales partners y una presencia regional en pleno crecimiento, nada sería posible sin los valores que compartimos día a día dentro de nuestra empresa.
Nuestra identidad radica en la combinación de excelencia técnica y un equipo humano comprometido. Creemos que la tecnología es el motor, pero las personas y nuestros valores compartidos son los que realmente hacen que las cosas sucedan en cada proyecto regional.
          </p>
        </section>

        {/* Misión y visión: dos tarjetas en rejilla */}
        <section id="mision-vision" className="seccion" aria-labelledby="titulo-mv">
          <h2 id="titulo-mv" className="seccion__titulo">
            Misión y visión
          </h2>
          <div className="grid-2">
            <article className="tarjeta">
              <h3>Misión</h3>
              <p>
                Entregar consultoría tecnológica honesta, priorizando la seguridad, el rendimiento y la capacitación de
                los equipos cliente para que mantengan el control de sus sistemas.
              </p>
            </article>
            <article className="tarjeta">
              <h3>Visión</h3>
              <p>
                Ser un referente regional en consultoría TI orientada a resultados de negocio, reconocidos por la
                calidad técnica y la claridad en cada entregable.
              </p>
            </article>
          </div>
        </section>

        {/* Servicios / productos: tabla HTML con caption, thead y tbody */}
        <section id="servicios" className="seccion" aria-labelledby="titulo-servicios">
          <h2 id="titulo-servicios" className="seccion__titulo">
            Servicios y productos
          </h2>
          <p className="seccion__intro">
            Oferta resumida. La siguiente <strong>tabla</strong> resume alcances típicos; los detalles se definen en
            propuesta según especificaciones de cliente.
          </p>
          <div className="tabla-wrap">
            <table className="tabla-servicios">
              <caption style={captionStyle}>Tarifas orientativas; IVA y condiciones según contrato.</caption>
              <thead>
                <tr>
                  <th scope="col">Servicio / producto</th>
                  <th scope="col">Entregables</th>
                  <th scope="col">Modalidad</th>
                  <th scope="col">Desde (MXN)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Auditoría de seguridad</td>
                  <td>Informe de hallazgos y plan de remediación</td>
                  <td>Proyecto cerrado</td>
                  <td>45,000</td>
                </tr>
                <tr>
                  <td>Arquitectura cloud</td>
                  <td>Diagramas, checklist y guía de despliegue</td>
                  <td>Workshop + documento</td>
                  <td>60,000</td>
                </tr>
                <tr>
                  <td>Soporte continuo</td>
                  <td>Mesa de ayuda, SLAs acordados</td>
                  <td>Mensual</td>
                  <td>18,000 / mes</td>
                </tr>
                <tr>
                  <td>Capacitación en equipos</td>
                  <td>Materiales y sesiones grabadas</td>
                  <td>Paquete por módulo</td>
                  <td>12,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: "1rem" }}>
            <a href="#contacto">Contactanos</a> para cotizar un paquete a medida.
          </p>
        </section>

        {/* Clientes y aliados: lista visual de chips (tipos de alianza) */}
        <section id="clientes" className="seccion" aria-labelledby="titulo-clientes">
          <h2 id="titulo-clientes" className="seccion__titulo">
            Clientes y aliados estratégicos
          </h2>
          <p className="seccion__intro">
            Mantenemos alianzas con referentes del sector para ofrecer un servicio mejor y de mayor alcance, con la
            seguridad y la confianza que cada cliente exige.
          </p>
          <div className="aliados" role="list">
            <span role="listitem">Microsoft</span>
            <span role="listitem">Google Cloud</span>
            <span role="listitem">AWS</span>
            <span role="listitem">IBM</span>
            <span role="listitem">Oracle</span>
            <span role="listitem">SAP</span>
            <span role="listitem">Cisco</span>
            <span role="listitem">Accenture</span>
            <span role="listitem">Dell Technologies</span>
            <span role="listitem">VMware</span>
          </div>
        </section>

        {/* Galería / portafolio: imágenes con figure + figcaption (elementos multimedia estáticos) */}
        <section id="galeria" className="seccion" aria-labelledby="titulo-galeria">
          <h2 id="titulo-galeria" className="seccion__titulo">
            Galería y portafolio
          </h2>
          <p className="seccion__intro">
            En la galería se muestra parte de nuestro trabajo realizado en consultoría en tecnologías de la información y
            desarrollo de software: entornos de trabajo, implementación de código e ingeniería aplicada a proyectos con
            clientes.
          </p>
          <div className="galeria">
            <figure>
              <img
                src={imgGaleriaDesarrollo}
                alt="Equipos de trabajo con múltiples pantallas mostrando código y herramientas de desarrollo"
                width="800"
                height="600"
                loading="lazy"
              />
              <figcaption>Desarrollo de software y entornos de trabajo TI</figcaption>
            </figure>
            <figure>
              <img
                src={imgGaleriaCodigo}
                alt="Editor de código con sintaxis resaltada, revisión técnica e implementación"
                width="800"
                height="600"
                loading="lazy"
              />
              <figcaption>Código fuente, calidad e implementación</figcaption>
            </figure>
            <figure>
              <img
                src={imgGaleriaIngenieria}
                alt="Portátil con entorno de desarrollo integrado para ingeniería de software"
                width="800"
                height="600"
                loading="lazy"
              />
              <figcaption>Ingeniería de software y herramientas de desarrollo</figcaption>
            </figure>
          </div>
        </section>

        {/* Testimonios / casos de éxito: citas con blockquote y cite */}
        <section id="testimonios" className="seccion" aria-labelledby="titulo-testimonios">
          <h2 id="titulo-testimonios" className="seccion__titulo">
            Testimonios y casos de éxito
          </h2>
          <p className="seccion__intro">
            Valoración de clientes con estrellas (de 1 a 5, siendo 5 la máxima satisfacción con nuestro servicio).
          </p>
          <blockquote className="testimonio">
            <div className="testimonio-estrellas" role="img" aria-label="Calificación: 5 de 5 estrellas">
              <span aria-hidden="true">★★★★★</span>
            </div>
            <p className="testimonio-texto">
              «Redujeron el tiempo de despliegue a la mitad y documentaron cada paso. El equipo interno pudo asumir el
              mantenimiento sin fricción.»
            </p>
            <cite>— Dirección de Operaciones, sector retail (anónimo)</cite>
          </blockquote>
          <blockquote className="testimonio">
            <div className="testimonio-estrellas" role="img" aria-label="Calificación: 5 de 5 estrellas">
              <span aria-hidden="true">★★★★★</span>
            </div>
            <p className="testimonio-texto">
              «La auditoría de seguridad fue clara y priorizada; en tres meses cerramos todos los hallazgos críticos.»
            </p>
            <cite>— Responsable TI, servicios financieros (anónimo)</cite>
          </blockquote>
        </section>

        {/* Vídeo: argumentos de valor + embed YouTube */}
        <section
          className="seccion seccion--video-valor"
          aria-labelledby="titulo-por-que-consultoria-sim"
          lang="es"
        >
          <h2 id="titulo-por-que-consultoria-sim" className="seccion__titulo">
            Por qué contratar a Consultoría Sim
          </h2>
          <p className="seccion__intro">
            En Consultoría Sim combinamos experiencia práctica en desarrollo y despliegue con buenas prácticas de
            ingeniería del software: revisiones de diseño, acompañamiento en integración y calidad, y comunicación que
            traduce lo técnico a lenguaje de negocio. No nos limitamos a diagnósticos en papel; priorizamos entregables
            que su organización puede ejecutar prioridades, riesgos visibles, guías de implementación para que la mejora
            sea continua y medible. El vídeo siguiente sintetiza ese enfoque del por que elegir a Consultoría Sim.
          </p>
          <div className="tarjeta tarjeta--video-multimedia">
            <div className="embed-youtube">
              <iframe
                src="https://www.youtube-nocookie.com/embed/jUk1eU_N7lg?rel=0&modestbranding=1"
                title="Por qué contratar a Consultoría Sim — vídeo en YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        {/* Ubicación: iframe que incrusta mapa externo (requisito de iframe) */}
        <section className="seccion" aria-labelledby="titulo-mapa">
          <h2 id="titulo-mapa" className="seccion__titulo">
            Nos ubicamos en:
          </h2>
          <p
            className={
              ubicacionTextoEnv ? "seccion__intro" : "seccion__intro seccion__intro--ubicacion-una-linea"
            }
          >
            {ubicacionTextoEnv ? (
              ubicacionTextoEnv
            ) : (
              <span className="ubicacion-intro-sin-partir">
                Nos ubicamos en <strong>WeWork</strong> (espacio de oficinas{"\u00A0"}y{"\u00A0"}coworking),{"\u00A0"}Ciudad{"\u00A0"}de{"\u00A0"}México.
              </span>
            )}
          </p>
          <div className="iframe-box">
            <iframe
              title={mapaIframeTitle}
              src={mapaEmbedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>

        {/* Formulario de contacto: campos y envío controlado por React + EmailJS */}
        <section id="contacto" className="seccion seccion--contacto" aria-labelledby="titulo-contacto">
          <form ref={formRef} className="form-contacto" id="formContacto" onSubmit={enviarFormulario} noValidate>
            <header className="form-contacto__cabecera">
              <p className="form-contacto__pretitulo">Contáctate con nosotros</p>
              <div className="form-contacto__linea" aria-hidden="true" />
              <h2 id="titulo-contacto" className="form-contacto__titulo-principal">
                Estamos para ayudarte
              </h2>
            </header>
            <label htmlFor="nombre">Nombre completo</label>
            <input type="text" id="nombre" name="nombre" required autoComplete="name" />

            <label htmlFor="correo">Correo electrónico</label>
            <input type="email" id="correo" name="correo" required autoComplete="email" />

            <label htmlFor="telefono">Teléfono</label>
            <input type="tel" id="telefono" name="telefono" autoComplete="tel" />

            <label htmlFor="mensaje">Mensaje</label>
            <textarea id="mensaje" name="mensaje" required placeholder="Describe brevemente tu necesidad…" />

            <button type="submit" className="btn btn--primario" disabled={enviando} aria-busy={enviando}>
              {enviando ? "Enviando…" : "Enviar"}
            </button>
          </form>
          {/* Zona de mensaje tras enviar (visible / éxito según estado mensajeForm) */}
          <div
            id="resultado-formulario"
            className={clasesMensaje.join(" ")}
            role="status"
            aria-live="polite"
          >
            {mensajeForm?.texto}
          </div>
        </section>

        {/* Aviso de privacidad y términos (tres columnas + iconos); ids #aviso-privacidad, #uso-informacion, #terminos */}
        <section id="legal" className="seccion seccion--legal" aria-labelledby="titulo-legal" lang="es">
          <h2 id="titulo-legal" className="legal-bloque__titulo">
            Aviso de privacidad y términos
          </h2>
          <div className="legal-bloque">
            <div className="legal-tres-columnas">
              <article className="legal-column">
                <div className="legal-column__cabecera">
                  <span className="legal-column__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </span>
                  <h3 id="aviso-privacidad">Aviso de privacidad</h3>
                </div>
                <p>
                  En <strong>Consultoría Sim</strong>, valoramos y respetamos tu privacidad. La información que nos compartes
                  a través de este formulario será utilizada únicamente para atender tu solicitud y brindarte información
                  relacionada con nuestros servicios. El tratamiento se ajusta a la LFPDPPP y normativa aplicable en México;
                  el envío del formulario usa <strong>EmailJS</strong> (los datos salen de tu navegador hacia ese proveedor
                  para entregar el correo configurado).
                </p>
              </article>
              <article className="legal-column">
                <div className="legal-column__cabecera">
                  <span className="legal-column__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="5" y="11" width="14" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <h3 id="uso-informacion">Uso de la información</h3>
                </div>
                <p>
                  Tus datos no serán compartidos con terceros sin tu consentimiento, salvo que sea necesario para cumplir
                  con obligaciones legales. Puedes solicitar el acceso, rectificación, cancelación u oposición (derechos
                  ARCO) y limitar el uso o divulgación mediante solicitud por escrito al contacto que indique Consultoría
                  Sim.
                </p>
              </article>
              <article className="legal-column">
                <div className="legal-column__cabecera">
                  <span className="legal-column__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="8" y1="13" x2="16" y2="13" />
                      <line x1="8" y1="17" x2="14" y2="17" />
                    </svg>
                  </span>
                  <h3 id="terminos">Términos y condiciones</h3>
                </div>
                <p>
                  Al enviarnos tu información, aceptas que podemos comunicarnos contigo por los medios proporcionados para
                  dar seguimiento a tu solicitud. Los contenidos y marcas del sitio están protegidos; la información sobre
                  servicios o precios es ilustrativa y no constituye oferta vinculante. El uso del sitio es bajo tu
                  responsabilidad, dentro de lo que permita la ley.
                </p>
              </article>
            </div>
            <p className="legal-texto__enlaces">
              <a href="#inicio">Volver al inicio</a> · <a href="#contacto">Contacto</a>
            </p>
          </div>
        </section>
      </main>

      {/* Pie: redes (misma paleta que el sitio) + copyright + legales */}
      <footer className="pie" id="pie">
        <div className="pie__inner">
          <p className="pie__siguenos">Síguenos</p>
          <nav className="pie__redes" aria-label="Redes sociales de Consultoría Sim">
            <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" aria-label="Twitter / X">
              <img src={urlRedesTwitterX} alt="" className="pie__redes-img" width={22} height={22} decoding="async" />
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <img src={urlRedesFacebook} alt="" className="pie__redes-img" width={22} height={22} decoding="async" />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <img src={urlRedesInstagram} alt="" className="pie__redes-img" width={22} height={22} decoding="async" />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
              <img src={urlRedesYoutube} alt="" className="pie__redes-img" width={22} height={22} decoding="async" />
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <img src={urlRedesLinkedin} alt="" className="pie__redes-img" width={22} height={22} decoding="async" />
            </a>
          </nav>
          <div className="pie__lower">
            <span>© {new Date().getFullYear()} Consultoría Sim. Todos los derechos reservados.</span>
            <div>
              <a href="#aviso-privacidad">Privacidad</a>
              <a href="#terminos">Términos</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
