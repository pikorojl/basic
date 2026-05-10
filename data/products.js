// ============================================================
//  DATOS DE PRODUCTOS — DanielVFSite
//  Para agregar/editar productos usa el Panel de Administración
//  (admin.html) — NO edites este archivo manualmente.
//  Si necesitas exportar cambios del admin, usa el botón
//  "Exportar Datos" dentro del panel de administración.
// ============================================================

const SEED_PRODUCTS = [
  // ── RELOJES ──────────────────────────────────────────────
  {
    id: "r001",
    nombre: "Submariner Date",
    marca: "Rolex",
    categoria: "relojes",
    subcategoria: "Buceo",
    descripcion: "Icono absoluto de los relojes de buceo. Caja de Oyster en acero Oystersteel, bisel Cerachrom negro, resistente al agua hasta 300 m.",
    precio: "$9,500",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Rolex+Submariner",
    badge: "Premium",
    trending: true,
    nuevo: false
  },
  {
    id: "r002",
    nombre: "Datejust 41",
    marca: "Rolex",
    categoria: "relojes",
    subcategoria: "Clásico",
    descripcion: "Elegancia atemporal con fecha en ventanilla a las 3. Esfera azul Azzurro, brazalete Jubilee en Oystersteel.",
    precio: "$7,800",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Rolex+Datejust",
    badge: "",
    trending: false,
    nuevo: false
  },
  {
    id: "r003",
    nombre: "Seamaster 300M",
    marca: "Omega",
    categoria: "relojes",
    subcategoria: "Buceo",
    descripcion: "Legendario reloj de buceo, compañero oficial de James Bond. Co-Axial Master Chronometer, resistente hasta 300 m.",
    precio: "$5,200",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Omega+Seamaster",
    badge: "Icónico",
    trending: true,
    nuevo: false
  },
  {
    id: "r004",
    nombre: "Speedmaster Moonwatch",
    marca: "Omega",
    categoria: "relojes",
    subcategoria: "Cronógrafo",
    descripcion: "El único reloj que pisó la Luna. Calibre 3861 manual, cristal hesalita, bisel negro con escala taquimétrica.",
    precio: "$6,800",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Omega+Speedmaster",
    badge: "Histórico",
    trending: false,
    nuevo: false
  },
  {
    id: "r005",
    nombre: "5 Sports Automatic",
    marca: "Seiko",
    categoria: "relojes",
    subcategoria: "Deportivo",
    descripcion: "El reloj automático más vendido del mundo. Movimiento 4R36, 24 joyas, resistente al agua 100 m, cristal Hardlex.",
    precio: "$320",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Seiko+5+Sports",
    badge: "Bestseller",
    trending: true,
    nuevo: false
  },
  {
    id: "r006",
    nombre: "Prospex Sea",
    marca: "Seiko",
    categoria: "relojes",
    subcategoria: "Buceo",
    descripcion: "Profesional marino de buceo. Movimiento automático, resistente 200 m, bisel unidireccional de acero inoxidable.",
    precio: "$580",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Seiko+Prospex",
    badge: "",
    trending: false,
    nuevo: true
  },
  {
    id: "r007",
    nombre: "Eco-Drive Promaster",
    marca: "Citizen",
    categoria: "relojes",
    subcategoria: "Solar",
    descripcion: "Tecnología Eco-Drive: nunca necesita batería, se carga con cualquier luz. Resistente 200 m, cristal de zafiro.",
    precio: "$450",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Citizen+Eco-Drive",
    badge: "Eco",
    trending: true,
    nuevo: false
  },
  {
    id: "r008",
    nombre: "PR 100 Cronógrafo",
    marca: "Tissot",
    categoria: "relojes",
    subcategoria: "Cronógrafo",
    descripcion: "Precisión suiza accesible. Cronógrafo Quartz, cristal de zafiro anti-reflejo, resistente 100 m, correa de piel.",
    precio: "$420",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Tissot+PR100",
    badge: "",
    trending: false,
    nuevo: false
  },
  {
    id: "r009",
    nombre: "G-Shock GA-2100",
    marca: "Casio",
    categoria: "relojes",
    subcategoria: "Deportivo",
    descripcion: "El CasiOak — diseño octogonal de carbono. Resistencia de impactos, 200 m resistencia al agua, estructura carbon core.",
    precio: "$110",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Casio+G-Shock",
    badge: "Top Ventas",
    trending: true,
    nuevo: false
  },
  {
    id: "r010",
    nombre: "Edifice EFR-573",
    marca: "Casio",
    categoria: "relojes",
    subcategoria: "Cronógrafo",
    descripcion: "Reloj de carreras de alta ingeniería. Acero inoxidable, cronógrafo, taquímetro, resistente 100 m.",
    precio: "$165",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Casio+Edifice",
    badge: "",
    trending: false,
    nuevo: true
  },

  // ── PERFUMES ─────────────────────────────────────────────
  {
    id: "p001",
    nombre: "Sauvage EDP",
    marca: "Dior",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "La fragancia más vendida del mundo. Notas de bergamota, pimienta Sichuan y ámbar. Fresco, elegante y seductor.",
    precio: "$135",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Dior+Sauvage",
    badge: "#1 Mundial",
    trending: true,
    nuevo: false
  },
  {
    id: "p002",
    nombre: "Miss Dior Blooming Bouquet",
    marca: "Dior",
    categoria: "perfumes",
    subcategoria: "Femenino",
    descripcion: "Un ramo floral de peonías, mandarina y almizcle blanco. Delicado, romántico y femenino.",
    precio: "$120",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Miss+Dior",
    badge: "",
    trending: false,
    nuevo: false
  },
  {
    id: "p003",
    nombre: "Bleu de Chanel EDP",
    marca: "Chanel",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "Madera de sándalo, cedro e incienso crean una fragancia masculina profunda y sofisticada. Un clásico moderno.",
    precio: "$150",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Bleu+Chanel",
    badge: "Lujo",
    trending: true,
    nuevo: false
  },
  {
    id: "p004",
    nombre: "Coco Mademoiselle",
    marca: "Chanel",
    categoria: "perfumes",
    subcategoria: "Femenino",
    descripcion: "Oriental floral. Notas de bergamota, rosa, jazmín y pachulí. Intenso, seductor y eternamente elegante.",
    precio: "$145",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Coco+Mademoiselle",
    badge: "Icónico",
    trending: false,
    nuevo: false
  },
  {
    id: "p005",
    nombre: "Eros EDT",
    marca: "Versace",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "Inspirado en el dios del amor. Menta, manzana verde y vainilla de Madagascar crean una fragancia poderosa.",
    precio: "$95",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Versace+Eros",
    badge: "Bestseller",
    trending: true,
    nuevo: false
  },
  {
    id: "p006",
    nombre: "Dylan Blue EDP",
    marca: "Versace",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "Acuático y fresco. Grosella negra, violeta, patchouli y cuero crean una firma moderna e intrépida.",
    precio: "$98",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Versace+Dylan+Blue",
    badge: "",
    trending: false,
    nuevo: true
  },
  {
    id: "p007",
    nombre: "1 Million EDP",
    marca: "Paco Rabanne",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "Fresco y lujoso. Mandarina, pomelo, rosa marroquí y cuero de ámbar. El olor del éxito.",
    precio: "$105",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=1+Million",
    badge: "Top 10",
    trending: true,
    nuevo: false
  },
  {
    id: "p008",
    nombre: "Lady Million EDP",
    marca: "Paco Rabanne",
    categoria: "perfumes",
    subcategoria: "Femenino",
    descripcion: "Floral, empolvado y cálido. Frambuesa, neroli, jazmín y miel de acacia. Glamour y sofisticación.",
    precio: "$108",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Lady+Million",
    badge: "",
    trending: false,
    nuevo: false
  },
  {
    id: "p009",
    nombre: "Acqua di Giò Profumo",
    marca: "Giorgio Armani",
    categoria: "perfumes",
    subcategoria: "Masculino",
    descripcion: "El mediterráneo en un frasco. Bergamota, romero marino e incienso crean una fragancia única e inolvidable.",
    precio: "$128",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Acqua+di+Gio",
    badge: "Clásico",
    trending: true,
    nuevo: false
  },
  {
    id: "p010",
    nombre: "Black Opium EDP",
    marca: "YSL",
    categoria: "perfumes",
    subcategoria: "Femenino",
    descripcion: "Adictivo y oscuro. Café negro, vainilla blanca y flor de naranja. Para mujeres que viven la noche.",
    precio: "$132",
    imagen: "https://placehold.co/500x500/0a0a0a/c8a96e?text=Black+Opium",
    badge: "Nuevo",
    trending: true,
    nuevo: true
  }
];

