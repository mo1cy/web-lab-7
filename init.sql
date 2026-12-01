CREATE TABLE items (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL DEFAULT '',
    photo_file  VARCHAR(100) UNIQUE,
    photo_type  VARCHAR(50),
    CONSTRAINT items_name_not_blank CHECK (btrim(name) <> ''),
    CONSTRAINT items_photo_pair CHECK ((photo_file IS NULL) = (photo_type IS NULL))
);