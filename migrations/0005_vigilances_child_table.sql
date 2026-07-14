-- DEV-49 (DEV-39-04): passer d'une vigilance unique (colonnes vig_* sur forecasts)
-- à N vigilances, via une table enfant calquée sur forecast_days.
CREATE TABLE forecast_vigilances (
  forecast_id INTEGER NOT NULL REFERENCES forecasts(id) ON DELETE CASCADE,
  position    INTEGER NOT NULL,
  level       TEXT    NOT NULL,
  pheno       TEXT    NOT NULL,
  win_start   TEXT    NOT NULL DEFAULT '',
  win_end     TEXT    NOT NULL DEFAULT '',
  PRIMARY KEY (forecast_id, position)
);

-- Backfill : reprendre la vigilance unique existante (id=1) en position 0,
-- uniquement si elle est active. Un 'none' devient un tableau vide.
INSERT INTO forecast_vigilances (forecast_id, position, level, pheno, win_start, win_end)
SELECT id, 0, vig_level, vig_pheno, vig_start, vig_end
FROM forecasts
WHERE id = 1 AND vig_level != 'none';

-- Les colonnes forecasts.vig_* restent en place mais dépréciées (plus lues, plus
-- écrites). Leur suppression est un nettoyage ultérieur, hors périmètre de DEV-49.