// Marcas activas
const SEED_BRANDS = [
  { id:"b001", nombre:"Rolex",          categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"La referencia absoluta en relojíería de lujo desde 1905. Icono de prestigio y perfección." },
  { id:"b002", nombre:"Omega",          categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"El reloj de los astronautas y agentes secretos. Precisión suiza a nivel maestro." },
  { id:"b003", nombre:"Seiko",          categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"Innovación japonesa legendaria. Desde automáticos hasta solares, Seiko lidera." },
  { id:"b004", nombre:"Citizen",        categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"Pioneros de la tecnología Eco-Drive. Relojes que jamás necesitan batería." },
  { id:"b005", nombre:"Tissot",         categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"Precisión suiza accessible. Tissot lleva más de 160 años de historia relojera." },
  { id:"b006", nombre:"Casio",          categoria:"relojes",  imagen:"", heroImagen:"", descripcion:"Del G-Shock al Edifice, Casio combina durabilidad extrema con diseño moderno." },
  { id:"b007", nombre:"Dior",           categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"Alta costura hecha fragancia. Dior crea perfumes que definen generaciones." },
  { id:"b008", nombre:"Chanel",         categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"El máximo símbolo del lujo francés. Chanel es sinónimo de elegancia atemporal." },
  { id:"b009", nombre:"Versace",        categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"Audacia, poder y sensualidad. Versace crea fragancias para los que se atreven." },
  { id:"b010", nombre:"Paco Rabanne",   categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"Innovación avant-garde. Paco Rabanne es la marca del futurismo y el glamour." },
  { id:"b011", nombre:"Giorgio Armani", categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"Sofisticación italiana pura. Armani transforma la elegancia en fragancia." },
  { id:"b012", nombre:"YSL",            categoria:"perfumes", imagen:"", heroImagen:"", descripcion:"Yves Saint Laurent: rebeldía y elegancia en igual medida." }
];

