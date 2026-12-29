import { t } from './i18n.js';

const families = {
  Todas: 'All',
  Clássicas: 'Classics',
  Figurativas: 'Shapes',
  Cristais: 'Crystals',
  Metálicas: 'Metal',
  Pingentes: 'Charms',
  Oceano: 'Ocean',
  Acessórios: 'Accessories',
};

const glassStar = ['Glass star', '50 glass stars in 8 or 10 mm.'];
const oceanKit = 'Ocean kit with 100 resin beads in assorted shapes. Check the listing for the mix of shapes included.';
const marciaCharms = 'The floral heart, gold-trimmed leaf and rose from Márcia share the same listing.';

// Cada id de catalogo.js corresponde a [nome, descrição do pacote].
const pieces = {
  pearl: ['Pearl', 'Ivory ABS pearls with straight holes, from 4 to 16 mm. Choose 8 mm for this design.'],
  strawberry: ['Strawberry', '10 or 15 acrylic strawberries with straight holes.'],
  'aurora-strawberry': ['Iridescent strawberry', 'Translucent charm with gold-tone leaves. Dimensions estimated from the Lauren photo.'],
  'floral-heart': ['Floral heart', marciaCharms],
  'gilded-leaf': ['Gold-trimmed leaf', marciaCharms],
  'gilded-rose': ['Gold-trimmed rose', marciaCharms],
  crystal: ['Crystal', '60 faceted violet crystals, 8 mm each.'],
  spacer: ['Spacer', '100 round gold-tone spacers with white rhinestones.'],
  flower: ['Flower', '30 light pink cherry blossoms.'],
  round: ['Round bead', '50 to 600 clear ABS beads, from 6 to 12 mm.'],
  heart: ['Heart', '50 acrylic hearts with a color gradient and side holes.'],
  oval: ['Oval bead', '50 or 100 oval ABS pearls. Choose 6 × 10 or 8 × 11 mm.'],
  daisy: ['Daisy', '50 or 100 polymer clay beads. Choose the white daisies.'],
  cube: ['Cube', 'Glass cubes in 2, 3, 4, 6 or 8 mm. Set the width to match your chosen size.'],
  drop: ['Teardrop', '60 blue teardrops, 9 × 14 mm each. Set the width to 9 mm to preview this size.'],
  seed: ['Seed bead', '900 seed beads, 3 mm each.'],
  'glass-drop': ['Crystal drop', '50 glass teardrops.'],
  'glass-leaf': ['Glass leaf', '50 glass leaves in assorted colors, 11 × 18 mm each.'],
  'plum-blossom': ['Plum blossom', '100 acrylic flowers in assorted colors.'],
  'glass-star-8': glassStar,
  'glass-star-10': glassStar,
  'resin-fruit': ['Resin fruit', 'A random mix of 8 or 16 fruits. The apple is an example.'],
  'floral-spacer': ['Flower spacer', '50 or 300 flower spacers.'],
  'strawberry-cut': ['Strawberry cut', '95 strawberry-cut crystals, 8 mm each.'],
  'glitter-butterfly': ['Glitter butterfly', '30 acrylic butterflies in assorted colors.'],
  'glass-raspberry': ['Glass raspberry', '2, 5 or 10 raspberries, about 12 mm each.'],
  'iridescent-drop': ['Iridescent drop', '30 flat teardrops with a blue and lilac shimmer.'],
  'iridescent-leaf': ['Iridescent leaf', '50 iridescent leaf charms.'],
  'gold-trim': ['Gold trim', '40 g of gold-trimmed acrylic beads in assorted shapes. The oval is an example.'],
  'pink-glass': ['Pink glass', '100 pink glass beads. Choose a size in the listing.'],
  'aurora-glass': ['Crystal rondelle', 'One strand of faceted glass beads.'],
  'rice-pearl': ['Rice pearl', '200 irregularly shaped pearls.'],
  'lemon-charm': ['Jeweled lemon', 'Lemon charms with a flower and leaf.'],
  'acrylic-star': ['Acrylic star', '30, 50 or 100 stars with horizontal holes.'],
  'gold-flakes': ['Gold leaf glass', '50 crackle glass beads with gold leaf.'],
  'assorted-pearl': ['Colored pearl', 'A kit of 1,500 pearls in assorted colors, 6 mm each.'],
  'steel-star': ['Steel star', '60 stainless steel star charms.'],
  'pink-sphere': ['Glass sphere', '100 or 1,000 round glass beads with a jade finish, 6 mm each.'],
  'bell-flower': ['Bellflower', '50 bell-shaped acrylic flowers, 7 × 11 mm each.'],
  'tiny-leaf': ['Tiny leaf', '200 tiny leaves with holes. Look for the assorted colors option.'],
  'eye-link': ['Small link', 'Stainless steel jump ring kit. Check the diameter of the smallest ring.'],
  'jump-link': ['Jump ring', 'Stainless steel jump ring kit. Check the available diameters.'],
  'link-pair': ['Double link', 'Use two stainless steel jump rings for each double link. Check the ring diameter.'],
  clasp: ['Lobster clasp', '20, 30 or 50 lobster clasps. Check the size you select.'],
  'glass-heart': ['Glass heart', 'A 210-piece glass bead kit with hearts, stars and seed beads.'],
  'prism-ball': ['Iridescent crystal', '100 to 1,000 faceted crystals with an iridescent finish, 8 mm each.'],
  'marbled-heart': ['Marbled heart', '20 marbled acrylic hearts with straight holes.'],
  cherries: ['Cherries', '10 charms. The photo shows two cherries, but the title says “apple”. Check the option in the listing.'],
  'glass-clover': ['Glass clover', '30 glass clovers in assorted shades. The listing gives 5 × 10 mm. The preview uses a 10 mm diameter.'],
  'jewel-flower': ['Jeweled flower', '20, 50 or 100 resin appliqués with green rhinestones, 15 mm each. The listing does not confirm whether they have holes for stringing.'],
  'red-apple': ['Red apple', '10 translucent red apple charms with a green leaf.'],
  'maple-leaf': ['Maple leaf', '30 to 100 glass maple leaves, 15 × 16 mm each.'],
  mushroom: ['Mushroom', '10 or 20 iridescent red mushrooms.'],
  'acrylic-leaf': ['Acrylic leaf', '50 or 100 translucent green acrylic leaf charms.'],
  'mini-leaf': ['Mini green leaf', '200 tiny translucent green leaf charms.'],
  'clear-butterfly': ['Clear butterfly', '20 translucent butterflies in assorted colors.'],
  'cup-flower': ['Cup flower', '200 clear acrylic flowers with a center hole.'],
  shell: ['Seashell', oceanKit],
  starfish: ['Starfish', oceanKit],
  seahorse: ['Seahorse', oceanKit],
  'mermaid-tail': ['Mermaid tail', oceanKit],
  'sea-turtle': ['Sea turtle', oceanKit],
  conch: ['Conch', oceanKit],
  'eye-pins': ['Eye pins', '100 stainless steel eye pins.'],
  'jump-rings': ['Jump rings', 'A kit of 200 or 1,230 stainless steel jump rings.'],
  extender: ['Dangle'],
};

export function nameOf(model) {
  return t(model.name, pieces[model.id]?.[0] ?? model.name);
}

export function packOf(model) {
  return t(model.pack, pieces[model.id]?.[1] ?? model.pack);
}

export function familyName(family) {
  return t(family, families[family] ?? family);
}
