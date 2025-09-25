class ChatApp {
    constructor() {
        this.socket = io();
        this.messagesContainer = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.anonymousNotice = document.getElementById('anonymousNotice');
        this.groupAvatar = document.querySelector('.group-avatar');
        this.emojiBtn = document.getElementById('emojiBtn');
        this.emojiPicker = document.getElementById('emojiPicker');
        
        this.currentUser = this.generateAnonymousName();
        this.userAvatars = new Map();
        this.displayedMessageIds = new Set();
        this.replyCount = 0;
        this.maxReplies = 4;
        
        this.initializeEventListeners();
        this.loadSampleMessages();
        this.setupSocketEvents();
        this.setupEmojiPicker();
        
        this.setupHeaderAnimations();
        setTimeout(() => {
            this.hideAnonymousNotice();
        }, 5000);
    }

    setupEmojiPicker() {
        const emojis = ['😂', '😍', '🥰', '😊', '🤔', '😎', '👍', '❤️', '🔥', '🎉', 
                       '✨', '🌟', '💫', '😢', '😡', '🤯', '🥳', '😴', '🤩', '🙏',
                       '💀', '👀', '💯', '🎊', '🤝', '🙌', '👏', '🎂', '🍻', '⭐'];
        
        const emojiGrid = this.emojiPicker.querySelector('.emoji-grid');
        emojis.forEach(emoji => {
            const emojiItem = document.createElement('div');
            emojiItem.className = 'emoji-item';
            emojiItem.textContent = emoji;
            emojiItem.addEventListener('click', () => {
                this.messageInput.value += emoji;
                this.messageInput.focus();
                this.hideEmojiPicker();
            });
            emojiGrid.appendChild(emojiItem);
        });

        // Click outside to close emoji picker
        document.addEventListener('click', (e) => {
            if (!this.emojiPicker.contains(e.target) && e.target !== this.emojiBtn) {
                this.hideEmojiPicker();
            }
        });
    }

    showEmojiPicker() {
        this.emojiPicker.classList.add('show');
        this.emojiBtn.classList.add('active');
    }

    hideEmojiPicker() {
        this.emojiPicker.classList.remove('show');
        this.emojiBtn.classList.remove('active');
    }

    toggleEmojiPicker() {
        if (this.emojiPicker.classList.contains('show')) {
            this.hideEmojiPicker();
        } else {
            this.showEmojiPicker();
        }
    }

    setupHeaderAnimations() {
        this.groupAvatar.addEventListener('click', () => {
            this.createCelebrationEffect();
        });
    }

    createCelebrationEffect() {
        const emojis = ['🎉', '🎊', '✨', '🌟', '💫', '🔥'];
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                const emoji = document.createElement('div');
                emoji.className = 'celebration';
                emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                emoji.style.left = Math.random() * 100 + '%';
                emoji.style.top = Math.random() * 100 + 'px';
                document.querySelector('.chat-header').appendChild(emoji);
                
                setTimeout(() => emoji.remove(), 1000);
            }, i * 100);
        }
    }

    generateMessageId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }

    generateAnonymousName() {
        const adjectives = ['Mysterious', 'Secret', 'Hidden', 'Unknown', 'Silent', 'Quiet', 'Anonymous', 'Ghost', 'Crazy', 'Funny'];
        const nouns = ['Stranger', 'Visitor', 'Guest', 'User', 'Person', 'Member', 'Chatter', 'Friend', 'Buddy', 'Pal'];
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        return `${adj} ${noun}`;
    }

    getUserAvatar(userName) {
        if (!this.userAvatars.has(userName)) {
            const avatarUrl = this.generateAvatar(userName);
            this.userAvatars.set(userName, avatarUrl);
        }
        return this.userAvatars.get(userName);
    }

    generateAvatar(userName) {
        const styles = ['adventurer', 'avataaars', 'bottts', 'fun-emoji', 'micah', 'lorelei'];
        const style = styles[Math.abs(this.hashCode(userName)) % styles.length];
        const seed = userName.replace(/\s+/g, '');
        return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&radius=50&size=40`;
    }

    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return hash;
    }

    initializeEventListeners() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        this.emojiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleEmojiPicker();
        });

        this.messageInput.addEventListener('input', () => {
            this.socket.emit('typing', { user: this.currentUser });
        });

        setInterval(() => {
            if (Math.random() > 0.8 && this.replyCount < this.maxReplies) {
                const randomUser = this.generateAnonymousName();
                this.showTypingIndicator(randomUser);
            }
        }, 15000);
    }

    setupSocketEvents() {
        this.socket.on('message', (data) => {
            if (!this.displayedMessageIds.has(data.id)) {
                this.displayedMessageIds.add(data.id);
                const isSelf = data.user === this.currentUser && data.isFromCurrentUser;
                this.addMessage(data, isSelf);
            }
        });

        this.socket.on('userTyping', (data) => {
            this.showTypingIndicator(data.user);
        });

        this.socket.on('userStopTyping', () => {
            this.hideTypingIndicator();
        });

        this.socket.on('loadMessages', (messages) => {
            messages.forEach(message => {
                if (!this.displayedMessageIds.has(message.id)) {
                    this.displayedMessageIds.add(message.id);
                    this.addMessage(message, message.user_name === this.currentUser);
                }
            });
        });
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (message) {
            this.replyCount = 0; // Reset reply counter when user sends a new message
            
            const messageId = this.generateMessageId();
            const messageData = {
                id: messageId,
                user: this.currentUser,
                message: message,
                time: new Date().toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit', 
                    hour12: true 
                }).toLowerCase(),
                timestamp: new Date().toLocaleDateString(),
                isFromCurrentUser: true
            };

            this.displayedMessageIds.add(messageId);
            this.addMessage(messageData, true);
            
            this.socket.emit('message', messageData);
            this.messageInput.value = '';
            this.socket.emit('stopTyping');
            this.hideEmojiPicker();
            
            // Simulate multiple replies (2-4 replies)
            const replyCount = Math.floor(Math.random() * 3) + 2; // 2-4 replies
            let delay = 1000;
            
            for (let i = 0; i < replyCount && this.replyCount < this.maxReplies; i++) {
                setTimeout(() => {
                    this.simulateReply();
                    this.replyCount++;
                }, delay);
                delay += Math.random() * 2000 + 1000; // Stagger replies
            }
        }
    }

    simulateReply() {
        const replies = [
            "That's interesting!", "I agree with you!", "Hahahaha!", "Wow, really?", 
            "Tell me more!", "I'm excited too!", "That's awesome!", "Let's do it!",
            "Great point!", "I think so too!", "😂😂😂", "No way!", "That's amazing!",
            "I can't believe it!", "So true!", "Exactly!", "Interesting!", "Yeah!",
            "Nice!", "Cool!", "Awesome!", "Perfect!", "Got it!", "Thanks!", "Wow!"
        ];

        const randomUser = this.generateAnonymousName();
        const messageId = this.generateMessageId();
        const replyData = {
            id: messageId,
            user: randomUser,
            message: replies[Math.floor(Math.random() * replies.length)],
            time: new Date().toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit', 
                hour12: true 
            }).toLowerCase(),
            timestamp: new Date().toLocaleDateString(),
            isFromCurrentUser: false
        };

        this.displayedMessageIds.add(messageId);
        this.addMessage(replyData, false);
        this.socket.emit('message', replyData);
    }

    addMessage(data, isSelf) {
        const existingMessage = document.querySelector(`[data-message-id="${data.id}"]`);
        if (existingMessage) return;

        const messageElement = document.createElement('div');
        messageElement.className = `message ${isSelf ? 'self' : ''}`;
        messageElement.setAttribute('data-message-id', data.id);
        
        const avatarUrl = this.getUserAvatar(data.user);
        const time = data.time.replace(' ', '');
        
        messageElement.innerHTML = `
            <img src="${avatarUrl}" alt="${data.user}" class="message-avatar" onerror="this.src='https://api.dicebear.com/7.x/bottts/svg?seed=default&size=40'">
            <div class="message-content-wrapper">
                <div class="message-header">
                    <div class="sender-info">
                        <span class="sender-name">${data.user}</span>
                        <span class="message-time">${time}</span>
                    </div>
                    ${isSelf ? `
                        <div class="message-status">
                            <span class="status-tick delivered">✓✓</span>
                        </div>
                    ` : ''}
                </div>
                <div class="message-content">
                    ${this.formatMessage(data.message)}
                </div>
            </div>
        `;

        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
        messageElement.style.animation = 'slideInUp 0.3s ease-out';

        // Update status to read after a delay
        if (isSelf) {
            setTimeout(() => {
                const statusElement = messageElement.querySelector('.status-tick');
                if (statusElement) {
                    statusElement.classList.add('read');
                }
            }, 2000);
        }
    }

    formatMessage(message) {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return message.replace(urlRegex, '<a href="$1" target="_blank">$1</a>');
    }

    showTypingIndicator(user = null) {
        let typingIndicator = document.getElementById('typingIndicator');
        if (!typingIndicator && this.replyCount < this.maxReplies) {
            const typingUser = user || this.generateAnonymousName();
            const avatarUrl = this.getUserAvatar(typingUser);
            
            typingIndicator = document.createElement('div');
            typingIndicator.id = 'typingIndicator';
            typingIndicator.className = 'message';
            typingIndicator.innerHTML = `
                <img src="${avatarUrl}" alt="${typingUser}" class="message-avatar" onerror="this.src='https://api.dicebear.com/7.x/bottts/svg?seed=default&size=40'">
                <div class="message-content-wrapper">
                    <div class="message-header">
                        <span class="sender-name">${typingUser}</span>
                    </div>
                    <div class="typing-indicator">
                        <img src="${avatarUrl}" alt="${typingUser}" class="typing-avatar" onerror="this.src='https://api.dicebear.com/7.x/bottts/svg?seed=default&size=30'">
                        <div class="typing-dots">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    </div>
                </div>
            `;
            this.messagesContainer.appendChild(typingIndicator);
            this.scrollToBottom();
        }

        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            this.hideTypingIndicator();
        }, 3000);
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    hideAnonymousNotice() {
        this.anonymousNotice.style.opacity = '0';
        setTimeout(() => {
            this.anonymousNotice.style.display = 'none';
        }, 500);
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    loadSampleMessages() {
        const sampleMessages = [
            {
                id: 'sample1',
                user: "Anonymous",
                message: "Someone order Bornvital!",
                time: "11:35 am"
            },
            {
                id: 'sample2',
                user: "Anonymous",
                message: "hahahahah!!",
                time: "11:38 am"
            },
            {
                id: 'sample3',
                user: "Anonymous",
                message: "I'm Excited For this Event! Ho-Ho",
                time: "11:56 am"
            }
        ];

        sampleMessages.forEach((message, index) => {
            setTimeout(() => {
                if (!this.displayedMessageIds.has(message.id)) {
                    this.displayedMessageIds.add(message.id);
                    this.addMessage(message, false);
                }
            }, index * 300);
        });

        setTimeout(() => {
            this.addDivider("Today");
        }, sampleMessages.length * 300 + 500);
    }

    addDivider(text) {
        const divider = document.createElement('div');
        divider.className = 'message-divider';
        divider.innerHTML = `<span>${text}</span>`;
        this.messagesContainer.appendChild(divider);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});