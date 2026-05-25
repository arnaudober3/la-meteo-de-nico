CREATE TABLE forecasts (
  id          INTEGER PRIMARY KEY,
  city        TEXT    NOT NULL,
  region      TEXT    NOT NULL,
  advice      TEXT    NOT NULL DEFAULT '',
  start_date  TEXT    NOT NULL,
  last_update TEXT    NOT NULL,
  updated_at  INTEGER NOT NULL
);

CREATE TABLE forecast_days (
  forecast_id INTEGER NOT NULL REFERENCES forecasts(id) ON DELETE CASCADE,
  position    INTEGER NOT NULL,
  day         TEXT    NOT NULL,
  date_num    INTEGER NOT NULL,
  cond        TEXT    NOT NULL DEFAULT '',
  type        TEXT    NOT NULL,
  min         INTEGER NOT NULL DEFAULT 0,
  max         INTEGER NOT NULL DEFAULT 0,
  am          TEXT    NOT NULL,
  pm          TEXT    NOT NULL,
  wind        INTEGER NOT NULL DEFAULT 0,
  pop         INTEGER NOT NULL DEFAULT 0,
  reliability INTEGER,
  PRIMARY KEY (forecast_id, position)
);
