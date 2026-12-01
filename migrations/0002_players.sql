-- O id opaco de cada conta (change duelo-com-amigos): aleatório, criado na primeira vez que a conta aparece na lista de
-- amigos e nunca trocado. É a chave do placar e o endereço do PvP; o e-mail nunca sai do servidor.
CREATE TABLE players (
  email      TEXT PRIMARY KEY,
  id         TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
