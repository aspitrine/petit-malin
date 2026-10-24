import type { Difficulty } from '@/features/exercises/domain/types';
import { spokenSentence, type WordChoiceItem } from '@/features/exercises/domain/wordChoice';
import { BLANK } from '@/shared/lib/text';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const items =
  (level: Difficulty, spoken = (caption: string): string => spokenSentence(caption)) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({
      level,
      caption,
      answer,
      choices: [answer, ...traps],
      spoken: spoken(caption),
    }));

export const AFFIX_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'Trouve le contraire avec un préfixe.',
  2: 'Que veut dire ce mot ?',
  3: 'Trouve le nom du métier.',
  4: 'Complète avec le bon mot.',
  5: 'Que veut dire ce mot ?',
};

/** "possible → ___" is read "possible". */
const word = (caption: string): string => caption.replace(` → ${BLANK}`, '');

/** Prefixes that say "not" (in-, im-, il-, ir-, dé-, mé-, mal-), then re-/pré-/sur-, suffixes, then guessing. */
export const AFFIX_WORDS: readonly WordChoiceItem[] = [
  ...items(1, word)(
    [`possible → ${BLANK}`, 'impossible', 'inpossible', 'dépossible'],
    [`poli → ${BLANK}`, 'impoli', 'inpoli', 'mépoli'],
    [`content → ${BLANK}`, 'mécontent', 'incontent', 'décontent'],
    [`lisible → ${BLANK}`, 'illisible', 'inlisible', 'délisible'],
    [`régulier → ${BLANK}`, 'irrégulier', 'inrégulier', 'dérégulier'],
    [`faire → ${BLANK}`, 'défaire', 'infaire', 'méfaire'],
    [`connu → ${BLANK}`, 'inconnu', 'déconnu', 'imconnu'],
    [`patient → ${BLANK}`, 'impatient', 'inpatient', 'dépatient'],
    [`visible → ${BLANK}`, 'invisible', 'imvisible', 'dévisible'],
    [`coller → ${BLANK}`, 'décoller', 'incoller', 'mécoller'],
    [`heureux → ${BLANK}`, 'malheureux', 'inheureux', 'déheureux'],
    [`honnête → ${BLANK}`, 'malhonnête', 'inhonnête', 'déhonnête'],
    [`obéir → ${BLANK}`, 'désobéir', 'inobéir', 'mésobéir'],
    [`légal → ${BLANK}`, 'illégal', 'inlégal', 'délégal'],
  ),
  ...items(2)(
    ['refaire', 'faire encore', 'ne pas faire', 'faire avant'],
    ['relire', 'lire encore', 'ne pas lire', 'lire avant'],
    ['prévoir', 'voir avant', 'voir encore', 'ne pas voir'],
    ['préhistoire', "avant l'histoire", "encore l'histoire", "sans l'histoire"],
    ['démonter', 'le contraire de monter', 'monter encore', 'monter avant'],
    ['déplier', 'le contraire de plier', 'plier encore', 'plier avant'],
    ['revenir', 'venir encore', 'venir avant', 'ne pas venir'],
    ['survoler', 'voler au-dessus', 'voler encore', 'voler en dessous'],
    ['sous-marin', 'sous la mer', 'sur la mer', 'loin de la mer'],
    ['antivol', 'contre le vol', 'avant le vol', 'après le vol'],
  ),
  ...items(3)(
    [`Il joue du piano : le ${BLANK}`, 'pianiste', 'pianier', 'pianeur'],
    [`Il vend des fleurs : le ${BLANK}`, 'fleuriste', 'fleurier', 'fleureur'],
    [`Il s'occupe du jardin : le ${BLANK}`, 'jardinier', 'jardiniste', 'jardineur'],
    [`Il chante : le ${BLANK}`, 'chanteur', 'chantier', 'chantiste'],
    [`Il danse : le ${BLANK}`, 'danseur', 'dansier', 'dansiste'],
    [`Il soigne les dents : le ${BLANK}`, 'dentiste', 'dentier', 'denteur'],
    [`Il vend du lait : le ${BLANK}`, 'laitier', 'laitiste', 'laiteur'],
    [`Il nage : le ${BLANK}`, 'nageur', 'nagier', 'nagiste'],
    [`Il joue de la guitare : le ${BLANK}`, 'guitariste', 'guitarier', 'guitareur'],
    [`Il travaille à la ferme : le ${BLANK}`, 'fermier', 'fermiste', 'fermeur'],
    [`Il écrit dans un journal : le ${BLANK}`, 'journaliste', 'journalier', 'journaleur'],
    [`Il pêche des poissons : le ${BLANK}`, 'pêcheur', 'pêchier', 'pêchiste'],
  ),
  ...items(4)(
    [`On peut le laver : il est ${BLANK}.`, 'lavable', 'laveur', 'lavement'],
    [`On peut le manger : il est ${BLANK}.`, 'mangeable', 'mangeur', 'mangement'],
    [`Il court de façon rapide : il court ${BLANK}.`, 'rapidement', 'rapidable', 'rapideur'],
    [`Elle parle d'une voix douce : elle parle ${BLANK}.`, 'doucement', 'douceur', 'doucable'],
    [`On peut le transporter : il est ${BLANK}.`, 'transportable', 'transporteur', 'transportement'],
    [`Il marche de façon lente : il marche ${BLANK}.`, 'lentement', 'lenteur', 'lentable'],
    [`Il répond de façon polie : il répond ${BLANK}.`, 'poliment', 'politesse', 'poliable'],
    [`On peut le réparer : il est ${BLANK}.`, 'réparable', 'réparateur', 'réparation'],
    [`Il travaille de façon sérieuse : il travaille ${BLANK}.`, 'sérieusement', 'sérieux', 'sérieusable'],
    [`On peut le plier : il est ${BLANK}.`, 'pliable', 'plieur', 'pliement'],
  ),
  ...items(5)(
    ['incassable', 'qui ne peut pas être cassé', 'qui est déjà cassé', 'qui casse tout'],
    ['maisonnette', 'une petite maison', 'une grande maison', 'une vieille maison'],
    ['illisible', "qu'on ne peut pas lire", "qu'on lit souvent", "qu'on lit encore"],
    ['imprévisible', "qu'on ne peut pas prévoir", "qu'on prévoit avant", "qu'on voit encore"],
    ['fillette', 'une petite fille', 'une grande fille', 'une fille gentille'],
    ['réchauffer', 'chauffer de nouveau', 'ne pas chauffer', 'chauffer trop'],
    ['jardinet', 'un petit jardin', 'un grand jardin', 'un jardinier'],
    ['inoubliable', "qu'on ne peut pas oublier", "qu'on oublie vite", "qu'on oublie encore"],
    ['surchauffer', 'chauffer trop', 'chauffer encore', 'ne pas chauffer'],
    ['extraordinaire', "qui sort de l'ordinaire", 'très ordinaire', "qui n'est pas encore ordinaire"],
  ),
];
