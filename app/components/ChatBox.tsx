"use client"

import { Chat } from '@/types/types';
import { useState } from 'react';



interface ChatBoxProps {
  messages: Chat[];
  onSendMessage: (message: string) => void;
  canChat: boolean;
}

const ChatBox = ({ messages, onSendMessage , canChat }: ChatBoxProps) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim() !== '') {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col border-t h-full bg-gray-400 w-full">
      <div className="flex-1 overflow-y-auto p-2 bg-gray-100">
        {messages.map((msg , index) => (
          <div key={msg.playerId+"-"+index} className={`sm:text-sm text-xs ${msg.color==true?'bg-green-500' : 'bg-white'}`}>
            <strong>{msg.username}: </strong>
            {msg.message}
          </div>
        ))}
      </div>
      <div className=" flex border-t p-2">
        <input

          type="text"
          disabled={canChat}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="sm:w-3/4 w-3/6 sm:text-sm text-xs"
          placeholder="Type your guess here..."
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button
          onClick={handleSend}
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded-md sm:text-sm text-xs"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
