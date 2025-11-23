import { useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, User, Loader2, Plus } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { useChat } from '@/context/chatContext'

export default function Chat() {
  const navigate = useNavigate()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { messages, input, isLoading, setInput, handleSend, startNewConversation } = useChat()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-screen w-[380px] bg-white p-3">
      <Card className="flex flex-col h-full border border-black mx-auto w-full">
        <CardHeader className="border-b border-black px-3 py-2 bg-white">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-semibold text-black tracking-tight">
              Tab Assistant
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={startNewConversation}
                disabled={isLoading}
                className="h-5 w-5 p-0 hover:bg-black hover:text-white relative group"
              >
                <Plus className="h-3 w-3" />
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-black text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  Start new chat
                </div>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/profile')}
                className="h-5 w-5 p-0 hover:bg-black hover:text-white"
              >
                <User className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 bg-white flex flex-col">
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center mb-1">
                  <Send className="h-3 w-3 text-white" />
                </div>
                <p className="text-xs text-black font-medium">
                  Ask about this tab
                </p>
                <p className="text-xs text-black mt-1">
                  Start a conversation
                </p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-2.5 py-1.5 ${
                    message.sender === 'user'
                      ? 'bg-black text-white'
                      : 'bg-white text-black border border-black'
                  }`}
                >
                  <p className="text-xs leading-snug whitespace-pre-wrap">{message.text}</p>
                  <p className={`text-[9px] mt-0.5 ${
                    message.sender === 'user' ? 'text-white' : 'text-black'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-black text-black rounded-lg px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Loader2 className="h-2.5 w-2.5 animate-spin text-black" />
                    <span className="text-xs text-black">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-black bg-white p-3 mt-auto">
            <div className="flex items-center gap-1.5">
              <Input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about this tab..."
                className="flex-1 h-8 text-xs border-black focus:border-black focus:ring-black"
              />
              <Button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                size="sm"
                className="h-8 w-8 p-0 bg-black hover:bg-black disabled:bg-black disabled:opacity-30"
              >
                {isLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin text-white" />
                ) : (
                  <Send className="h-3 w-3 text-white" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}