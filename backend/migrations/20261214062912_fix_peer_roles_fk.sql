-- remove the original TRANSACTION
COMMIT TRANSACTION;

-- tweak config
PRAGMA foreign_keys=OFF;

-- start your own TRANSACTION
BEGIN TRANSACTION;

CREATE TABLE new_peer_roles(
    id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,
    circle_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    distribution_type TEXT NOT NULL,
    constrained_by_id INTEGER,
    summary TEXT,
    max_intervals INTEGER,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (circle_id) REFERENCES circles(id),
    FOREIGN KEY (constrained_by_id) REFERENCES peer_roles(id),
    PRIMARY KEY (id AUTOINCREMENT)
);

INSERT INTO new_peer_roles (id, project_id, circle_id, name, distribution_type, constrained_by_id, summary, max_intervals)
SELECT id, project_id, circle_id, name, distribution_type, constrained_by_id, summary, max_intervals
FROM peer_roles;

DROP TABLE peer_roles;
ALTER TABLE new_peer_roles RENAME TO peer_roles;

-- check foreign key constraint still upholding.
PRAGMA foreign_key_check;

-- commit your own TRANSACTION
COMMIT TRANSACTION;

-- rollback all config you setup before.
PRAGMA foreign_keys=ON;

-- start a new TRANSACTION to let migrator commit it.
BEGIN TRANSACTION;
