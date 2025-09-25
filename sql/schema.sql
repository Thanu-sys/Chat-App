CREATE DATABASE IF NOT EXISTS chat_app;
USE chat_app;

CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(255) PRIMARY KEY,
    user_name VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    message_time VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample messages with unique IDs
INSERT INTO messages (id, user_name, message, message_time) VALUES
('sample1', 'Anonymous', 'Someone order Bornvital!', '11:35 AM'),
('sample2', 'Anonymous', 'hahahahah!!', '11:38 AM'),
('sample3', 'Anonymous', 'I''m Excited For this Event! Ho-Ho', '11:56 AM'),
('sample4', 'Anonymous', 'Hello!', '12:35 PM'),
('sample5', 'Anonymous', 'Yesssss!!!!!!!', '12:42 PM'),
('sample6', 'Keyboard', 'Maybe I am not attending this event!', '1:36 PM'),
('sample7', 'Kirtidan Gadhvi', 'We have Surprise For you!!', '11:35 AM');