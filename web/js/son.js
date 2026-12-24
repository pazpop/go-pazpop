/* Le clac d'une pierre, synthétisé : un souffle bref et filtré. */
import { garde, sauvegarde } from "./sauvegarde.js";
import { $ } from "./panneau.js";

const DUREE = 0.06; // secondes
let audio = null;

// `prise` : un clac plus grave, quand le coup capture.
export function clac(prise = false) {
  if (!sauvegarde.son) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const taille = (audio.sampleRate * DUREE) | 0;
  const tampon = audio.createBuffer(1, taille, audio.sampleRate);
  const onde = tampon.getChannelData(0);
  for (let i = 0; i < taille; i++) onde[i] = (Math.random() * 2 - 1) * Math.exp((-i / taille) * 9);

  const source = audio.createBufferSource();
  source.buffer = tampon;
  const filtre = audio.createBiquadFilter();
  filtre.type = "bandpass";
  filtre.frequency.value = prise ? 900 : 1900;
  filtre.Q.value = 2.2;
  source.connect(filtre).connect(audio.destination);
  source.start();
}

export function boutonSon() {
  const affiche = () => $("son").setAttribute("aria-pressed", sauvegarde.son);
  $("son").onclick = () => {
    sauvegarde.son = !sauvegarde.son;
    garde();
    affiche();
    clac();
  };
  affiche();
}
