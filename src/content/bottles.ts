import type { StaticImageData } from "next/image";
import ace from "@/assets/bottles/ace-of-spades.webp";
import dom from "@/assets/bottles/dom-perignon.webp";
import moet from "@/assets/bottles/moet-imperial.webp";
import rose from "@/assets/bottles/moet-rose.webp";
import veuve from "@/assets/bottles/veuve-clicquot.webp";

// Photo de chaque champagne (clé = id dans MENU). « scene » = photo plein cadre, sinon bouteille détourée.
export const PHOTOS: Record<string, { img: StaticImageData; scene?: boolean }> = {
  "moet-imperial": { img: moet },
  "veuve-clicquot": { img: veuve },
  "moet-rose": { img: rose, scene: true },
  "dom-perignon": { img: dom },
  "ace-of-spades": { img: ace },
};

// Licences libres : le nom de l'auteur doit rester affiché (page Legal notice).
export const PHOTO_CREDITS = [
  { what: "Opening photo, Moët & Chandon", by: "Andreas Levers", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Mo%C3%ABt_et_Chandon.jpg" },
  { what: "Moët & Chandon Impérial", by: "Dominic Lockyer", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Mo%C3%ABt_%26_Chandon_Brut_Imp%C3%A9rial_bottle_(Fareham_Wine).jpg" },
  { what: "Veuve Clicquot", by: "Renzo Grosso", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Veuve_Clicquot_-_bottle.jpg" },
  { what: "Moët & Chandon Rosé Impérial", by: "cyclonebill", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Flickr_-_cyclonebill_-_Ros%C3%A9.jpg" },
  { what: "Dom Pérignon", by: "Hayden Soloviev", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Dom_P%C3%A9rignon_Champagne_2012.jpg" },
  { what: "Armand de Brignac", by: "Wallytraud", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Armand_de_Brignac.jpg" },
];
