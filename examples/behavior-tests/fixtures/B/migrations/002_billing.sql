CREATE TABLE billing (user_id bigint PRIMARY KEY REFERENCES users(id), plan text NOT NULL);