// Configuración general del sitio
const SITE_CONFIG = {
  nombre:            "basic",
  slogan:            "Elegancia que se lleva. Esencia que perdura.",
  whatsapp:          "50000000000",
  email:             "contacto@basic.com",
  direccion:         "Tu ciudad, tu país",
  instagram:         "#",
  facebook:          "#",
  // Cinta de marcas (marquee)
  marqueeMarcas:     "", // Si está vacío, usa los nombres de las marcas guardadas
  // Categorías (hasta 4, configurables desde el admin)
  categorias: [
    { id: "relojes",  nombre: "Relojes",  icono: "fa-clock" },
    { id: "perfumes", nombre: "Perfumes", icono: "fa-spray-can" },
    { id: "cat3",     nombre: "",          icono: "fa-tag" },
    { id: "cat4",     nombre: "",          icono: "fa-tag" }
  ],
  // Configuración del Menú de Navegación
  navShowCatalogo: true,
  navCategorias: ["relojes", "perfumes"], // IDs de categorías a mostrar en el menú
  // Paneles del split (hasta 4)
  catRelojesImg:      "images/hero-relojes.jpg",
  catRelojesTexto:    "RELOJES",
  catPerfumesImg:     "images/hero-perfumes.jpg",
  catPerfumesTexto:   "PERFUMES",
  splitSegundoVisible: false,
  cat3Img:            "",
  cat3Texto:          "",
  cat3Categoria:      "cat3",
  splitPanel3Visible: false,
  cat4Img:            "",
  cat4Texto:          "",
  cat4Categoria:      "cat4",
  splitPanel4Visible: false,
  nosotrosEtiqueta:  "Quiénes Somos",
  nosotrosTitulo:    "Pasión por lo Auténtico",
  nosotrosDesc1:     "Somos un catálogo especializado en relojes de las marcas más reconocidas del mundo. Cada producto que presentamos está cuidadosamente seleccionado por su calidad, diseño y autenticidad.",
  nosotrosDesc2:     "Nuestra misión es conectarte con los timepieces que mejor expresan tu personalidad, sin importar si buscas lujo extremo o elegancia accesible.",
  nosotrosImagen:    "images/hero-relojes.jpg",

  heroSlides: [
    {
      id: "h001",
      tipo: "imagen",
      src: "images/hero-relojes.jpg",
      etiqueta: "Colección 2025",
      titulo: "Precisión &amp; <em>Elegancia</em>",
      descripcion: "Relojes de las marcas más prestigiosas del mundo. Cada pieza cuenta una historia de ingeniería y arte.",
      btnTexto: "Ver Relojes",
      btnCat: "relojes"
    },
    {
      id: "h002",
      tipo: "imagen",
      src: "images/hero-perfumes.jpg",
      etiqueta: "Fragancias Premium",
      titulo: "Esencias que <em>Perduran</em>",
      descripcion: "Una fragancia exclusiva es la firma invisible que te define. Descubre los perfumes que el mundo desea.",
      btnTexto: "Ver Perfumes",
      btnCat: "perfumes"
    },
    {
      id: "h003",
      tipo: "video",
      src: "",
      etiqueta: "Exclusividad",
      titulo: "Lujo que se <em>Siente</em>",
      descripcion: "Los mejores relojes de alta gama en un solo lugar. Autenticidad garantizada.",
      btnTexto: "Explorar Todo",
      btnCat: ""
    },
    {
      id: "h004",
      tipo: "video",
      src: "",
      etiqueta: "Lo mejor de las marcas",
      titulo: "Rolex · Omega · Seiko<br><em>Citizen · Tissot</em>",
      descripcion: "Catálogo oficial de relojes de alta gama.",
      btnTexto: "Ver Catálogo",
      btnCat: ""
    }
  ]
};

