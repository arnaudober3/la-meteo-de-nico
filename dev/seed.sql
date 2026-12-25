-- Données fictives pour la base D1 LOCALE : npm run db:reset, qui
-- recrée la base locale avant de la remplir. Ne jamais lancer avec --remote.
--
-- Tout est daté par rapport au jour du lancement (heure de Paris en hiver :
-- UTC+1). Relancer le script quand le bulletin devient trop vieux.

DELETE FROM forecast_vigilances;
DELETE FROM forecast_days;
DELETE FROM forecasts;
DELETE FROM forecast_history;
DELETE FROM daily_stats;

INSERT INTO forecasts (id, city, region, advice, start_date, last_update, updated_at)
VALUES (
  1, 'Mulhouse', 'Haut-Rhin',
  'Prenez un parapluie cet après-midi, surtout après 16 h. La neige arrive dans deux jours : prudence sur les routes.',
  date('now', '+1 hour'), '07:42', unixepoch()
);

INSERT INTO forecast_vigilances (forecast_id, position, level, pheno, win_start, win_end) VALUES
  (1, 0, 'jaune',  'vent',  '',      ''),
  (1, 1, 'orange', 'neige', '16:00', '23:00');

-- Couvre les cas de la page : matin et après-midi différents, vent, prévision à
-- confirmer, températures négatives, et un dernier jour pas encore rempli.
WITH days (position, cond, type, am, pm, min, max, wind, wind_dir, pop, reliability) AS (
  VALUES
    (0, 'Averses',      'rain',   'cloud', 'rain',    2, 7, 25, 'SO', 70, 90),
    (1, 'Couvert',      'cloud',  'cloud', 'cloud',   0, 5, 10, 'O',  20, 85),
    (2, 'Neige',        'snow',   'snow',  'snow',   -2, 2, 22, 'NE', 80, 75),
    (3, 'Neige fondue', 'sleet',  'sleet', 'cloud',  -1, 3, 15, 'N',  60, 70),
    (4, 'Brouillard',   'fog',    'fog',   'partly', -1, 4,  5, '',    5, 60),
    (5, 'Averses',      'rain',   'rain',  'rain',    2, 7, 30, 'O',  70, 50),
    (6, '',             'sun',    'sun',   'sun',     0, 0,  0, '',    0, NULL)
)
INSERT INTO forecast_days
  (forecast_id, position, day, date_num, cond, type, min, max, am, pm, wind, wind_dir, pop, reliability)
SELECT
  1, position,
  substr('DIMLUNMARMERJEUVENSAM', 1 + 3 * strftime('%w', 'now', '+1 hour', '+' || position || ' days'), 3),
  CAST(strftime('%d', 'now', '+1 hour', '+' || position || ' days') AS INTEGER),
  cond, type, min, max, am, pm, wind, wind_dir, pop, reliability
FROM days;

-- Bilan « Les 7 derniers jours » de l'admin. Les observations viennent
-- d'Open-Meteo, en vrai : les écarts affichés n'ont donc pas de sens.
WITH week (ago, type, min, max) AS (
  VALUES
    (7, 'cloud',   1, 6),
    (6, 'partly',  2, 8),
    (5, 'rain',    4, 9),
    (4, 'partly',  3, 7),
    (3, 'snow',   -1, 4),
    (2, 'cloud',  -2, 2),
    (1, 'sun',     0, 5)
)
INSERT INTO forecast_history (target_date, type, min, max)
SELECT date('now', '+1 hour', '-' || ago || ' days'), type, min, max FROM week;

WITH week (ago, visits, vigilance) AS (
  VALUES (7, 40, ''), (6, 41, ''), (5, 45, ''), (4, 58, 'orange'), (3, 47, ''), (2, 41, ''), (1, 40, '')
)
INSERT INTO daily_stats (day, visits, vigilance)
SELECT date('now', '+1 hour', '-' || ago || ' days'), visits, vigilance FROM week;
