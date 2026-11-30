// Guías (/guias): artículos que responden lo que la gente busca cuando le llega un mensaje sospechoso.
// Los datos oficiales (sitios, teléfonos) llevan su fuente; los ejemplos de mensajes son ficticios.

import type { Lang } from "./i18n";

type L = Record<Lang, string>;

export interface GuideSection {
  title: L;
  paragraphs?: L[];
  list?: L[];
  /** Los pasos van numerados */
  ordered?: boolean;
  /** Mensaje de ejemplo (ficticio) */
  example?: L;
}

export interface Guide {
  slug: string;
  /** AAAA-MM-DD */
  published: string;
  title: L;
  description: L;
  /** Respuesta corta, al inicio del artículo */
  answer: L;
  sections: GuideSection[];
  cta: { href: string; label: L; text: L };
  sources: { label: string; url: string }[];
}

const REPORT: L = {
  es: "Denuncia. El Gobierno de El Salvador tiene una línea para reportar estafas: 2999-9999. Si perdiste dinero, también puedes denunciar ante la Policía Nacional Civil o la Fiscalía.",
  en: "Report it. El Salvador's government has a line to report scams: 2999-9999. If you lost money, you can also file a report with the National Civil Police or the Attorney General's Office.",
};

const PAID: L[] = [
  {
    es: "Llama a tu banco ya, al número que aparece atrás de tu tarjeta o en la app. Pide bloquear la tarjeta y pregunta cómo reclamar el cargo.",
    en: "Call your bank now, using the number on the back of your card or in the app. Ask them to block the card and how to dispute the charge.",
  },
  {
    es: "Cambia tu contraseña si la escribiste en esa página, y en cualquier otro sitio donde uses la misma.",
    en: "Change your password if you typed it on that page, and anywhere else you use the same one.",
  },
  {
    es: "Guarda capturas del mensaje, del número y de la página. Te servirán para el reclamo y la denuncia.",
    en: "Save screenshots of the message, the number and the page. You'll need them for the dispute and the report.",
  },
  REPORT,
];

