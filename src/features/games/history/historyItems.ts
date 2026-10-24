import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const level =
  (difficulty: Difficulty, choices?: readonly string[]) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({
      level: difficulty,
      caption,
      answer,
      choices: choices ?? [answer, ...traps],
    }));

/** The five great periods taught in CM, in order. */
export const PERIODS = [
  'la Préhistoire',
  'l’Antiquité',
  'le Moyen Âge',
  'les Temps modernes',
  'l’Époque contemporaine',
];

const near = (period: string): string[] => {
  const index = PERIODS.indexOf(period);
  return PERIODS.filter((other) => other !== period)
    .sort((a, b) => Math.abs(PERIODS.indexOf(a) - index) - Math.abs(PERIODS.indexOf(b) - index))
    .slice(0, 3);
};
const period = (caption: string, answer: string): Row => [caption, answer, ...near(answer)];

export const HISTORY_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'À quelle période cela se passe-t-il ?',
  2: 'En quelle année ?',
  3: 'Qu’est-ce qui s’est passé en premier ?',
  4: 'À quelle période cela se passe-t-il ?',
  5: 'En quel siècle ?',
};

/** Periods, key dates, what came first, harder periods, centuries. */
export const HISTORY_ITEMS: readonly WordChoiceItem[] = [
  ...level(1)(
    period('Des hommes peignent des animaux dans la grotte de Lascaux.', 'la Préhistoire'),
    period('Les hommes taillent des outils en pierre et chassent le mammouth.', 'la Préhistoire'),
    period('Les Gaulois de Vercingétorix affrontent les Romains de Jules César.', 'l’Antiquité'),
    period('Les Romains construisent le pont du Gard.', 'l’Antiquité'),
    period('Des chevaliers vivent dans des châteaux forts.', 'le Moyen Âge'),
    period('Les seigneurs font travailler les paysans de leurs terres.', 'le Moyen Âge'),
    period('Louis XIV fait construire le château de Versailles.', 'les Temps modernes'),
    period('Christophe Colomb traverse l’océan Atlantique.', 'les Temps modernes'),
    period('Les premières voitures roulent sur les routes.', 'l’Époque contemporaine'),
    period('Les enfants vont tous à l’école gratuite et obligatoire.', 'l’Époque contemporaine'),
  ),
  ...level(2)(
    ['La prise de la Bastille', '1789', '1515', '1914'],
    ['Christophe Colomb arrive en Amérique', '1492', '1789', '1066'],
    ['Charlemagne est couronné empereur', '800', '1492', '52 av. J.-C.'],
    ['Vercingétorix se rend à Alésia', '52 av. J.-C.', '800', '1515'],
    ['Le premier homme marche sur la Lune', '1969', '1914', '1789'],
    ['Début de la Première Guerre mondiale', '1914', '1939', '1870'],
    ['Début de la Seconde Guerre mondiale', '1939', '1914', '1969'],
    ['Victoire de François Ier à Marignan', '1515', '1789', '800'],
    ['Les femmes votent pour la première fois en France', '1945', '1789', '1515'],
    ['Jules Ferry rend l’école gratuite et obligatoire', '1882', '1969', '1492'],
  ),
  ...level(3)(
    ['les pyramides d’Égypte ou les châteaux forts ?', 'les pyramides d’Égypte', 'les châteaux forts'],
    ['l’invention de l’écriture ou la grotte de Lascaux ?', 'la grotte de Lascaux', 'l’invention de l’écriture'],
    ['Charlemagne ou Louis XIV ?', 'Charlemagne', 'Louis XIV'],
    ['la Révolution française ou Christophe Colomb ?', 'Christophe Colomb', 'la Révolution française'],
    ['Napoléon ou Jules César ?', 'Jules César', 'Napoléon'],
    ['l’imprimerie ou l’électricité dans les maisons ?', 'l’imprimerie', 'l’électricité dans les maisons'],
    ['le premier avion ou la machine à vapeur ?', 'la machine à vapeur', 'le premier avion'],
    ['les Gaulois ou les chevaliers ?', 'les Gaulois', 'les chevaliers'],
    ['la télévision ou le téléphone ?', 'le téléphone', 'la télévision'],
    ['l’agriculture ou la découverte du feu ?', 'la découverte du feu', 'l’agriculture'],
  ),
  ...level(4)(
    period('Gutenberg invente l’imprimerie.', 'le Moyen Âge'),
    period('Les premiers agriculteurs construisent des villages.', 'la Préhistoire'),
    period('Clovis devient roi des Francs.', 'le Moyen Âge'),
    period('Les Grecs organisent les premiers Jeux olympiques.', 'l’Antiquité'),
    period('Napoléon devient empereur des Français.', 'l’Époque contemporaine'),
    period('Léonard de Vinci peint la Joconde.', 'les Temps modernes'),
    period('Les révolutionnaires écrivent la Déclaration des droits de l’homme.', 'l’Époque contemporaine'),
    period('Jeanne d’Arc combat pendant la guerre de Cent Ans.', 'le Moyen Âge'),
    period('L’écriture est inventée en Mésopotamie.', 'l’Antiquité'),
    period('Les grands navigateurs font le tour du monde.', 'les Temps modernes'),
  ),
  ...level(5, ['Ier siècle avant J.-C.', 'IXe siècle', 'XVe siècle', 'XVIIIe siècle', 'XXe siècle'])(
    ['1789', 'XVIIIe siècle'],
    ['1969', 'XXe siècle'],
    ['1492', 'XVe siècle'],
    ['814', 'IXe siècle'],
    ['52 av. J.-C.', 'Ier siècle avant J.-C.'],
    ['1914', 'XXe siècle'],
    ['1453', 'XVe siècle'],
    ['1715', 'XVIIIe siècle'],
    ['842', 'IXe siècle'],
    ['1945', 'XXe siècle'],
  ),
];
