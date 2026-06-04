-- seed.sql
-- Inserción de usuarios de prueba (contraseñas hasheadas para 'password123', asumiendo werkzeug.security.generate_password_hash default pbkdf2:sha256)
-- Para simplificar la inserción manual, usaremos un hash conocido de "password123":
-- scrypt:32768:8:1$vT0K3rP2Qd9jW8m5$84c4a631168f237f8d689fb0c62e5b7e214d0263309995c69996614a9b4009a632bc3952f416c1a5ed176c12b694c96b7cd4f02898b5ab3b4df9d36353d2d109
INSERT INTO users (username, email, password_hash, avatar_url) VALUES 
('alice', 'alice@example.com', 'scrypt:32768:8:1$vT0K3rP2Qd9jW8m5$84c4a631168f237f8d689fb0c62e5b7e214d0263309995c69996614a9b4009a632bc3952f416c1a5ed176c12b694c96b7cd4f02898b5ab3b4df9d36353d2d109', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice'),
('bob', 'bob@example.com', 'scrypt:32768:8:1$vT0K3rP2Qd9jW8m5$84c4a631168f237f8d689fb0c62e5b7e214d0263309995c69996614a9b4009a632bc3952f416c1a5ed176c12b694c96b7cd4f02898b5ab3b4df9d36353d2d109', 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob'),
('charlie', 'charlie@example.com', 'scrypt:32768:8:1$vT0K3rP2Qd9jW8m5$84c4a631168f237f8d689fb0c62e5b7e214d0263309995c69996614a9b4009a632bc3952f416c1a5ed176c12b694c96b7cd4f02898b5ab3b4df9d36353d2d109', 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie')
ON CONFLICT DO NOTHING;

INSERT INTO user_presence (user_id, status) VALUES 
(1, 'offline'),
(2, 'offline'),
(3, 'offline')
ON CONFLICT DO NOTHING;

-- Crear una conversación privada entre Alice y Bob
INSERT INTO conversations (id, is_group) VALUES (1, false) ON CONFLICT DO NOTHING;
INSERT INTO conversation_participants (conversation_id, user_id) VALUES (1, 1), (1, 2) ON CONFLICT DO NOTHING;

-- Crear un grupo
INSERT INTO conversations (id, is_group, name) VALUES (2, true, 'Proyecto EstruLlamo') ON CONFLICT DO NOTHING;
INSERT INTO conversation_participants (conversation_id, user_id) VALUES (2, 1), (2, 2), (2, 3) ON CONFLICT DO NOTHING;

-- Mensajes de prueba
INSERT INTO messages (id, conversation_id, sender_id, content) VALUES 
(1, 1, 1, '¡Hola Bob! ¿Cómo estás?'),
(2, 1, 2, '¡Hola Alice! Todo bien, ¿y tú?'),
(3, 2, 3, 'Hola equipo, bienvenidos al grupo del proyecto.')
ON CONFLICT DO NOTHING;