export const GUIDES: Guide[] = [
  {
    slug: "sms-paquete-retenido",
    published: "2026-11-29",
    title: { es: "¿Es estafa el SMS de “paquete retenido”? Cómo saberlo", en: "Is the “package on hold” text a scam? How to tell" },
    description: {
      es: "Te llegó un SMS de un paquete retenido que pide pagar una cantidad pequeña. Mira las señales de estafa, cómo revisar tu envío y qué hacer si ya pagaste.",
      en: "Got a text about a package on hold asking for a small payment? See the warning signs, how to check your shipment and what to do if you already paid.",
    },
    answer: {
      es: "Si el SMS trae un enlace y te pide pagar o dar los datos de tu tarjeta para liberar un paquete, trátalo como estafa. No toques el enlace: entra tú a la app o al sitio de la empresa de envíos y revisa ahí con tu número de guía.",
      en: "If the text has a link and asks you to pay or give your card details to release a package, treat it as a scam. Don't tap the link: open the carrier's app or site yourself and check there with your tracking number.",
    },
    sections: [
      {
        title: { es: "Cómo se ve el mensaje", en: "What the message looks like" },
        example: {
          es: "EnvíaYa: tu paquete está retenido en aduana. Paga $1.95 aquí antes de hoy: enviaya-aduana.top",
          en: "EnvíaYa: your package is on hold at customs. Pay $1.95 here before today: enviaya-aduana.top",
        },
        paragraphs: [
          {
            es: "La cantidad es pequeña a propósito: $1 o $2 no dan desconfianza. Pero lo que buscan no son esos dólares, sino los datos completos de tu tarjeta, para cobrarte mucho más después.",
            en: "The amount is small on purpose: $1 or $2 doesn't raise suspicion. But they aren't after those dollars. They want your full card details, so they can charge you far more later.",
          },
          {
            es: "Funciona porque casi siempre alguien está esperando un paquete, sobre todo en diciembre.",
            en: "It works because someone is almost always expecting a package, especially in December.",
          },
        ],
      },
      {
        title: { es: "5 señales de que es estafa", en: "5 signs it's a scam" },
        list: [
          { es: "No esperas ningún paquete, o no dice el número de guía.", en: "You aren't expecting a package, or it has no tracking number." },
          { es: "El enlace no es el de la empresa: lleva palabras de más o termina en .top, .xyz, .click o parecido.", en: "The link isn't the company's: it has extra words or ends in .top, .xyz, .click or similar." },
          { es: "Te apura: “hoy”, “último aviso”, “será devuelto”.", en: "It rushes you: “today”, “final notice”, “will be returned”." },
          { es: "Pide el número de tu tarjeta, la fecha y el código de seguridad.", en: "It asks for your card number, expiry date and security code." },
          { es: "Llega de un número común y no te llama por tu nombre.", en: "It comes from an ordinary phone number and doesn't use your name." },
        ],
      },
      {
        title: { es: "Qué dice Correos de El Salvador", en: "What El Salvador's postal service says" },
        paragraphs: [
          {
            es: "Correos de El Salvador ya alertó de mensajes falsos a su nombre. Aclaró que nunca envía por mensaje de texto un enlace para cambiar tu dirección de envío, y que en ese momento no ofrecía pagos ni cambios de datos en línea: esos trámites se hacían en sus oficinas o en atención al cliente.",
            en: "Correos de El Salvador has warned about fake messages using its name. It said it never texts a link to change your shipping address, and that at the time it offered no online payments or data changes: those were handled at its offices or through customer service.",
          },
          {
            es: "Otras empresas sí cobran impuestos o entregas en línea. Por eso la regla no es “todo cobro es falso”, sino “nunca pagues desde el enlace del mensaje”.",
            en: "Other companies do charge taxes or delivery fees online. So the rule isn't “every fee is fake” but “never pay from the link in the message”.",
          },
        ],
      },
      {
        title: { es: "Cómo revisar si tu paquete es real", en: "How to check if your package is real" },
        ordered: true,
        list: [
          { es: "No toques el enlace ni respondas.", en: "Don't tap the link or reply." },
          { es: "Busca tu número de guía en el correo de tu compra o en la app de la tienda.", en: "Find your tracking number in your order email or the store's app." },
          { es: "Escribe tú la dirección de la empresa de envíos, o abre su app, y pon ahí el número.", en: "Type the carrier's address yourself, or open its app, and enter the number there." },
          { es: "Si tienes dudas, llama al número que está en su sitio oficial, no al del mensaje.", en: "If in doubt, call the number on its official site, not the one in the message." },
        ],
      },
      { title: { es: "¿Ya pagaste o diste tus datos?", en: "Already paid or gave your details?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/revisar",
      label: { es: "Revisar mi mensaje", en: "Check my message" },
      text: { es: "Pega el mensaje que te llegó y mira qué señales de estafa tiene. Es gratis.", en: "Paste the message you got and see which scam signs it has. It's free." },
    },
    sources: [
      { label: "Diario El Mundo: Correos de El Salvador alerta por intentos de estafa", url: "https://diario.elmundo.sv/nacionales/correos-de-el-salvador-alerta-por-intentos-de-estafa-a-nombre-de-la-institucion" },
      { label: "Diario El Mundo: línea 2999-9999 para denunciar estafas", url: "https://diario.elmundo.sv/nacionales/gobierno-advierte-sobre-estafas-con-falsas-notificaciones-de-multas-de-transito" },
    ],
  },
  {
    slug: "multa-falsa-vmt-sms",
    published: "2026-11-29",
    title: { es: "Multa falsa del VMT por SMS: cómo reconocerla", en: "Fake traffic fine text in El Salvador: how to spot it" },
    description: {
      es: "El VMT alerta de SMS falsos de multas de tránsito. Aprende a reconocerlos, dónde consultar tus multas de verdad y qué hacer si ya pagaste.",
      en: "El Salvador's VMT warns of fake traffic fine texts. Learn to spot them, where to check your real fines and what to do if you already paid.",
    },
    answer: {
      es: "Si te llegó un SMS de una multa con un enlace para pagar, es estafa: el VMT ha dicho que Sertracen no envía enlaces para realizar pagos. Las multas se consultan y pagan solo en el sitio oficial de Sertracen, sertracen.com.sv, escribiéndolo tú.",
      en: "If you got a text about a fine with a link to pay, it's a scam: the VMT has said Sertracen doesn't send payment links. Fines are checked and paid only on Sertracen's official site, sertracen.com.sv, which you should type yourself.",
    },
    sections: [
      {
        title: { es: "Cómo se ve el mensaje", en: "What the message looks like" },
        example: {
          es: "Su multa de tráfico está vencida. Último recordatorio antes de que aumente. Pague hoy: multas-pago.top",
          en: "Your traffic fine is overdue. Final reminder before it increases. Pay today: multas-pago.top",
        },
        paragraphs: [
          {
            es: "El VMT y el MOPT han alertado varias veces de estos mensajes. Llevan a páginas que imitan a las oficiales para robar datos personales y de tarjeta.",
            en: "The VMT and MOPT have warned about these messages several times. They lead to pages that imitate the official ones to steal personal and card details.",
          },
        ],
      },
      {
        title: { es: "Señales de que es falsa", en: "Signs it's fake" },
        list: [
          { es: "Trae un enlace para pagar. Esa sola señal basta.", en: "It includes a payment link. That sign alone is enough." },
          { es: "Te apura con “último recordatorio” o “antes de que aumente”.", en: "It rushes you with “final reminder” or “before it increases”." },
          { es: "No dice tu placa, la fecha ni el lugar de la infracción.", en: "It doesn't mention your plate, or the date or place of the violation." },
          { es: "El dominio no es sertracen.com.sv, aunque lleve la palabra “multa”, “vmt” o “sertracen”.", en: "The domain isn't sertracen.com.sv, even if it contains “multa”, “vmt” or “sertracen”." },
        ],
      },
      {
        title: { es: "Dónde consultar tus multas de verdad", en: "Where to check your real fines" },
        ordered: true,
        list: [
          { es: "Abre el navegador y escribe tú: sertracen.com.sv", en: "Open your browser and type it yourself: sertracen.com.sv" },
          { es: "Revisa que el dominio sea exactamente sertracen.com.sv antes de escribir tus datos.", en: "Check that the domain is exactly sertracen.com.sv before typing any details." },
          { es: "Si ahí no aparece la multa, borra el mensaje.", en: "If the fine isn't there, delete the message." },
        ],
      },
      { title: { es: "¿Ya pagaste o diste tus datos?", en: "Already paid or gave your details?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/simulador",
      label: { es: "Practicar gratis", en: "Practice for free" },
      text: { es: "¿Distinguirías el aviso real del falso? Practica con 10 mensajes, sin crear cuenta.", en: "Could you tell the real notice from the fake one? Practice with 10 messages, no account needed." },
    },
    sources: [
      { label: "El Diario de Hoy: estafas con falsas multas por SMS", url: "https://www.eldiariodehoy.com/noticias/nacionales/alerta-en-el-salvador-estafas-con-falsas-multas-por-sms/84729/2026/" },
      { label: "Diario El Mundo: VMT advierte de mensajes falsos", url: "https://diario.elmundo.sv/nacionales/vmt-advierte-de-mensajes-falso-para-consultar-multas-de-transito" },
      { label: "Diario El Mundo: falsas notificaciones de multas", url: "https://diario.elmundo.sv/nacionales/gobierno-advierte-sobre-estafas-con-falsas-notificaciones-de-multas-de-transito" },
    ],
  },
  {
    slug: "llamada-del-banco-pide-codigo",
    published: "2026-11-29",
    title: { es: "Me llamaron del banco y pidieron un código: ¿es estafa?", en: "My “bank” called and asked for a code: is it a scam?" },
    description: {
      es: "Si te llaman “del banco” y te piden el código que te llegó por SMS, es estafa. Por qué lo quieren, qué decir, y qué hacer si ya lo diste.",
      en: "If your “bank” calls and asks for the code you got by text, it's a scam. Why they want it, what to say, and what to do if you already gave it.",
    },
    answer: {
      es: "Sí, es estafa. Cuelga sin dar el código, aunque sepan tu nombre o aparezca el número del banco. Luego llama tú al número que está atrás de tu tarjeta.",
      en: "Yes, it's a scam. Hang up without giving the code, even if they know your name or the bank's number shows on screen. Then call the number on the back of your card yourself.",
    },
    sections: [
      {
        title: { es: "Cómo suena la llamada", en: "What the call sounds like" },
        example: {
          es: "“Le hablamos del Banco Izalco. Detectamos una compra de $480 a su nombre. Para cancelarla, díctenos el código que le acaba de llegar.”",
          en: "“This is Banco Izalco. We detected a $480 purchase in your name. To cancel it, read us the code you just received.”",
        },
        paragraphs: [
          {
            es: "La compra no existe. Mientras te hablan, alguien intenta entrar a tu cuenta o usar tu tarjeta, y el código que te llega es la última llave que le falta.",
            en: "There is no purchase. While they talk, someone is trying to get into your account or use your card, and the code you receive is the last key they need.",
          },
          {
            es: "A esto se le llama vishing: phishing por voz. Te asustan para que actúes antes de pensar.",
            en: "This is called vishing: voice phishing. They scare you so you act before you think.",
          },
        ],
      },
      {
        title: { es: "Señales de que no es tu banco", en: "Signs it isn't your bank" },
        list: [
          { es: "Pide un código, tu clave, el PIN o los números de tu tarjeta.", en: "They ask for a code, your password, your PIN or your card numbers." },
          { es: "No te deja colgar: “si corta, se pierde el dinero”.", en: "They won't let you hang up: “if you hang up, the money is gone”." },
          { es: "Te pide mover tu dinero a una “cuenta segura”.", en: "They ask you to move your money to a “safe account”." },
          { es: "Te pide instalar una app o marcar códigos en tu teléfono, como los de desvío de llamadas.", en: "They ask you to install an app or dial codes on your phone, such as call-forwarding codes." },
          { es: "Sabe datos tuyos y los usa como prueba. Esos datos se consiguen; no demuestran nada.", en: "They know things about you and use them as proof. That data is easy to obtain and proves nothing." },
        ],
      },
      {
        title: { es: "Qué decir y qué hacer", en: "What to say and do" },
        ordered: true,
        list: [
          { es: "Di: “Voy a llamar yo al banco”. No necesitas dar más explicación.", en: "Say: “I'll call the bank myself”. You don't owe any further explanation." },
          { es: "Cuelga. Que aparezca el número del banco no es prueba: se puede falsificar.", en: "Hang up. Seeing the bank's number isn't proof: it can be faked." },
          { es: "Llama al número que está atrás de tu tarjeta y pregunta si hay algún problema.", en: "Call the number on the back of your card and ask if there's a problem." },
        ],
      },
      {
        title: { es: "¿Ya diste el código?", en: "Already gave the code?" },
        ordered: true,
        list: [
          { es: "Llama a tu banco de inmediato y pide bloquear la cuenta, la tarjeta y el acceso en línea.", en: "Call your bank right away and ask them to block your account, card and online access." },
          { es: "Cambia tu contraseña desde la app oficial y cierra las otras sesiones.", en: "Change your password in the official app and sign out other sessions." },
          { es: "Anota la hora, el número que llamó y los movimientos que no reconoces. Pide tu número de reclamo.", en: "Write down the time, the number that called and any charges you don't recognize. Ask for your claim number." },
          { es: "Si el código era de WhatsApp, vuelve a registrar tu número y avisa a tus contactos.", en: "If it was a WhatsApp code, register your number again and warn your contacts." },
          REPORT,
        ],
      },
    ],
    cta: {
      href: "/llamadas",
      label: { es: "Practicar con una llamada", en: "Practice with a call" },
      text: { es: "Escucha una llamada simulada y decide si es estafa o real, sin riesgo.", en: "Listen to a simulated call and decide whether it's a scam or real, risk-free." },
    },
    sources: [
      { label: "Diario El Mundo: línea 2999-9999 para denunciar estafas", url: "https://diario.elmundo.sv/nacionales/gobierno-advierte-sobre-estafas-con-falsas-notificaciones-de-multas-de-transito" },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
