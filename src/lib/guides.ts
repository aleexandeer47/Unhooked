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

// Las más nuevas primero (así salen en /guias)
export const GUIDES: Guide[] = [
  {
    slug: "whatsapp-numero-nuevo-pide-dinero",
    published: "2026-12-03",
    title: { es: "“Hola, este es mi número nuevo”: la estafa del familiar por WhatsApp", en: "“Hi, this is my new number”: the family-member WhatsApp scam" },
    description: {
      es: "Un “hijo”, “sobrino” o amigo te escribe desde un número nuevo y te pide dinero urgente. Así funciona la estafa, cómo confirmarlo en un minuto y qué hacer si ya enviaste.",
      en: "A “son”, “nephew” or friend texts you from a new number asking for urgent money. How the scam works, how to check in a minute and what to do if you already sent it.",
    },
    answer: {
      es: "Si alguien conocido te escribe desde un número nuevo y te pide dinero, no transfieras nada: llama a esa persona al número que ya tenías guardado. Si no contesta, pregunta a otro familiar. Casi siempre es una estafa.",
      en: "If someone you know texts from a new number asking for money, don't send anything: call that person on the number you already had saved. If they don't answer, ask another relative. It's almost always a scam.",
    },
    sections: [
      {
        title: { es: "Cómo se ve el mensaje", en: "What the message looks like" },
        example: {
          es: "Hola mami, se me arruinó el cel y este es mi número nuevo. Necesito que me hagas un favor urgente: transfiéreme $300 a esta cuenta de un amigo, mañana te los devuelvo. No me llames que no puedo hablar.",
          en: "Hi mom, my phone broke and this is my new number. I need an urgent favor: send $300 to this friend's account, I'll pay you back tomorrow. Don't call me, I can't talk.",
        },
        paragraphs: [
          {
            es: "Funciona porque juega con el cariño y la prisa: nadie quiere dejar a un hijo en apuros. También pasa al revés: roban la cuenta de WhatsApp de alguien y, desde su número real, le piden dinero a todos sus contactos.",
            en: "It works because it plays on love and urgency: nobody wants to leave their child in trouble. It also happens the other way around: they steal someone's WhatsApp account and, from their real number, ask all their contacts for money.",
          },
        ],
      },
      {
        title: { es: "Señales de que es estafa", en: "Signs it's a scam" },
        list: [
          { es: "Escribe desde un número que no tienes guardado y dice que “cambió de número”.", en: "They text from a number you don't have saved and say they “changed numbers”." },
          { es: "Pide dinero rápido, para hoy.", en: "They ask for money fast, today." },
          { es: "La cuenta para transferir está a nombre de otra persona, no de tu familiar.", en: "The account to send money to belongs to someone else, not your relative." },
          { es: "Inventa excusas para no hablar: “no me llames”, “estoy en una reunión”.", en: "They make excuses not to talk: “don't call me”, “I'm in a meeting”." },
          { es: "Escribe distinto a como lo hace tu familiar: otras palabras, otros saludos.", en: "They write differently from your relative: other words, other greetings." },
        ],
      },
      {
        title: { es: "Cómo confirmarlo en un minuto", en: "How to check in a minute" },
        ordered: true,
        list: [
          { es: "No respondas con dinero ni datos.", en: "Don't reply with money or information." },
          { es: "Llama a tu familiar al número de siempre. Si contesta, ya sabes que es estafa.", en: "Call your relative on their usual number. If they answer, you know it's a scam." },
          { es: "Si no contesta, pregúntale algo que solo él o ella sabría, o confírmalo con otro familiar.", en: "If they don't answer, ask something only they would know, or check with another relative." },
          { es: "Acuerden en familia una palabra clave para emergencias de dinero.", en: "Agree on a family code word for money emergencies." },
        ],
      },
      { title: { es: "¿Ya enviaste el dinero?", en: "Already sent the money?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/simulador",
      label: { es: "Practicar gratis", en: "Practice for free" },
      text: { es: "¿Reconocerías el mensaje falso? Practica con casos como este, sin crear cuenta.", en: "Would you spot the fake message? Practice with cases like this one, no account needed." },
    },
    sources: [{ label: "Diario El Mundo: ¿Te piden prestado dinero por WhatsApp? Cuidado, puede ser una estafa", url: "https://diario.elmundo.sv/nacionales/te-piden-prestado-dinero-por-whatsapp-cuidado-puede-ser-una-estafa" }],
  },
  {
    slug: "robo-cuenta-whatsapp-codigo",
    published: "2026-12-03",
    title: { es: "Me pidieron el código de WhatsApp: cómo te roban la cuenta (y cómo evitarlo)", en: "Someone asked for my WhatsApp code: how they steal your account (and how to stop it)" },
    description: {
      es: "Te llega un código de 6 dígitos por SMS y alguien te lo pide “por error”. Así roban cuentas de WhatsApp, cómo protegerte con la verificación en dos pasos y qué hacer si ya lo diste.",
      en: "You get a 6-digit code by text and someone asks for it “by mistake”. How WhatsApp accounts get stolen, how to protect yours with two-step verification and what to do if you already shared it.",
    },
    answer: {
      es: "Nunca compartas el código de 6 dígitos que te llega por SMS, aunque te lo pida un contacto. Ese código sirve para abrir tu WhatsApp en otro teléfono. Activa la verificación en dos pasos: Ajustes › Cuenta › Verificación en dos pasos.",
      en: "Never share the 6-digit code you get by text, even if a contact asks for it. That code opens your WhatsApp on another phone. Turn on two-step verification: Settings › Account › Two-step verification.",
    },
    sections: [
      {
        title: { es: "Cómo funciona", en: "How it works" },
        example: {
          es: "Hola, perdón, te mandé un código por SMS sin querer, era para mi cuenta. ¿Me lo pasas porfa? Es urgente.",
          en: "Hi, sorry, I sent you a code by text by mistake, it was for my account. Can you send it to me please? It's urgent.",
        },
        paragraphs: [
          {
            es: "El estafador instala WhatsApp en su teléfono con tu número. WhatsApp te manda un código por SMS para confirmar que eres tú. Si se lo das, tu cuenta pasa a su teléfono y la usa para pedirles dinero a tus contactos.",
            en: "The scammer installs WhatsApp on their phone with your number. WhatsApp texts you a code to confirm it's you. If you give it to them, your account moves to their phone and they use it to ask your contacts for money.",
          },
          {
            es: "El mensaje casi siempre llega desde la cuenta de un amigo que ya cayó: por eso parece de confianza.",
            en: "The message almost always comes from the account of a friend who already fell for it: that's why it seems trustworthy.",
          },
        ],
      },
      {
        title: { es: "Cómo protegerte", en: "How to protect yourself" },
        ordered: true,
        list: [
          { es: "No compartas nunca ese código, con nadie. Ni WhatsApp, ni tu banco, ni un amigo lo necesitan.", en: "Never share that code with anyone. Not WhatsApp, not your bank, not a friend needs it." },
          { es: "Activa la verificación en dos pasos: Ajustes › Cuenta › Verificación en dos pasos. Elige un PIN de 6 dígitos y agrega un correo de recuperación.", en: "Turn on two-step verification: Settings › Account › Two-step verification. Choose a 6-digit PIN and add a recovery email." },
          { es: "Si te llega un código que no pediste, es señal de que alguien intenta entrar a tu cuenta. Ignóralo.", en: "If you get a code you didn't ask for, someone is trying to get into your account. Ignore it." },
        ],
      },
      {
        title: { es: "¿Ya diste el código?", en: "Already gave the code?" },
        ordered: true,
        list: [
          { es: "Abre WhatsApp y vuelve a registrar tu número: te llegará un código nuevo y eso saca al estafador de tu cuenta.", en: "Open WhatsApp and register your number again: you'll get a new code and that kicks the scammer out of your account." },
          { es: "Avisa a tus contactos por otro medio que no le manden dinero a nadie que escriba desde tu cuenta.", en: "Warn your contacts another way not to send money to anyone writing from your account." },
          { es: "Si el estafador ya activó un PIN de verificación en dos pasos, puede que tengas que esperar unos días para recuperarla: usa la ayuda de la app y no le pagues a nadie que prometa recuperártela.", en: "If the scammer already set a two-step verification PIN, you may have to wait a few days to recover it: use the app's help and don't pay anyone who promises to get it back." },
          REPORT,
        ],
      },
    ],
    cta: {
      href: "/revisar",
      label: { es: "Revisar un mensaje", en: "Check a message" },
      text: { es: "¿Te llegó un mensaje raro? Pégalo y mira qué señales de estafa tiene.", en: "Got a strange message? Paste it and see which scam signs it has." },
    },
    sources: [
      { label: "ESET WeLiveSecurity: cómo roban cuentas de WhatsApp con tu número", url: "https://www.welivesecurity.com/es/seguridad-moviles/como-roban-cuenta-whatsapp-con-numero-telefono/" },
      { label: "INCIBE: WhatsApp implementa la verificación en dos pasos", url: "https://www.incibe.es/ciudadania/blog/whatsapp-implementa-la-verificacion-en-dos-pasos" },
    ],
  },
  {
    slug: "correo-falso-hacienda-devolucion-renta",
    published: "2026-12-03",
    title: { es: "Correo falso de Hacienda o devolución de renta: cómo reconocerlo", en: "Fake tax-office email or tax refund in El Salvador: how to spot it" },
    description: {
      es: "Te llega un correo de “Hacienda” sobre una devolución de renta o una deuda pendiente. Señales de que es falso, dónde revisarlo de verdad y qué hacer si ya diste tus datos.",
      en: "You get an email from the “tax office” about a refund or an unpaid balance. Signs it's fake, where to check for real and what to do if you already gave your details.",
    },
    answer: {
      es: "No abras los enlaces ni los archivos de un correo de “Hacienda” sobre devoluciones o deudas. Escribe tú la dirección del portal oficial del Ministerio de Hacienda (mh.gob.sv) y revisa ahí tu situación.",
      en: "Don't open the links or files in a “tax office” email about refunds or debts. Type the official Ministry of Finance portal address yourself (mh.gob.sv) and check your status there.",
    },
    sections: [
      {
        title: { es: "Cómo se ve el correo", en: "What the email looks like" },
        example: {
          es: "Ministerio de Hacienda: Tiene una devolución de renta disponible por $214.50. Para reclamarla, ingrese sus datos y su tarjeta en el siguiente enlace antes de 48 horas.",
          en: "Ministry of Finance: You have a tax refund of $214.50 available. To claim it, enter your details and card in the following link within 48 hours.",
        },
        paragraphs: [
          {
            es: "Hacienda ha alertado varias veces en 2026 de correos que imitan sus logos y usan dominios parecidos a los oficiales para robar datos personales y bancarios, sobre todo en la temporada de declaración de renta.",
            en: "The Ministry of Finance has warned several times in 2026 about emails that copy its logos and use domains similar to the official ones to steal personal and bank details, especially during tax season.",
          },
        ],
      },
      {
        title: { es: "Señales de que es falso", en: "Signs it's fake" },
        list: [
          { es: "El remitente no termina en el dominio oficial (mh.gob.sv), aunque se parezca.", en: "The sender doesn't end in the official domain (mh.gob.sv), even if it looks similar." },
          { es: "Te pide los datos de tu tarjeta para “depositarte” una devolución.", en: "It asks for your card details to “deposit” a refund." },
          { es: "Te apura con plazos cortos o te amenaza con multas.", en: "It rushes you with short deadlines or threatens fines." },
          { es: "Trae archivos .zip, .html o enlaces para “descargar tu comprobante”.", en: "It has .zip or .html files or links to “download your receipt”." },
        ],
      },
      {
        title: { es: "Dónde revisarlo de verdad", en: "Where to check for real" },
        ordered: true,
        list: [
          { es: "Abre el navegador y escribe tú la dirección del Ministerio de Hacienda: mh.gob.sv.", en: "Open your browser and type the Ministry of Finance address yourself: mh.gob.sv." },
          { es: "Entra con tu usuario a los servicios en línea y revisa si de verdad hay una devolución o un saldo pendiente.", en: "Sign in to the online services and check whether there really is a refund or balance due." },
          { es: "Si tienes dudas, usa los canales de atención que aparecen en el sitio oficial, no los del correo.", en: "If in doubt, use the contact channels listed on the official site, not the ones in the email." },
        ],
      },
      { title: { es: "¿Ya diste tus datos?", en: "Already gave your details?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/simulador",
      label: { es: "Practicar gratis", en: "Practice for free" },
      text: { es: "Practica con correos falsos de bancos e instituciones, sin riesgo y sin crear cuenta.", en: "Practice with fake emails from banks and institutions, risk-free and without an account." },
    },
    sources: [
      { label: "Infobae: Hacienda advierte sobre correos falsos que buscan robar datos de contribuyentes", url: "https://www.infobae.com/el-salvador/2026/04/11/el-salvador-hacienda-advierte-sobre-correos-falsos-que-buscan-robar-datos-de-contribuyentes/" },
      { label: "Diario El Mundo: alertan estafas con falsas devoluciones de renta", url: "https://diario.elmundo.sv/economia/alertan-estafas-con-falsas-devoluciones-de-renta-en-el-salvador" },
    ],
  },
  {
    slug: "deposito-remesa-por-error",
    published: "2026-12-03",
    title: { es: "“Le mandé una remesa por error, ¿me la devuelve?”: así funciona la estafa", en: "“I sent you money by mistake, can you send it back?”: how the scam works" },
    description: {
      es: "Alguien dice que te depositó dinero o una remesa por error y te pide devolverlo. Por qué es una trampa, cómo comprobarlo y qué hacer si ya enviaste algo.",
      en: "Someone says they sent you money by mistake and asks for it back. Why it's a trap, how to check and what to do if you already sent something.",
    },
    answer: {
      es: "No devuelvas nada por tu cuenta. Revisa en la app de tu banco si de verdad entró ese dinero. Si entró, llama a tu banco: ellos hacen la devolución por el canal correcto.",
      en: "Don't send anything back yourself. Check in your bank's app whether that money really arrived. If it did, call your bank: they handle the return through the proper channel.",
    },
    sections: [
      {
        title: { es: "Cómo se ve el mensaje", en: "What the message looks like" },
        example: {
          es: "Buenas, disculpe la molestia. Le mandé una remesa de $250 por error a su número, era para mi hermana. ¿Me la puede devolver a esta otra cuenta? Le mando foto del comprobante.",
          en: "Hi, sorry to bother you. I sent $250 to your number by mistake, it was for my sister. Could you send it back to this other account? I'll send you a photo of the receipt.",
        },
        paragraphs: [
          {
            es: "Muchas veces el dinero nunca llegó y el “comprobante” es falso. Otras veces sí llegó, pero desde una cuenta robada: si lo reenvías, ayudas a mover dinero de otra estafa y el banco puede reclamártelo a ti.",
            en: "Often the money never arrived and the “receipt” is fake. Other times it did arrive, but from a stolen account: if you forward it, you help move money from another scam and the bank can come after you.",
          },
        ],
      },
      {
        title: { es: "Señales de que es estafa", en: "Signs it's a scam" },
        list: [
          { es: "Te manda una foto del “comprobante” en vez de que lo veas en tu banco.", en: "They send a photo of the “receipt” instead of you seeing it in your bank." },
          { es: "Pide que se lo devuelvas a otra cuenta, no a la que te lo envió.", en: "They ask you to return it to a different account, not the one it came from." },
          { es: "Insiste y te apura, a veces con lástima o con amenazas.", en: "They insist and rush you, sometimes with pity or threats." },
        ],
      },
      {
        title: { es: "Qué hacer", en: "What to do" },
        ordered: true,
        list: [
          { es: "Abre la app de tu banco o de tu billetera y revisa tus movimientos.", en: "Open your bank or wallet app and check your activity." },
          { es: "Si no hay ningún depósito, bloquea el número y borra el mensaje.", en: "If there's no deposit, block the number and delete the message." },
          { es: "Si sí lo hay, no lo muevas: llama a tu banco al número oficial y que ellos lo devuelvan.", en: "If there is one, don't move it: call your bank on the official number and let them return it." },
          REPORT,
        ],
      },
    ],
    cta: {
      href: "/diaria",
      label: { es: "Ver la estafa de hoy", en: "See today's scam" },
      text: { es: "Un mensaje nuevo cada día: ¿es estafa o es real? Responde en 30 segundos.", en: "A new message every day: scam or real? Answer in 30 seconds." },
    },
    sources: [],
  },
  {
    slug: "trabajo-desde-casa-falso",
    published: "2026-12-03",
    title: { es: "Trabajos desde casa falsos: “gana $50 al día dando likes”", en: "Fake work-from-home jobs: “earn $50 a day liking videos”" },
    description: {
      es: "Ofertas de trabajo por WhatsApp o Telegram que pagan por dar likes o hacer “tareas”. Cómo funciona la estafa, señales para reconocerla y qué hacer si ya pagaste.",
      en: "Job offers on WhatsApp or Telegram that pay you to like videos or do “tasks”. How the scam works, signs to spot it and what to do if you already paid.",
    },
    answer: {
      es: "Si un trabajo te pide pagar, depositar o “invertir” para empezar o para cobrar, es estafa. Ningún empleo real te cobra por trabajar.",
      en: "If a job asks you to pay, deposit or “invest” to start or to get paid, it's a scam. No real job charges you to work.",
    },
    sections: [
      {
        title: { es: "Cómo funciona", en: "How it works" },
        example: {
          es: "¡Hola! Te contactamos de una agencia de marketing. Buscamos personas para dar “me gusta” a videos desde casa. Ganas $5 por tarea y hasta $200 al día. Sin experiencia. Escríbenos para empezar hoy.",
          en: "Hi! We're contacting you from a marketing agency. We're looking for people to like videos from home. Earn $5 per task and up to $200 a day. No experience needed. Message us to start today.",
        },
        paragraphs: [
          {
            es: "Al principio sí te pagan unos dólares para que confíes. Después te pasan a “tareas VIP” que necesitan un depósito para desbloquear ganancias mayores. Cuando depositas, el dinero se queda “atrapado” y te piden más para poder retirarlo.",
            en: "At first they do pay you a few dollars so you trust them. Then they move you to “VIP tasks” that need a deposit to unlock bigger earnings. Once you deposit, the money gets “stuck” and they ask for more so you can withdraw it.",
          },
        ],
      },
      {
        title: { es: "Señales de que es estafa", en: "Signs it's a scam" },
        list: [
          { es: "Te escriben sin que hayas buscado trabajo.", en: "They contact you without you looking for a job." },
          { es: "Pagan mucho por algo muy fácil y sin experiencia.", en: "They pay a lot for something very easy, with no experience needed." },
          { es: "Te pasan a un grupo de Telegram con “compañeros” que muestran ganancias.", en: "They move you to a Telegram group with “coworkers” showing off earnings." },
          { es: "Para cobrar o subir de nivel tienes que depositar primero.", en: "To get paid or level up, you have to deposit first." },
        ],
      },
      { title: { es: "¿Ya depositaste?", en: "Already deposited?" }, ordered: true, list: [
        { es: "No deposites más, aunque te prometan que con un último pago liberan todo.", en: "Don't deposit more, even if they promise one last payment will release everything." },
        ...PAID,
      ] },
    ],
    cta: {
      href: "/simulador",
      label: { es: "Practicar gratis", en: "Practice for free" },
      text: { es: "Aprende a reconocer ofertas falsas con casos reales, sin crear cuenta.", en: "Learn to spot fake offers with real-world cases, no account needed." },
    },
    sources: [],
  },
  {
    slug: "prestamos-faciles-redes-sociales",
    published: "2026-12-03",
    title: { es: "Préstamos fáciles en redes sociales: “¿Necesitas $5,000? Comenta SÍ”", en: "Easy loans on social media: “Need $5,000? Comment YES”" },
    description: {
      es: "Publicaciones que ofrecen préstamos rápidos, sin buró ni requisitos, y te piden escribir por privado. Por qué son estafa y cómo pedir un préstamo de forma segura.",
      en: "Posts offering fast loans with no credit check or requirements that ask you to message them privately. Why they're scams and how to borrow safely.",
    },
    answer: {
      es: "Un préstamo que se ofrece en comentarios o por mensaje privado, sin requisitos, y que te pide pagar algo antes de recibir el dinero, es estafa. El dinero nunca llega.",
      en: "A loan offered in comments or by private message, with no requirements, that asks you to pay something before you get the money is a scam. The money never arrives.",
    },
    sections: [
      {
        title: { es: "Cómo funciona", en: "How it works" },
        example: {
          es: "¿Necesitas $5,000? Préstamos rápidos sin buró y sin fiador. Comenta “SÍ” y revisa tus mensajes 💰",
          en: "Need $5,000? Fast loans, no credit check, no co-signer. Comment “YES” and check your DMs 💰",
        },
        paragraphs: [
          {
            es: "Te escriben por privado, te “aprueban” enseguida y te piden un pago por trámite, seguro o “activación”. Después aparece otro cobro, y otro. También pueden pedirte fotos de tu documento para usarlas en otros fraudes.",
            en: "They message you privately, “approve” you right away and ask for a processing, insurance or “activation” fee. Then another fee appears, and another. They may also ask for photos of your ID to use in other fraud.",
          },
        ],
      },
      {
        title: { es: "Señales de que es estafa", en: "Signs it's a scam" },
        list: [
          { es: "La oferta está en comentarios o la manda alguien que no conoces.", en: "The offer is in comments or comes from someone you don't know." },
          { es: "“Sin buró, sin requisitos, aprobación inmediata”.", en: "“No credit check, no requirements, instant approval”." },
          { es: "Te lleva a WhatsApp o Telegram para “hablar en privado”.", en: "They move you to WhatsApp or Telegram to “talk privately”." },
          { es: "Piden pagar antes de recibir el préstamo.", en: "They ask you to pay before you receive the loan." },
        ],
      },
      {
        title: { es: "Cómo pedir un préstamo de forma segura", en: "How to borrow safely" },
        list: [
          { es: "Pídelo en un banco o cooperativa que conozcas, en su oficina o en su app oficial.", en: "Apply at a bank or credit union you know, at their branch or in their official app." },
          { es: "Ninguna entidad seria te cobra antes de darte el préstamo.", en: "No serious lender charges you before giving you the loan." },
          { es: "No mandes fotos de tu documento ni selfies por chat.", en: "Don't send photos of your ID or selfies over chat." },
        ],
      },
    ],
    cta: {
      href: "/revisar",
      label: { es: "Revisar un mensaje", en: "Check a message" },
      text: { es: "Pega la publicación o el mensaje y mira qué señales de estafa tiene.", en: "Paste the post or message and see which scam signs it has." },
    },
    sources: [],
  },
  {
    slug: "sorteos-falsos-facebook",
    published: "2026-12-03",
    title: { es: "Sorteos y regalos falsos en Facebook: “Regalamos 300 canastas”", en: "Fake giveaways on Facebook: “We're giving away 300 hampers”" },
    description: {
      es: "Páginas que imitan a supermercados o marcas y regalan canastas, bonos o celulares por su “aniversario”. Cómo reconocer el sorteo falso y qué hacer si ya diste tus datos.",
      en: "Pages that imitate supermarkets or brands and give away hampers, vouchers or phones for their “anniversary”. How to spot the fake giveaway and what to do if you already gave your details.",
    },
    answer: {
      es: "Si una página regala algo grande a cambio de comentar, compartir y llenar tus datos en un enlace, es casi seguro una página falsa. Busca la página oficial de la marca y revisa si de verdad hay un sorteo.",
      en: "If a page gives away something big in exchange for commenting, sharing and entering your details through a link, it's almost certainly fake. Find the brand's official page and check whether there's really a giveaway.",
    },
    sections: [
      {
        title: { es: "Cómo se ve la publicación", en: "What the post looks like" },
        example: {
          es: "¡Cumplimos 50 años! 🎁 Regalamos 300 canastas navideñas. Comenta “QUIERO”, comparte y llena tus datos aquí: superceiba-50aniversario.site",
          en: "We're turning 50! 🎁 We're giving away 300 holiday hampers. Comment “I WANT IT”, share and fill in your details here: superceiba-50anniversary.site",
        },
        paragraphs: [
          {
            es: "Diciembre es la temporada favorita: canastas, bonos y regalos. El objetivo es que llenes un formulario con tus datos y tu tarjeta para “pagar el envío”, o que la publicación se comparta sola para llegar a más personas.",
            en: "December is their favorite season: hampers, vouchers and gifts. The goal is to get you to fill in a form with your details and card to “pay for shipping”, or to have the post shared widely to reach more people.",
          },
        ],
      },
      {
        title: { es: "Señales de que es falso", en: "Signs it's fake" },
        list: [
          { es: "La página es nueva y tiene pocos seguidores, aunque use el logo de una marca conocida.", en: "The page is new and has few followers, even if it uses a well-known brand's logo." },
          { es: "El enlace no es del sitio oficial de la marca.", en: "The link isn't the brand's official website." },
          { es: "Te pide datos de tarjeta para “pagar el envío” de un regalo.", en: "It asks for card details to “pay shipping” on a gift." },
          { es: "Los comentarios están llenos de “¡Ya me llegó!” de cuentas sin foto.", en: "The comments are full of “Got mine!” from accounts without photos." },
        ],
      },
      { title: { es: "¿Ya diste tus datos?", en: "Already gave your details?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/diaria",
      label: { es: "Ver la estafa de hoy", en: "See today's scam" },
      text: { es: "Un mensaje nuevo cada día: ¿es estafa o es real? Responde en 30 segundos.", en: "A new message every day: scam or real? Answer in 30 seconds." },
    },
    sources: [],
  },
  {
    slug: "estafas-compras-marketplace",
    published: "2026-12-03",
    title: { es: "Estafas al comprar y vender en Marketplace: anticipos, comprobantes falsos y más", en: "Marketplace scams when buying and selling: deposits, fake receipts and more" },
    description: {
      es: "Vendedores que piden anticipo, compradores que mandan comprobantes falsos o “códigos de verificación”. Cómo comprar y vender en línea sin caer.",
      en: "Sellers asking for a deposit, buyers sending fake receipts or “verification codes”. How to buy and sell online without getting scammed.",
    },
    answer: {
      es: "Como comprador, no pagues anticipos por algo que no has visto. Como vendedor, no entregues nada hasta ver el dinero en tu app del banco, y nunca compartas códigos que te lleguen por SMS.",
      en: "As a buyer, don't pay deposits for something you haven't seen. As a seller, don't hand anything over until you see the money in your bank app, and never share codes you get by text.",
    },
    sections: [
      {
        title: { es: "Si compras", en: "If you're buying" },
        example: {
          es: "iPhone 15 casi nuevo a $150. Tengo muchos interesados: si me depositas $50 de anticipo te lo aparto y te lo mando por encomienda.",
          en: "Almost-new iPhone 15 for $150. Lots of people are interested: deposit $50 and I'll hold it and ship it to you.",
        },
        list: [
          { es: "Un precio mucho más bajo de lo normal es el anzuelo.", en: "A price far below normal is the bait." },
          { es: "Piden anticipo para “apartarlo” o enviarlo, y luego desaparecen.", en: "They ask for a deposit to “hold” or ship it, then disappear." },
          { es: "Mejor: revisa el artículo en persona, en un lugar público, y paga al recibirlo.", en: "Better: inspect the item in person, in a public place, and pay when you get it." },
        ],
      },
      {
        title: { es: "Si vendes", en: "If you're selling" },
        list: [
          { es: "Comprobantes de transferencia falsos: revisa que el dinero haya entrado en tu app, no en una captura.", en: "Fake transfer receipts: check that the money arrived in your app, not in a screenshot." },
          { es: "“Te mandé de más, devuélveme la diferencia”: es la misma estafa de la remesa por error.", en: "“I sent too much, send back the difference”: it's the same scam as the money sent by mistake." },
          { es: "“Te va a llegar un código para verificar tu cuenta, pásamelo”: es para robarte la cuenta de WhatsApp o de la billetera.", en: "“You'll get a code to verify your account, send it to me”: it's to steal your WhatsApp or wallet account." },
        ],
      },
      { title: { es: "¿Ya pagaste o entregaste algo?", en: "Already paid or handed something over?" }, ordered: true, list: PAID },
    ],
    cta: {
      href: "/simulador",
      label: { es: "Practicar gratis", en: "Practice for free" },
      text: { es: "Practica con casos de compras y ventas en línea, sin crear cuenta.", en: "Practice with online buying and selling cases, no account needed." },
    },
    sources: [],
  },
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
