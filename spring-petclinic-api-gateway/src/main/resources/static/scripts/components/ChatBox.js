/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. The chat is opt-in (?chat=on) and rendered only when
 * genai-service answers its health check; it starts collapsed, so it no longer covers page content; errors
 * stay inside the chat; data-testid attributes.
 */
import { nextTick, onMounted, ref, watch } from 'vue';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

import { jsonRequest, request } from '../api/client.js';

function renderMarkdown(content) {
    return DOMPurify.sanitize(marked.parse(content));
}

export const ChatBox = {
    setup() {
        const storageKey = 'petclinic.chat.messages';
        const enabledKey = 'petclinic.chat.enabled';
        const available = ref(false);
        const minimized = ref(true);
        const message = ref('');
        const messages = ref([]);
        const messageContainer = ref(null);

        function save() {
            localStorage.setItem(storageKey, JSON.stringify(messages.value));
        }

        function scrollToBottom() {
            nextTick(() => {
                if (messageContainer.value) {
                    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
                }
            });
        }

        function toggle() {
            minimized.value = !minimized.value;
            scrollToBottom();
        }

        async function send() {
            const query = message.value.trim();
            if (!query) {
                return;
            }

            messages.value.push({
                author: 'user',
                content: query
            });
            message.value = '';
            scrollToBottom();

            try {
                const answer = await request('/api/genai/chatclient', jsonRequest('POST', query));
                messages.value.push({
                    author: 'bot',
                    content: answer
                });
            } catch {
                messages.value.push({
                    author: 'bot',
                    content: 'Chat is currently unavailable'
                });
            }
            scrollToBottom();
        }

        onMounted(async () => {
            // Opt-in: open any page with ?chat=on (or ?chat=off) once; the choice is remembered in this browser.
            // Without it no request goes to genai-service, so pages make no failing calls when it is not running.
            const choice = new URLSearchParams(window.location.search).get('chat');
            if (choice === 'on' || choice === 'off') {
                localStorage.setItem(enabledKey, String(choice === 'on'));
            }
            if (localStorage.getItem(enabledKey) !== 'true') {
                return;
            }

            try {
                await request('/api/genai/actuator/health');
                available.value = true;
            } catch {
                // genai-service is optional (Docker Compose "extras" profile): no chat when it is not running.
                return;
            }

            try {
                const savedMessages = JSON.parse(localStorage.getItem(storageKey) || '[]');
                if (Array.isArray(savedMessages)) {
                    messages.value = savedMessages.filter((entry) =>
                        entry && (entry.author === 'user' || entry.author === 'bot') && typeof entry.content === 'string');
                }
            } catch {
                // Corrupted saved conversation: discard it and start with an empty chat.
                localStorage.removeItem(storageKey);
            }
        });

        watch(messages, save, {
            deep: true
        });

        return {
            available,
            minimized,
            message,
            messages,
            messageContainer,
            renderMarkdown,
            toggle,
            send
        };
    },
    template: `
        <aside v-if="available" class="chatbox" :class="{ minimized: minimized }" aria-label="Chat assistant" data-testid="chat">
            <button class="chatbox-header" type="button" :aria-expanded="String(!minimized)" data-testid="chat-toggle" @click="toggle">
                <span class="fa fa-comments" aria-hidden="true"></span>
                <span>{{ minimized ? 'Chat with us' : 'Close chat' }}</span>
            </button>
            <div v-if="!minimized">
                <div ref="messageContainer" class="chatbox-messages" data-testid="chat-messages">
                    <div v-for="(chatMessage, index) in messages" :key="index" class="chat-bubble" :class="chatMessage.author" v-html="renderMarkdown(chatMessage.content)"></div>
                </div>
                <form class="chatbox-footer" @submit.prevent="send">
                    <label class="visually-hidden" for="chat-message">Chat message</label>
                    <input id="chat-message" v-model="message" class="form-control" name="message" type="text" placeholder="Type a message..." data-testid="chat-input">
                    <button class="btn btn-primary" type="submit" data-testid="chat-send">Send</button>
                </form>
            </div>
        </aside>`
};
