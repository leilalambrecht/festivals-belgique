-- =====================================================================
--  Base de données : festivals_belgique
--  Projet EMMU3 — API REST (Slim) + PWA « Festivals de Belgique »
--
--  2 tables liées par une relation 1-N :
--    un genre  →  plusieurs festivals
--    un festival  →  un seul genre principal
-- =====================================================================

DROP DATABASE IF EXISTS festivals_belgique;
CREATE DATABASE festivals_belgique CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE festivals_belgique;

-- ---------------------------------------------------------------------
-- Table genres : style musical principal
-- ---------------------------------------------------------------------
CREATE TABLE genres (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    nom          VARCHAR(50)  NOT NULL UNIQUE,
    description  VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Table festivals
--   mois           : mois habituel du festival (1 = janvier … 12 = décembre)
--   duree_jours    : durée habituelle en jours
--   annee_creation : année de la première édition (NULL si inconnue)
--   genre_id       : clé étrangère vers genres(id)
-- ---------------------------------------------------------------------
CREATE TABLE festivals (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nom             VARCHAR(100) NOT NULL,
    ville           VARCHAR(80)  NOT NULL,
    province        VARCHAR(50)  NOT NULL,
    mois            TINYINT      NOT NULL,
    duree_jours     TINYINT      NOT NULL DEFAULT 1,
    annee_creation  SMALLINT     NULL,
    description     TEXT         NULL,
    site_web        VARCHAR(255) NULL,
    genre_id        INT          NOT NULL,
    CONSTRAINT fk_festival_genre FOREIGN KEY (genre_id)
        REFERENCES genres(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================================
-- Données
-- =====================================================================
INSERT INTO genres (id, nom, description) VALUES
(1, 'Rock / Pop',               'Guitares, grandes scènes et têtes d''affiche internationales.'),
(2, 'Électro',                  'Techno, house, EDM : on danse jusqu''au bout de la nuit.'),
(3, 'Hip-hop / Urbain',         'Rap, R&B et cultures urbaines.'),
(4, 'Metal',                    'Hard rock, metal et musiques extrêmes.'),
(5, 'Jazz',                     'Jazz sous toutes ses formes, souvent en plein air.'),
(6, 'Folk / Musiques du monde', 'Folk, world music et sons venus d''ailleurs.'),
(7, 'Chanson francophone',      'Chanson et artistes de langue française.'),
(8, 'Multi-genres',             'Un peu de tout : rock, électro, rap, pop…');

INSERT INTO festivals (nom, ville, province, mois, duree_jours, annee_creation, description, site_web, genre_id) VALUES
('Rock Werchter', 'Werchter', 'Brabant flamand', 7, 4, 1974,
 'L''un des plus grands festivals rock d''Europe, dans une prairie près de Louvain.', 'https://www.rockwerchter.be', 1),
('Tomorrowland', 'Boom', 'Anvers', 7, 6, 2005,
 'Le festival électro belge connu dans le monde entier, sur deux week-ends et des décors spectaculaires.', 'https://www.tomorrowland.com', 2),
('Pukkelpop', 'Hasselt', 'Limbourg', 8, 4, 1985,
 'Un line-up très large, du rock à l''électro en passant par le rap, à Kiewit.', 'https://www.pukkelpop.be', 8),
('Dour Festival', 'Dour', 'Hainaut', 7, 5, 1989,
 'Cinq jours de musiques alternatives dans la plaine de la Machine à Feu.', 'https://www.dourfestival.eu', 8),
('Graspop Metal Meeting', 'Dessel', 'Anvers', 6, 4, 1996,
 'Le grand rendez-vous metal de Belgique.', 'https://www.graspop.be', 4),
('Les Ardentes', 'Liège', 'Liège', 7, 4, 2006,
 'Le festival hip-hop et urbain de Liège, au parc de la Boverie.', 'https://www.lesardentes.be', 3),
('Francofolies de Spa', 'Spa', 'Liège', 7, 4, 1994,
 'La fête de la chanson francophone au cœur de Spa.', 'https://www.francofolies.be', 7),
('Esperanzah!', 'Floreffe', 'Namur', 8, 3, 2002,
 'Festival engagé et musiques du monde dans l''abbaye de Floreffe.', 'https://www.esperanzah.be', 6),
('Ronquières Festival', 'Ronquières', 'Hainaut', 8, 3, 2012,
 'Pop et chanson au pied du plan incliné de Ronquières.', 'https://www.ronquieresfestival.be', 1),
('Couleur Café', 'Bruxelles', 'Bruxelles', 6, 3, 1990,
 'Musiques urbaines et du monde à Bruxelles.', 'https://www.couleurcafe.org', 3),
('Brussels Summer Festival', 'Bruxelles', 'Bruxelles', 8, 5, 2002,
 'Concerts en plein centre de Bruxelles à la fin de l''été.', 'https://www.bsf.be', 1),
('LaSemo', 'Enghien', 'Hainaut', 7, 3, 2008,
 'Festival familial et éco-responsable dans le parc d''Enghien.', 'https://www.lasemo.be', 8),
('Les Solidarités', 'Namur', 'Namur', 8, 3, 2016,
 'Concerts et débats sur la citadelle de Namur.', 'https://www.lessolidarites.be', 8),
('Lokerse Feesten', 'Lokeren', 'Flandre orientale', 8, 10, 1975,
 'Dix soirées de concerts au centre de Lokeren.', 'https://www.lokersefeesten.be', 8),
('Cactusfestival', 'Bruges', 'Flandre occidentale', 7, 3, 1982,
 'Un festival à taille humaine dans le parc Minnewater à Bruges.', 'https://www.cactusfestival.be', 8),
('Jazz Middelheim', 'Anvers', 'Anvers', 8, 4, 1969,
 'Le festival de jazz historique d''Anvers, dans le parc Den Brandt.', 'https://www.jazzmiddelheim.be', 5),
('Gent Jazz', 'Gand', 'Flandre orientale', 7, 10, 2002,
 'Jazz et artistes internationaux au Bijloke à Gand.', 'https://www.gentjazz.com', 5),
('Gaume Jazz Festival', 'Rossignol', 'Luxembourg', 8, 3, 1985,
 'Jazz belge et européen au cœur de la Gaume.', NULL, 5),
('Festival Dranouter', 'Dranouter', 'Flandre occidentale', 8, 3, 1975,
 'Le grand festival folk de Flandre, près de la frontière française.', 'https://www.festivaldranouter.be', 6),
('Sfinks Mixed', 'Boechout', 'Anvers', 7, 3, 1975,
 'Musiques du monde et ambiance familiale près d''Anvers.', 'https://www.sfinks.be', 6),
('Brosella', 'Bruxelles', 'Bruxelles', 7, 2, 1977,
 'Folk et jazz gratuits au Théâtre de Verdure, à côté de l''Atomium.', 'https://www.brosella.be', 6),
('Alcatraz Metal Festival', 'Courtrai', 'Flandre occidentale', 8, 3, 2008,
 'Metal et hard rock à Courtrai.', NULL, 4),
('Paradise City', 'Perk', 'Brabant flamand', 6, 3, 2015,
 'Électro au bord d''un château, avec une forte démarche écologique.', 'https://www.paradisecity.be', 2),
('Les Nuits Botanique', 'Bruxelles', 'Bruxelles', 5, 12, 1994,
 'Le printemps des musiques indé et pop au Botanique.', 'https://www.botanique.be', 1);
