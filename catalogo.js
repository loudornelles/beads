const glassStarUrl = 'https://onelink.shein.com/64/6bd6jwzb6wea?ismg_ol=AtCvvhKujEu_01_KOC-C';
const jumpRingsUrl = 'https://onelink.shein.com/64/6bd6soo9hif1?ismg_ol=0M0MtMDp1Ty_01_KOC-C';
const oceanKit = {
  family: 'Oceano',
  estimated: true,
  pack: 'Kit Oceano com 100 peças de resina em formatos variados. Confira a composição do pacote.',
  shopUrl: 'https://onelink.shein.com/65/6c2yoc7vftwa?ismg_ol=5d8eolhkbPy_01_KOC-C',
};

// A argola ocupa uma posição no fio. As contas da haste ficam em children.
export const EXTENDER = { id: 'extender', name: 'Extensor', width: 6, height: 6, color: '#B6BCC5', estimated: true };

// Se dois links levam ao mesmo anúncio, shopUrl vai no catálogo e listUrl na lista de montagem.
// Modelos disponíveis na bancada. Cada id identifica uma peça nos rascunhos.
// width é a largura ao longo do fio. height é a altura transversal. Ambas em mm.
// Use shape para reaproveitar o desenho de outro modelo, por exemplo shape: "pearl".
export const CATALOG = [
  {
    id: 'pearl', name: 'Pérola', family: 'Clássicas',
    width: 8, height: 8, color: '#F3E6D1',
    pack: 'Pérolas de ABS marfim com furo reto, de 4 a 16 mm. Para este modelo, escolha 8 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yej1c4e22?ismg_ol=26ixH0ppFl6_01_KOC-C',
  },
  {
    id: 'strawberry', name: 'Morango', family: 'Figurativas',
    width: 12, height: 14, color: '#E96576',
    pack: '10 ou 15 morangos de acrílico com furo reto.',
    shopUrl: 'https://onelink.shein.com/65/6c2yh7pun2vb?ismg_ol=LPs6utF2E5f_01_KOC-C',
  },
  {
    id: 'crystal', name: 'Cristal', family: 'Cristais',
    width: 8, height: 9, color: '#B497D7',
    pack: '60 cristais violetas facetados de 8 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yjil5j027?ismg_ol=8iCNUb09QFo_01_KOC-C',
  },
  {
    id: 'spacer', name: 'Entremeio', family: 'Metálicas',
    width: 5, height: 8, color: '#D6A752',
    pack: '100 entremeios redondos dourados com strass branco.',
    shopUrl: 'https://onelink.shein.com/65/6c2yn4t6zbq3?ismg_ol=2rUCMunDFBA_01_KOC-C',
  },
  {
    id: 'flower', name: 'Flor', family: 'Figurativas',
    width: 10, height: 10, color: '#EFA8BE',
    pack: '30 flores de cerejeira em rosa-claro.',
    shopUrl: 'https://onelink.shein.com/65/6c2ylnjcx53j?ismg_ol=LBNvRfpgcJj_01_KOC-C',
  },
  {
    id: 'round', name: 'Miçanga redonda', family: 'Clássicas',
    width: 6, height: 6, color: '#8FC4DC',
    pack: '50 a 600 miçangas de ABS transparente, de 6 a 12 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yka7ky5ht?ismg_ol=HmzyPl9fBPn_01_KOC-C',
  },
  {
    id: 'heart', name: 'Coração', family: 'Figurativas',
    width: 11, height: 10, color: '#E67796',
    pack: '50 corações de acrílico com degradê e furo lateral.',
    shopUrl: 'https://onelink.shein.com/65/6c2yi78eo2fj?ismg_ol=0DYZWunn5qc_01_KOC-C',
  },
  {
    id: 'oval', name: 'Oliva', family: 'Clássicas',
    width: 10, height: 7, color: '#ACBE85',
    pack: '50 ou 100 pérolas ovais de ABS. Opções de 6 × 10 e 8 × 11 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yngndmyc8?ismg_ol=Lgh947ASNjZ_01_KOC-C',
  },
  {
    id: 'daisy', name: 'Margarida', family: 'Figurativas',
    width: 12, height: 12, color: '#F9F0DD',
    pack: '50 ou 100 contas de argila polimérica. Escolha a opção de margaridas brancas.',
    shopUrl: 'https://onelink.shein.com/65/6c2ymd6r88jr?ismg_ol=K83gZF513fO_01_KOC-C',
  },
  {
    id: 'cube', name: 'Cubo', family: 'Clássicas',
    width: 7, height: 7, color: '#D7B283', estimated: true,
    pack: 'Cubos de vidro de 2, 3, 4, 6 ou 8 mm. Ajuste a largura ao tamanho escolhido.',
    shopUrl: 'https://onelink.shein.com/65/6c2ymqzz6xx5?ismg_ol=0iLhg8ukq91_01_KOC-C',
  },
  {
    id: 'drop', name: 'Gota', family: 'Clássicas',
    width: 8, height: 12, color: '#84BEBB', estimated: true,
    pack: '60 gotas azuis de 9 × 14 mm. Ajuste a largura para 9 mm para simular esta opção.',
    shopUrl: 'https://onelink.shein.com/65/6c2ynyeno5dl?ismg_ol=5sF9SNZNXse_01_KOC-C',
  },
  {
    id: 'seed', name: 'Miçanguinha', family: 'Clássicas',
    width: 3, height: 3, color: '#EBA88B',
    pack: '900 miçanguinhas de 3 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yjwed766i?ismg_ol=Ieg65ToAfly_01_KOC-C',
  },

  // estimated identifica medidas aproximadas. anchor é a posição do fio na altura da arte (0 = topo).
  {
    id: 'glass-drop', name: 'Gota de cristal', shape: 'facetedDrop', family: 'Cristais',
    width: 12, height: 8, color: '#79BED4', estimated: true,
    pack: '50 gotas de vidro',
    shopUrl: 'https://onelink.shein.com/64/6bd6f7ao0ft3?ismg_ol=3uS0JEyjTit_01_KOC-C',
  },
  {
    id: 'glass-leaf', name: 'Folha de vidro', shape: 'leaf', family: 'Figurativas',
    width: 11, height: 18, color: '#94BC82', anchor: 0.15,
    pack: '50 folhas de 11 × 18 mm em cores variadas',
    shopUrl: 'https://onelink.shein.com/65/6c2ytvhznr45?ismg_ol=KcxYspr4E1v_01_KOC-C',
    listUrl: 'https://onelink.shein.com/64/6bd6ilmkhkx1?ismg_ol=71OIV4waPoG_01_KOC-C',
  },
  {
    id: 'plum-blossom', name: 'Flor de ameixeira', shape: 'blossom', family: 'Figurativas',
    width: 10, height: 10, color: '#F0ABB8', estimated: true,
    pack: '100 flores de acrílico em cores variadas',
    shopUrl: 'https://onelink.shein.com/65/6c2yuh7c2of1?ismg_ol=45z0EvnSdtX_01_KOC-C',
    listUrl: 'https://onelink.shein.com/64/6bd6jf80q911?ismg_ol=BWxIXkcqjy4_01_KOC-C',
  },
  {
    id: 'glass-star-8', name: 'Estrela de vidro', shape: 'glassStar', family: 'Cristais',
    width: 8, height: 8, color: '#9ABEDA',
    pack: '50 estrelas de vidro de 8 ou 10 mm',
    shopUrl: glassStarUrl,
  },
  {
    id: 'glass-star-10', name: 'Estrela de vidro', shape: 'glassStar', family: 'Cristais',
    width: 10, height: 10, color: '#E6A2AD',
    pack: '50 estrelas de vidro de 8 ou 10 mm',
    shopUrl: glassStarUrl,
  },
  {
    id: 'resin-fruit', name: 'Frutas de resina', shape: 'apple', family: 'Pingentes',
    width: 14, height: 16, color: '#EC5457', estimated: true, anchor: 0.1,
    pack: 'Mix aleatório de 8 ou 16 frutas. A maçã é um exemplo.',
    shopUrl: 'https://onelink.shein.com/64/6bd6kmmpnm0f?ismg_ol=H9EKSelkO5z_01_KOC-C',
  },
  {
    id: 'floral-spacer', name: 'Flor espaçadora', shape: 'floralSpacer', family: 'Figurativas',
    width: 7, height: 7, color: '#A996D7', estimated: true,
    pack: '50 ou 300 espaçadores florais',
    shopUrl: 'https://onelink.shein.com/64/6bd6l6d0c07r?ismg_ol=7l9OEzkmLkj_01_KOC-C',
  },
  {
    id: 'strawberry-cut', name: 'Cristal morango', shape: 'berryCut', family: 'Cristais',
    width: 8, height: 8, color: '#B3A2DB',
    pack: '95 cristais de 8 mm com lapidação morango',
    shopUrl: 'https://onelink.shein.com/64/6bd6lo4b2hit?ismg_ol=8OmczpXwNlh_01_KOC-C',
    // O segundo link da afiliada leva ao mesmo anúncio. É usado na lista de materiais.
    listUrl: 'https://onelink.shein.com/64/6bd6m5vl2za0?ismg_ol=GIZ4Orl2Vwd_01_KOC-C',
  },
  {
    id: 'glitter-butterfly', name: 'Borboleta com glitter', shape: 'butterfly', family: 'Figurativas',
    width: 14, height: 11, color: '#E490B7', estimated: true,
    pack: '30 borboletas de acrílico em cores variadas',
    shopUrl: 'https://onelink.shein.com/64/6bd6mlnt9fkz?ismg_ol=JQzk8YsI61n_01_KOC-C',
  },
  {
    id: 'glass-raspberry', name: 'Framboesa de vidro', shape: 'raspberry', family: 'Figurativas',
    width: 12, height: 12, color: '#D23856', estimated: true,
    pack: '2, 5 ou 10 framboesas de aproximadamente 12 mm',
    shopUrl: 'https://onelink.shein.com/64/6bd6n1g2m0wd?ismg_ol=B6B6W2aREBS_01_KOC-C',
  },
  {
    id: 'iridescent-drop', name: 'Gota iridescente', shape: 'auroraDrop', family: 'Pingentes',
    width: 8, height: 12, color: '#ADD3E4', estimated: true, anchor: 0.16, eyelet: true,
    pack: '30 gotas planas com reflexos azuis e lilás',
    shopUrl: 'https://onelink.shein.com/64/6bd6nda9sm84?ismg_ol=6iGTXr2OCY5_01_KOC-C',
  },
  {
    id: 'iridescent-leaf', name: 'Folha furta-cor', shape: 'fanLeaf', family: 'Pingentes',
    width: 12, height: 13, color: '#DDD5ED', estimated: true, anchor: 0.12, eyelet: true,
    pack: '50 pingentes de folha com brilho iridescente',
    shopUrl: 'https://onelink.shein.com/64/6bd6nt2hqn17?ismg_ol=LuM4kPRwklb_01_KOC-C',
  },
  {
    id: 'gold-trim', name: 'Acrílico com dourado', shape: 'filigree', family: 'Figurativas',
    width: 11, height: 9, color: '#DA9A9B', estimated: true,
    pack: 'Mix de 40 g com formas variadas. A oval é um exemplo.',
    shopUrl: 'https://onelink.shein.com/64/6bd6oatrr4va?ismg_ol=CoRxSWqeWM2_01_KOC-C',
  },
  {
    id: 'pink-glass', name: 'Vidro rosa', shape: 'round', family: 'Clássicas',
    width: 8, height: 8, color: '#F4B4CC', estimated: true,
    pack: '100 contas de vidro rosa em opções de tamanho',
    shopUrl: 'https://onelink.shein.com/64/6bd6oomzjipw?ismg_ol=IlhMajb5Av4_01_KOC-C',
  },
  {
    id: 'aurora-glass', name: 'Rondela de cristal', shape: 'rondelle', family: 'Cristais',
    width: 5, height: 7, color: '#DBCEC1', estimated: true,
    pack: 'Fio de contas de vidro facetadas',
    shopUrl: 'https://onelink.shein.com/64/6bd6p4f8fyg1?ismg_ol=FieM9ioWMUL_01_KOC-C',
  },
  {
    id: 'rice-pearl', name: 'Pérola de arroz', shape: 'ricePearl', family: 'Clássicas',
    width: 7, height: 5, color: '#F4E7D3', estimated: true,
    pack: '200 pérolas irregulares',
    shopUrl: 'https://onelink.shein.com/64/6bd6pk7hceb9?ismg_ol=5RZwyEQyxQ7_01_KOC-C',
  },
  {
    id: 'lemon-charm', name: 'Limão com strass', shape: 'lemon', family: 'Pingentes',
    width: 12, height: 18, color: '#F6D533', estimated: true, anchor: 0.1,
    pack: 'Pingentes de limão com flor e folha',
    shopUrl: 'https://onelink.shein.com/64/6bd6q1ys2vj5?ismg_ol=KUTr1SIKuJa_01_KOC-C',
  },
  {
    id: 'acrylic-star', name: 'Estrela de acrílico', shape: 'acrylicStar', family: 'Figurativas',
    width: 12, height: 12, color: '#B7A0ED',
    pack: '30, 50 ou 100 estrelas com furo horizontal de passagem',
    shopUrl: 'https://onelink.shein.com/64/6bd6qdsyr7gh?ismg_ol=4SJNQmmREAX_01_KOC-C',
  },
  {
    id: 'gold-flakes', name: 'Vidro com folha de ouro', shape: 'goldFlakes', family: 'Cristais',
    width: 8, height: 8, color: '#7CC2CD', estimated: true,
    pack: '50 contas de vidro craquelado com folha de ouro',
    shopUrl: 'https://onelink.shein.com/64/6bd6qtl6xnrq?ismg_ol=0kwSOJm0yY7_01_KOC-C',
  },
  {
    id: 'assorted-pearl', name: 'Pérola colorida', shape: 'pearl', family: 'Clássicas',
    width: 6, height: 6, color: '#70BDCA',
    pack: 'Kit de 1.500 pérolas de 6 mm em cores sortidas',
    shopUrl: 'https://onelink.shein.com/64/6bd6rbcgy5gf?ismg_ol=21Nt6vg5LUA_01_KOC-C',
  },
  {
    id: 'steel-star', name: 'Estrela de aço', shape: 'steelStar', family: 'Pingentes',
    width: 8, height: 10, color: '#B9BBC1', estimated: true, anchor: 0.11,
    pack: '60 pingentes de estrela de aço inox',
    shopUrl: 'https://onelink.shein.com/64/6bd6rr4pulbn?ismg_ol=JuBsDMPYHfB_01_KOC-C',
  },
  // Peças da gargantilha Louise. As medidas das fotos são aproximadas.
  {
    id: 'pink-sphere', name: 'Esfera de vidro', shape: 'glassSphere', family: 'Cristais',
    width: 5, height: 5, color: '#DB99C5', estimated: true,
    pack: '100 ou 1.000 contas redondas de vidro de 6 mm com efeito jade.',
    shopUrl: 'https://onelink.shein.com/65/6c2ykpzu0wut?ismg_ol=Ll3BSLXR7uD_01_KOC-C',
  },
  {
    id: 'bell-flower', name: 'Campânula', shape: 'bellFlower', family: 'Pingentes',
    width: 10, height: 8, color: '#D8A8E5', estimated: true, anchor: .08,
    pack: '50 flores de acrílico em formato de sino, de 7 × 11 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yl7r3v33q?ismg_ol=2sLmYnt7PHH_01_KOC-C',
  },
  {
    id: 'tiny-leaf', name: 'Folhinha', shape: 'tinyLeaf', family: 'Pingentes',
    width: 5, height: 8, color: '#BCB65C', estimated: true, anchor: .08,
    pack: '200 mini folhas com furo. Confira a opção de cores sortidas.',
    shopUrl: 'https://onelink.shein.com/65/6c2ylzdjlgyz?ismg_ol=1hwq1jjgekL_01_KOC-C',
  },
  {
    id: 'eye-link', name: 'Elo pequeno', shape: 'extender', family: 'Metálicas',
    width: 2, height: 2.5, color: '#B6BCC5', estimated: true,
    pack: 'Kit de argolas abertas de aço inox. Confira o diâmetro do menor elo.',
    shopUrl: jumpRingsUrl,
  },
  {
    id: 'jump-link', name: 'Argola', shape: 'extender', family: 'Metálicas',
    width: 5, height: 5, color: '#B6BCC5', estimated: true,
    pack: 'Kit de argolas abertas de aço inox. Confira os diâmetros disponíveis.',
    shopUrl: jumpRingsUrl,
  },
  {
    id: 'link-pair', name: 'Elo duplo', shape: 'linkPair', family: 'Metálicas',
    width: 5, height: 3, color: '#B6BCC5', estimated: true,
    pack: 'Use duas argolas abertas de aço inox para montar cada elo duplo. Confira o diâmetro.',
    shopUrl: jumpRingsUrl,
  },
  {
    id: 'clasp', name: 'Fecho lagosta', shape: 'clasp', family: 'Metálicas',
    width: 10, height: 5, color: '#B6BCC5', estimated: true,
    pack: '20, 30 ou 50 fechos lagosta. Confira o tamanho da opção escolhida.',
    shopUrl: 'https://onelink.shein.com/65/6c2yhrg5t175?ismg_ol=C3w9VTGCiO2_01_KOC-C',
  },
  // Vidros da Emily. As medidas foram estimadas a partir da foto.
  {
    id: 'glass-heart', name: 'Coração de vidro', shape: 'glassHeart', family: 'Cristais',
    width: 9, height: 8, color: '#75BEC6', estimated: true,
    pack: 'Kit de 210 peças de vidro com corações, estrelas e miçangas.',
    shopUrl: 'https://onelink.shein.com/65/6c2yin0nlwrr?ismg_ol=4Z90VxlXdka_01_KOC-C',
  },
  {
    id: 'prism-ball', name: 'Cristal furta-cor', shape: 'prismBall', family: 'Cristais',
    width: 9, height: 9, color: '#D8D3E9', estimated: true,
    pack: '100 a 1.000 cristais facetados de 8 mm com acabamento furta-cor.',
    shopUrl: 'https://onelink.shein.com/65/6c2yj0tvcw30?ismg_ol=JXD41sQbyYy_01_KOC-C',
  },

  {
    id: 'aurora-strawberry', name: 'Morango furta-cor', shape: 'auroraStrawberry', family: 'Pingentes',
    width: 17, height: 22, color: '#F2ABBD', estimated: true, anchor: .11, eyelet: true,
    pack: 'Pingente translúcido com folhas douradas. Medidas estimadas pela foto da Lauren.',
    shopUrl: 'https://onelink.shein.com/65/6cpn3ekq5wye?ismg_ol=7d3L8IighLe_01_KOC-C',
  },
  {
    id: 'marbled-heart', name: 'Coração mesclado', shape: 'marbledHeart', family: 'Figurativas',
    width: 11, height: 10, color: '#D9497E', estimated: true,
    pack: '20 corações de acrílico com efeito marmorizado e furo reto.',
    shopUrl: 'https://onelink.shein.com/65/6c2yoo224v0p?ismg_ol=CfC7BDRKOp5_01_KOC-C',
  },
  {
    id: 'cherries', name: 'Cerejas', family: 'Pingentes',
    width: 14, height: 12, color: '#E61B36', estimated: true, anchor: 0.11,
    pack: '10 pingentes. A foto mostra duas cerejas, mas o título diz “maçã”. Confira a opção no anúncio.',
    shopUrl: 'https://onelink.shein.com/65/6c2yozw8o9w9?ismg_ol=5Zd7ZA2fluS_01_KOC-C',
  },
  {
    id: 'glass-clover', name: 'Trevo de vidro', shape: 'glassClover', family: 'Cristais',
    width: 10, height: 10, color: '#65B760', estimated: true,
    pack: '30 trevos de vidro em tons variados. O anúncio informa 5 × 10 mm. A prévia considera 10 mm de diâmetro.',
    shopUrl: 'https://onelink.shein.com/65/6c2ypdpglkqz?ismg_ol=JObCZWDLRIB_01_KOC-C',
  },
  {
    id: 'jewel-flower', name: 'Flor com strass', shape: 'jewelFlower', family: 'Figurativas',
    width: 15, height: 15, color: '#F6E7C4',
    pack: '20, 50 ou 100 apliques de resina de 15 mm com strass verde. O anúncio não confirma furo para o fio.',
    shopUrl: 'https://onelink.shein.com/65/6c2ypthphbah?ismg_ol=5QjLbaYQpIu_01_KOC-C',
  },
  {
    id: 'red-apple', name: 'Maçã vermelha', shape: 'redApple', family: 'Pingentes',
    width: 12, height: 14, color: '#CB2444', estimated: true, anchor: 0.11,
    pack: '10 pingentes de maçã vermelha translúcida com folha verde.',
    shopUrl: 'https://onelink.shein.com/65/6c2yq5bw6cfj?ismg_ol=9fOdlU2bSBG_01_KOC-C',
  },
  {
    id: 'maple-leaf', name: 'Folha de bordo', shape: 'mapleLeaf', family: 'Pingentes',
    width: 15, height: 16, color: '#F38243', anchor: 0.11,
    pack: '30 a 100 folhas de bordo de vidro de 15 × 16 mm.',
    shopUrl: 'https://onelink.shein.com/65/6c2yql452s78?ismg_ol=7ubdzzhvqT9_01_KOC-C',
  },
  {
    id: 'mushroom', name: 'Cogumelo', family: 'Figurativas',
    width: 10, height: 11, color: '#E33848', estimated: true,
    pack: '10 ou 20 cogumelos vermelhos iridescentes.',
    shopUrl: 'https://onelink.shein.com/65/6c2yr0wdz80d?ismg_ol=6OTWQWRgWjv_01_KOC-C',
  },
  {
    id: 'acrylic-leaf', name: 'Folha de acrílico', shape: 'acrylicLeaf', family: 'Pingentes',
    width: 12, height: 12, color: '#75B982', estimated: true, anchor: 0.15,
    pack: '50 ou 100 pingentes de folha verde translúcida de acrílico.',
    shopUrl: 'https://onelink.shein.com/65/6c2yreplmosn?ismg_ol=3lF382glfsh_01_KOC-C',
  },
  {
    id: 'mini-leaf', name: 'Folhinha verde', shape: 'miniLeaf', family: 'Pingentes',
    width: 6, height: 9, color: '#88BF35', estimated: true, anchor: 0.11,
    pack: '200 mini pingentes de folha verde translúcida.',
    shopUrl: 'https://onelink.shein.com/65/6c2yrqjsf8d5?ismg_ol=IIejO8vODva_01_KOC-C',
  },
  {
    id: 'clear-butterfly', name: 'Borboleta cristalina', shape: 'clearButterfly', family: 'Figurativas',
    width: 16, height: 13, color: '#C694DD', estimated: true,
    pack: '20 borboletas translúcidas em cores variadas.',
    shopUrl: 'https://onelink.shein.com/65/6c2ys4d03ehk?ismg_ol=7Et8ydIJp6N_01_KOC-C',
    listUrl: 'https://onelink.shein.com/65/6c2ysi680011?ismg_ol=02p3dXqHRrP_01_KOC-C',
  },
  {
    id: 'cup-flower', name: 'Flor em taça', shape: 'cupFlower', family: 'Figurativas',
    width: 10, height: 10, color: '#74AE60', estimated: true,
    pack: '200 flores de acrílico transparente com furo central.',
    shopUrl: 'https://onelink.shein.com/65/6c2ysu0ek46u?ismg_ol=0XWc5dVTIAU_01_KOC-C',
  },
  { ...oceanKit, id: 'shell', name: 'Concha',
    width: 13, height: 12, color: '#F4CCB5', anchor: 0.18 },
  { ...oceanKit, id: 'starfish', name: 'Estrela-do-mar',
    width: 16, height: 16, color: '#ECC38A', anchor: 0.2 },
  { ...oceanKit, id: 'seahorse', name: 'Cavalo-marinho',
    width: 10, height: 23, color: '#90C9D2', anchor: 0.16 },
  { ...oceanKit, id: 'mermaid-tail', name: 'Cauda de sereia', shape: 'mermaidTail',
    width: 16, height: 15, color: '#9AD9D2', anchor: 0.1 },
  { ...oceanKit, id: 'sea-turtle', name: 'Tartaruga', shape: 'seaTurtle',
    width: 14, height: 19, color: '#A3D4B9', anchor: 0.12 },
  { ...oceanKit, id: 'conch', name: 'Búzio',
    width: 11, height: 18, color: '#DCBCD7', anchor: 0.18 },
  // Pingentes da Márcia. Medidas estimadas pela foto, ajustáveis no editor.
  {
    id: 'floral-heart', name: 'Coração floral', shape: 'floralHeart', family: 'Pingentes',
    width: 19, height: 19, color: '#A8C5B2', estimated: true, anchor: .1, eyelet: true,
  },
  {
    id: 'gilded-leaf', name: 'Folha com dourado', shape: 'gildedLeaf', family: 'Pingentes',
    width: 13, height: 11, color: '#EDDB93', estimated: true, anchor: .1, eyelet: true,
  },
  {
    id: 'gilded-rose', name: 'Rosa com dourado', shape: 'gildedRose', family: 'Pingentes',
    width: 10, height: 10, color: '#ADCBBA', estimated: true, anchor: .1, eyelet: true,
  },
  {
    id: 'twin-leaves', name: 'Folhinhas duplas', shape: 'twinLeaves', family: 'Pingentes',
    width: 10, height: 8, color: '#CCD672', estimated: true, anchor: .1, eyelet: true,
  },
];

// As ferragens são materiais de montagem. Não ocupam posições na sequência.
export const ACCESSORIES = [
  {
    id: 'eye-pins', name: 'Alfinetes com elo', shape: 'eyePins', family: 'Acessórios',
    color: '#C3C4C6',
    pack: '100 alfinetes de aço inox com elo',
    shopUrl: 'https://onelink.shein.com/64/6bd6sav1p4k7?ismg_ol=Ce8hyX6kcds_01_KOC-C',
  },
  {
    id: 'jump-rings', name: 'Argolas abertas', shape: 'jumpRings', family: 'Acessórios',
    color: '#B7B7BD',
    pack: 'Kit de 200 ou 1.230 argolas de aço inox',
    shopUrl: jumpRingsUrl,
  },
];
