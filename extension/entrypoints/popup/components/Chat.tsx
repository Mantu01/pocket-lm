import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Plus, Send, Loader2 } from 'lucide-react';
import { apiClient, streamChat } from '../utils/api';
import MarkdownPreview from './MarkdownPreview';

interface ChatProps {
  onNavigateToProfile: () => void;
}

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
}

const Chat: React.FC<ChatProps> = ({ onNavigateToProfile }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const streamingRef = useRef(false);

  useEffect(() => {
    const getCurrentUrl = async () => {
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs[0]?.url) {
          const url = tabs[0].url;
          setCurrentUrl(url);
          if (url && !url.startsWith('chrome://') && !url.startsWith('chrome-extension://')) {
            setIsScraping(true);
            try {
              await apiClient('POST', '/api/chat/scrape', { url });
            } catch (error) {
              console.error('Failed to scrape:', error);
            } finally {
              setIsScraping(false);
            }
          }
        }
      } catch (error) {
        console.error('Failed to get current URL:', error);
      }
    };
    getCurrentUrl();
  }, []);

  const handleStartNewChat = () => {
    setMessages([]);
    setInputText('');
    streamingRef.current = false;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading || streamingRef.current || !currentUrl) return;

    const userMessage: Message = {
      id: Date.now(),
      text: inputText,
      sender: 'user'
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = inputText;
    setInputText('');
    setIsLoading(true);
    streamingRef.current = true;

    const aiMessageId = Date.now() + 1;
    setMessages(prev => [...prev, { id: aiMessageId, text: '', sender: 'ai' }]);

    const conversation = messages
      .filter(m => m.text)
      .map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

    let accumulatedText = '';

    await streamChat(
      messageText,
      conversation,
      currentUrl,
      (chunk) => {
        accumulatedText += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, text: accumulatedText }
            : msg
        ));
      },
      (error) => {
        console.error('Stream error:', error);
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, text: msg.text || 'Error: Failed to get response' }
            : msg
        ));
        setIsLoading(false);
        streamingRef.current = false;
      },
      () => {
        setIsLoading(false);
        streamingRef.current = false;
      }
    );
  };

  return (
    <div className="flex flex-col h-150 w-100 bg-white">
      <div className="border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold text-black">Chat</h1>
          {isScraping && (
            <p className="text-xs text-gray-500 mt-1">Scraping current page...</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleStartNewChat}
            disabled={isLoading}
            className="px-3 py-1.5 bg-black text-white rounded text-sm hover:bg-gray-800 flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </button>
          <button
            onClick={onNavigateToProfile}
            className="px-3 py-1.5 border border-gray-300 rounded text-sm hover:bg-gray-50"
          >
            Profile
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquare className="h-12 w-12 mb-4 text-gray-400" />
            <p className="text-center">Start a new conversation</p>
            <p className="text-sm text-center mt-2">Ask anything about the current page</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-black'
                }`}
              >
                <MarkdownPreview markdown={message.text} className="text-sm whitespace-pre-wrap"/>
                {message.sender === 'ai' && !message.text && isLoading && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black text-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 flex items-center gap-1 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;

