// Short, plain-English introductions to each movement in the catalog.
// The first sentence answers "what is it?", so it can be quoted on its own.
// Artists named here all have works in the Artura catalog.

export const MOVEMENT_INTROS: Record<string, string[]> = {
  antiquity: [
    'The Ancient World section covers art made in Egypt, Mesopotamia, Greece and Rome, from about 2600 BC to AD 300.',
    'Most of these works have no known author. They were made for temples, tombs and palaces, to honor gods, protect the dead or show the power of a ruler. Egyptian art keeps the same rules for centuries, while Greek sculptors move step by step toward the natural, moving human body that Rome later copied and spread across its empire.',
  ],
  gothic: [
    'Gothic and Proto-Renaissance painting is the art of Italy and northern Europe between about 1280 and 1430, when painters began to give sacred figures weight, space and feeling.',
    'Gold backgrounds and flat icons were still the rule. Giotto broke with them by painting solid bodies and real emotion, and Duccio and Simone Martini brought new grace to Siena. Late in the period, the Limbourg brothers painted tiny, precise scenes of courtly life and the seasons.',
  ],
  early_netherlandish: [
    'Early Netherlandish painting is the art of Flanders and the Low Countries between about 1420 and 1500, famous for its oil technique and its microscopic detail.',
    'Jan van Eyck and his contemporaries built up thin, transparent layers of oil paint to render velvet, metal, glass and skin with a precision that amazed Italy. Rogier van der Weyden added intense emotion, Hans Memling calm devotion, and Hieronymus Bosch a world of strange visions.',
  ],
  renaissance: [
    'The Italian Renaissance is the period from about 1420 to 1570 when artists in Florence, Rome and Venice rebuilt painting and sculpture on the study of nature, anatomy, perspective and ancient Rome.',
    'Masaccio and Piero della Francesca gave paintings a measured, believable space. Leonardo da Vinci, Michelangelo and Raphael raised the artist from craftsman to genius. In Venice, Giorgione and Titian made color and light the heart of the picture.',
  ],
  northern_renaissance: [
    'The Northern Renaissance is the art of Germany, the Netherlands and their neighbors between about 1490 and 1570, when Italian ideas met the northern taste for exact detail.',
    'Albrecht Dürer traveled to Italy and turned printmaking into a major art. Hans Holbein the Younger painted portraits of startling realism, Matthias Grünewald painted raw religious suffering, and Pieter Bruegel the Elder showed peasants, seasons and proverbs with humor and depth.',
  ],
  mannerism: [
    'Mannerism is the style that followed the High Renaissance in Italy, from about 1520 to 1610, when artists stretched bodies, twisted poses and chose strange colors on purpose.',
    'After Raphael and Michelangelo, balance and harmony seemed solved, so painters like Pontormo, Parmigianino and Bronzino looked for elegance, tension and surprise instead. El Greco carried the style to Spain, and Arcimboldo built portraits out of fruit, flowers and objects.',
  ],
  baroque: [
    'Baroque art is the dramatic style of 17th-century Europe, built on strong light and shadow, movement and emotion meant to move the viewer.',
    'Caravaggio painted saints as ordinary people lit by a single beam of light. Artemisia Gentileschi, Georges de La Tour and Francisco de Zurbarán took up his contrasts, Gian Lorenzo Bernini made marble seem to breathe, Peter Paul Rubens filled canvases with energy, and Diego Velázquez painted the Spanish court with quiet daring.',
  ],
  siecledor: [
    'The Dutch Golden Age is the 17th century in the Dutch Republic, when a rich trading nation bought paintings of everyday life, portraits, landscapes and still lifes on an open market.',
    'With few church commissions, painters specialized. Rembrandt explored light and the inner life of his sitters, Frans Hals and Judith Leyster caught quick, lively faces, Jan Steen painted rowdy households, and Johannes Vermeer painted quiet rooms filled with daylight.',
  ],
  rococo: [
    'Rococo and 18th-century painting covers the light, playful art of about 1715 to 1790, from the elegant parties of Watteau to the portraits and city views of the Enlightenment.',
    'In France, Antoine Watteau, François Boucher and Jean-Honoré Fragonard painted pleasure, love and pastel skies, while Jean Siméon Chardin painted humble kitchens and children with great calm. Élisabeth Vigée Le Brun painted the court, Thomas Gainsborough and William Hogarth worked in Britain, and Canaletto painted Venice.',
  ],
  neoclassicism: [
    'Neoclassicism is the movement from about 1760 to 1860 that turned back to ancient Greece and Rome for clear lines, calm order and moral subjects.',
    'Excavations at Pompeii and Herculaneum revived interest in antiquity. Jacques-Louis David painted stern scenes of duty and sacrifice that matched the mood of the French Revolution, Antonio Canova carved smooth marble ideals, and Jean-Auguste-Dominique Ingres made drawing and line the core of painting.',
  ],
  romanticism: [
    'Romanticism is the movement from about 1780 to 1860 that put emotion, imagination and the power of nature above reason and rules.',
    'Francisco Goya painted war and nightmares, Caspar David Friedrich lone figures before vast landscapes, and J. M. W. Turner storms dissolved in light. In France, Théodore Géricault and Eugène Delacroix painted shipwrecks and revolutions with violent color, while John Constable and William Blake each followed their own vision in England.',
  ],
  ukiyoe: [
    'Ukiyo-e, "pictures of the floating world," is the Japanese art of woodblock prints and paintings made mainly in Edo (Tokyo) from the late 1600s to the mid-1800s.',
    'Printed in large editions and sold cheaply, the prints showed actors, beauties, legends and famous views. Kitagawa Utamaro and Tōshūsai Sharaku made portraits, while Katsushika Hokusai and Utagawa Hiroshige turned landscape into a popular subject. Their flat colors and bold framing later inspired Monet, Van Gogh and Art Nouveau.',
  ],
  east_asian: [
    'Chinese and Japanese painting in Artura spans about 750 to 1720, from Tang dynasty horses to monumental Song landscapes and golden Japanese screens.',
    'Chinese painters such as Fan Kuan and Guo Xi painted towering mountains in ink, as places for the mind to travel, and Zhang Zeduan recorded a whole city on one scroll. In Japan, Hasegawa Tōhaku painted pines in mist, and Tawaraya Sōtatsu and Ogata Kōrin created bold designs on gold.',
  ],
  realism: [
    'Realism is the movement from about 1845 to 1890 that chose to paint ordinary people and modern life as they really were, without idealizing them.',
    'Gustave Courbet painted workers and village funerals at the scale of history paintings, which shocked the Paris Salon. Jean-François Millet showed peasants at work, Honoré Daumier mocked the powerful, Rosa Bonheur painted animals with scientific care, and Ilya Repin brought the same honesty to Russia.',
  ],
  american: [
    'American painting in Artura covers about 1780 to 1930, from the first painters of the new nation to the landscapes, portraits and city scenes of a fast-changing country.',
    'Thomas Cole and Frederic Edwin Church painted the wilderness as a national treasure, and Albert Bierstadt the American West. Winslow Homer painted the sea, Thomas Eakins the body and modern sport, John Singer Sargent dazzling portraits, James McNeill Whistler moody harmonies, and George Bellows the boxing rings of New York.',
  ],
  preraphaelite: [
    'The Pre-Raphaelites were a group of young English painters founded in 1848 who rejected academic rules and looked back to art made before Raphael for bright color and sharp detail.',
    'John Everett Millais, William Holman Hunt and Dante Gabriel Rossetti painted literary, religious and moral subjects with intense color, often from life. Later Victorian painters such as Edward Burne-Jones, John William Waterhouse and Frederic Leighton turned toward dreamy legends and classical beauty.',
  ],
  academic: [
    'Academic art is the polished style taught by official art schools and shown at the Paris Salon in the 19th century, prized for perfect drawing, smooth finish and noble subjects.',
    'William-Adolphe Bouguereau, Alexandre Cabanel and Jean-Léon Gérôme were among the most famous and best-paid painters of their time. Their mythological nudes and history scenes were what the Impressionists rebelled against, and for decades they were dismissed before being looked at again.',
  ],
  impressionnisme: [
    'Impressionism is the movement born in France in the 1860s and 1870s whose painters worked fast, often outdoors, to capture light, weather and modern life in visible brushstrokes.',
    'Refused by the official Salon, Claude Monet, Pierre-Auguste Renoir, Edgar Degas, Camille Pissarro, Alfred Sisley and Berthe Morisot held their own exhibitions from 1874. The name came from a critic mocking Monet’s "Impression, Sunrise." Mary Cassatt and Gustave Caillebotte joined them.',
  ],
  neo_impressionism: [
    'Neo-Impressionism is the movement launched by Georges Seurat in the mid-1880s that replaced quick Impressionist brushstrokes with small dots of pure color placed according to theories of optics.',
    'Seurat’s method, often called pointillism, aimed to make colors mix in the viewer’s eye and give the picture a calm, built order. Paul Signac and Henri-Edmond Cross continued it with brighter, larger strokes, and it influenced the Fauves.',
  ],
  postimp: [
    'Post-Impressionism is the name given to painters of the 1880s and 1890s who started from Impressionism and went in very personal directions, toward structure, emotion or symbol.',
    'Paul Cézanne rebuilt nature from simple forms and planes, Vincent van Gogh used color and brushwork to express feeling, and Paul Gauguin used flat color and symbols. Henri de Toulouse-Lautrec painted Paris nightlife and Henri Rousseau dream jungles. Together they opened the door to modern art.',
  ],
  symbolism: [
    'Symbolism is the movement of about 1860 to 1915 that turned away from the visible world to paint dreams, myths, desire, anxiety and death.',
    'Gustave Moreau and Odilon Redon filled their works with visions, Fernand Khnopff and Franz von Stuck with mystery and seduction, and Arnold Böcklin with brooding islands. Edvard Munch painted fear and grief directly, and the sculptors Auguste Rodin and Camille Claudel gave inner life to bronze and marble.',
  ],
  secession: [
    'Art Nouveau and the Vienna Secession are the decorative movements of about 1890 to 1918 that broke with historical styles and used curving lines, ornament and nature in painting, posters and design.',
    'In Paris, Alphonse Mucha made posters with flowing hair and floral frames, and Aubrey Beardsley drew in bold black and white in London. In Vienna, Gustav Klimt and the Secession artists rejected the academy and mixed painting with gold, pattern and architecture.',
  ],
  fauvism: [
    'Fauvism is the short-lived French movement, at its height from 1905 to 1908, whose painters used pure, unnatural color straight from the tube to express feeling rather than describe reality.',
    'At the 1905 Salon d’Automne a critic called Henri Matisse, André Derain and their friends "fauves," wild beasts. Green faces, red trees and orange seas were the point: color was set free. Matisse kept developing these ideas for the rest of his life.',
  ],
  expressionism: [
    'Expressionism is the movement, strongest in Germany and Austria between about 1903 and 1925, that distorted form and color to show inner emotion and the anxiety of modern life.',
    'Ernst Ludwig Kirchner painted the nervous streets of Berlin, Franz Marc and August Macke sought harmony in animals and color, and Egon Schiele drew twisted, exposed bodies. Paula Modersohn-Becker, Alexej von Jawlensky, Amedeo Modigliani and Chaïm Soutine each found their own expressive path.',
  ],
  cubism: [
    'Cubism is the movement begun in Paris around 1907 to 1909 that broke objects into planes and showed them from several angles at once.',
    'It started with Pablo Picasso and Georges Braque, whose works are still under copyright and are not in the Artura catalog. Juan Gris gave Cubism clarity and color, Fernand Léger tubular machine forms, Robert Delaunay bright rhythms, and Albert Gleizes its theory.',
  ],
  futurism: [
    'Futurism is the Italian avant-garde movement launched in 1909 that celebrated speed, machines, cities and violence and tried to paint movement itself.',
    'Its founder, the poet Filippo Tommaso Marinetti, called for the destruction of museums and libraries. Umberto Boccioni painted crowds, horses and cyclists dissolved in lines of force, and Joseph Stella brought the same energy to New York and the Brooklyn Bridge.',
  ],
  abstraction: [
    'Abstraction and the early avant-garde cover the years around 1907 to 1930 when artists first made paintings that represent nothing recognizable at all.',
    'Hilma af Klint painted abstract series in secret from 1906. Wassily Kandinsky linked color to music, Kazimir Malevich reduced painting to a black square, Piet Mondrian to lines and primary colors, and Paul Klee invented a playful visual language. El Lissitzky and Theo van Doesburg carried these ideas into design.',
  ],
  dada_surrealism: [
    'Dada and early Surrealism are the movements of about 1912 to 1930 that mocked reason and art itself after the First World War and then turned to dreams and the unconscious.',
    'Dada artists used chance, collage and nonsense. Kurt Schwitters made art from tickets and scraps, and Francis Picabia painted machines and riddles. Surrealism, launched in 1924, looked for the logic of dreams, as in the empty, strange landscapes of Yves Tanguy.',
  ],
  world: [
    'Africa, Asia and the Americas gathers masterpieces made outside the European tradition, from an Olmec colossal head and the Terracotta Army to a Chola bronze, an ivory mask from Benin and a moai from Rapa Nui.',
    'These works were made for kings, gods and ancestors, often by artists whose names are lost. They show how other cultures solved the same problems of representing power, faith and the human body, sometimes centuries before or apart from Europe.',
  ],
};
