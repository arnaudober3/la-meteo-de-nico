-- Bilan « La semaine dernière » de l'admin.

-- Prévision affichée la veille de chaque jour : chaque publication réécrit les
-- jours à venir, donc la ligne se fige d'elle-même quand le jour arrive.
CREATE TABLE forecast_history (
  target_date TEXT    PRIMARY KEY,
  type        TEXT    NOT NULL,
  min         INTEGER NOT NULL,
  max         INTEGER NOT NULL
);

-- Compteur anonyme (aucune donnée visiteur) et vigilance la plus forte publiée
-- ce jour-là ('' = aucune).
CREATE TABLE daily_stats (
  day       TEXT    PRIMARY KEY,
  visits    INTEGER NOT NULL DEFAULT 0,
  vigilance TEXT    NOT NULL DEFAULT ''
);
