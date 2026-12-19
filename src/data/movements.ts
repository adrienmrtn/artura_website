// Short, plain-English introductions to each movement in the catalog.
// The first sentence answers "what is it?", so it can be quoted on its own. It is also shown on the list of
// movements, which is translated: its text is in src/i18n/en/movements.json ("list" › movement › "intro").
// Artists named here all have works in the Artura catalog.

import texts from '../i18n/en/movements.json';

const en = texts.movements.list;

export const MOVEMENT_INTROS: Record<string, string[]> = {
  antiquity: [
    en.antiquity.intro,
    'Most of these works have no known author. They were made for temples, tombs and palaces, to honor gods, protect the dead or show the power of a ruler. Egyptian art keeps the same rules for centuries, while Greek sculptors move step by step toward the natural, moving human body that Rome later copied and spread across its empire.',
  ],
  gothic: [
    en.gothic.intro,
    'Gold backgrounds and flat icons were still the rule. Giotto broke with them by painting solid bodies and real emotion, and Duccio and Simone Martini brought new grace to Siena. Late in the period, the Limbourg brothers painted tiny, precise scenes of courtly life and the seasons.',
  ],
  early_netherlandish: [
    en.early_netherlandish.intro,
    'Jan van Eyck and his contemporaries built up thin, transparent layers of oil paint to render velvet, metal, glass and skin with a precision that amazed Italy. Rogier van der Weyden added intense emotion, Hans Memling calm devotion, and Hieronymus Bosch a world of strange visions.',
  ],
  renaissance: [
    en.renaissance.intro,
    'Masaccio and Piero della Francesca gave paintings a measured, believable space. Leonardo da Vinci, Michelangelo and Raphael raised the artist from craftsman to genius. In Venice, Giorgione and Titian made color and light the heart of the picture.',
  ],
  northern_renaissance: [
    en.northern_renaissance.intro,
    'Albrecht Dürer traveled to Italy and turned printmaking into a major art. Hans Holbein the Younger painted portraits of startling realism, Matthias Grünewald painted raw religious suffering, and Pieter Bruegel the Elder showed peasants, seasons and proverbs with humor and depth.',
  ],
  mannerism: [
    en.mannerism.intro,
    'After Raphael and Michelangelo, balance and harmony seemed solved, so painters like Pontormo, Parmigianino and Bronzino looked for elegance, tension and surprise instead. El Greco carried the style to Spain, and Arcimboldo built portraits out of fruit, flowers and objects.',
  ],
  baroque: [
    en.baroque.intro,
    'Caravaggio painted saints as ordinary people lit by a single beam of light. Artemisia Gentileschi, Georges de La Tour and Francisco de Zurbarán took up his contrasts, Gian Lorenzo Bernini made marble seem to breathe, Peter Paul Rubens filled canvases with energy, and Diego Velázquez painted the Spanish court with quiet daring.',
  ],
  siecledor: [
    en.siecledor.intro,
    'With few church commissions, painters specialized. Rembrandt explored light and the inner life of his sitters, Frans Hals and Judith Leyster caught quick, lively faces, Jan Steen painted rowdy households, and Johannes Vermeer painted quiet rooms filled with daylight.',
  ],
  rococo: [
    en.rococo.intro,
    'In France, Antoine Watteau, François Boucher and Jean-Honoré Fragonard painted pleasure, love and pastel skies, while Jean Siméon Chardin painted humble kitchens and children with great calm. Élisabeth Vigée Le Brun painted the court, Thomas Gainsborough and William Hogarth worked in Britain, and Canaletto painted Venice.',
  ],
  neoclassicism: [
    en.neoclassicism.intro,
    'Excavations at Pompeii and Herculaneum revived interest in antiquity. Jacques-Louis David painted stern scenes of duty and sacrifice that matched the mood of the French Revolution, Antonio Canova carved smooth marble ideals, and Jean-Auguste-Dominique Ingres made drawing and line the core of painting.',
  ],
  romanticism: [
    en.romanticism.intro,
    'Francisco Goya painted war and nightmares, Caspar David Friedrich lone figures before vast landscapes, and J. M. W. Turner storms dissolved in light. In France, Théodore Géricault and Eugène Delacroix painted shipwrecks and revolutions with violent color, while John Constable and William Blake each followed their own vision in England.',
  ],
  ukiyoe: [
    en.ukiyoe.intro,
    'Printed in large editions and sold cheaply, the prints showed actors, beauties, legends and famous views. Kitagawa Utamaro and Tōshūsai Sharaku made portraits, while Katsushika Hokusai and Utagawa Hiroshige turned landscape into a popular subject. Their flat colors and bold framing later inspired Monet, Van Gogh and Art Nouveau.',
  ],
  east_asian: [
    en.east_asian.intro,
    'Chinese painters such as Fan Kuan and Guo Xi painted towering mountains in ink, as places for the mind to travel, and Zhang Zeduan recorded a whole city on one scroll. In Japan, Hasegawa Tōhaku painted pines in mist, and Tawaraya Sōtatsu and Ogata Kōrin created bold designs on gold.',
  ],
  realism: [
    en.realism.intro,
    'Gustave Courbet painted workers and village funerals at the scale of history paintings, which shocked the Paris Salon. Jean-François Millet showed peasants at work, Honoré Daumier mocked the powerful, Rosa Bonheur painted animals with scientific care, and Ilya Repin brought the same honesty to Russia.',
  ],
  american: [
    en.american.intro,
    'Thomas Cole and Frederic Edwin Church painted the wilderness as a national treasure, and Albert Bierstadt the American West. Winslow Homer painted the sea, Thomas Eakins the body and modern sport, John Singer Sargent dazzling portraits, James McNeill Whistler moody harmonies, and George Bellows the boxing rings of New York.',
  ],
  preraphaelite: [
    en.preraphaelite.intro,
    'John Everett Millais, William Holman Hunt and Dante Gabriel Rossetti painted literary, religious and moral subjects with intense color, often from life. Later Victorian painters such as Edward Burne-Jones, John William Waterhouse and Frederic Leighton turned toward dreamy legends and classical beauty.',
  ],
  academic: [
    en.academic.intro,
    'William-Adolphe Bouguereau, Alexandre Cabanel and Jean-Léon Gérôme were among the most famous and best-paid painters of their time. Their mythological nudes and history scenes were what the Impressionists rebelled against, and for decades they were dismissed before being looked at again.',
  ],
  impressionnisme: [
    en.impressionnisme.intro,
    'Refused by the official Salon, Claude Monet, Pierre-Auguste Renoir, Edgar Degas, Camille Pissarro, Alfred Sisley and Berthe Morisot held their own exhibitions from 1874. The name came from a critic mocking Monet’s "Impression, Sunrise." Mary Cassatt and Gustave Caillebotte joined them.',
  ],
  neo_impressionism: [
    en.neo_impressionism.intro,
    'Seurat’s method, often called pointillism, aimed to make colors mix in the viewer’s eye and give the picture a calm, built order. Paul Signac and Henri-Edmond Cross continued it with brighter, larger strokes, and it influenced the Fauves.',
  ],
  postimp: [
    en.postimp.intro,
    'Paul Cézanne rebuilt nature from simple forms and planes, Vincent van Gogh used color and brushwork to express feeling, and Paul Gauguin used flat color and symbols. Henri de Toulouse-Lautrec painted Paris nightlife and Henri Rousseau dream jungles. Together they opened the door to modern art.',
  ],
  symbolism: [
    en.symbolism.intro,
    'Gustave Moreau and Odilon Redon filled their works with visions, Fernand Khnopff and Franz von Stuck with mystery and seduction, and Arnold Böcklin with brooding islands. Edvard Munch painted fear and grief directly, and the sculptors Auguste Rodin and Camille Claudel gave inner life to bronze and marble.',
  ],
  secession: [
    en.secession.intro,
    'In Paris, Alphonse Mucha made posters with flowing hair and floral frames, and Aubrey Beardsley drew in bold black and white in London. In Vienna, Gustav Klimt and the Secession artists rejected the academy and mixed painting with gold, pattern and architecture.',
  ],
  fauvism: [
    en.fauvism.intro,
    'At the 1905 Salon d’Automne a critic called Henri Matisse, André Derain and their friends "fauves," wild beasts. Green faces, red trees and orange seas were the point: color was set free. Matisse kept developing these ideas for the rest of his life.',
  ],
  expressionism: [
    en.expressionism.intro,
    'Ernst Ludwig Kirchner painted the nervous streets of Berlin, Franz Marc and August Macke sought harmony in animals and color, and Egon Schiele drew twisted, exposed bodies. Paula Modersohn-Becker, Alexej von Jawlensky, Amedeo Modigliani and Chaïm Soutine each found their own expressive path.',
  ],
  cubism: [
    en.cubism.intro,
    'It started with Pablo Picasso and Georges Braque, whose works are still under copyright and are not in the Artura catalog. Juan Gris gave Cubism clarity and color, Fernand Léger tubular machine forms, Robert Delaunay bright rhythms, and Albert Gleizes its theory.',
  ],
  futurism: [
    en.futurism.intro,
    'Its founder, the poet Filippo Tommaso Marinetti, called for the destruction of museums and libraries. Umberto Boccioni painted crowds, horses and cyclists dissolved in lines of force, and Joseph Stella brought the same energy to New York and the Brooklyn Bridge.',
  ],
  abstraction: [
    en.abstraction.intro,
    'Hilma af Klint painted abstract series in secret from 1906. Wassily Kandinsky linked color to music, Kazimir Malevich reduced painting to a black square, Piet Mondrian to lines and primary colors, and Paul Klee invented a playful visual language. El Lissitzky and Theo van Doesburg carried these ideas into design.',
  ],
  dada_surrealism: [
    en.dada_surrealism.intro,
    'Dada artists used chance, collage and nonsense. Kurt Schwitters made art from tickets and scraps, and Francis Picabia painted machines and riddles. Surrealism, launched in 1924, looked for the logic of dreams, as in the empty, strange landscapes of Yves Tanguy.',
  ],
  world: [
    en.world.intro,
    'These works were made for kings, gods and ancestors, often by artists whose names are lost. They show how other cultures solved the same problems of representing power, faith and the human body, sometimes centuries before or apart from Europe.',
  ],
};
