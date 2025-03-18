'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createAvatar } from '@dicebear/core';
import { adventurer } from '@dicebear/collection';
const HomeForm = () => {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [avatar, setAvatar] = useState<string>(''); 

  const router = useRouter();

  const createRoom = () => {
    if (!name.trim()) return alert('Please enter your name.');
    const newRoomId = Math.random().toString(36).substring(2, 8); 
    router.push(`/game/${newRoomId}?name=${name}`);
    localStorage.setItem('avatar', encodeURIComponent(avatar));

  };

  const joinRoom = () => {
    if (!name.trim()) return alert('Please enter your name.');
    if (!roomId.trim()) return alert('Please enter a room ID.');
    // router.push(`/game/${roomId}?name=${name}`);
    router.push(`/game/${roomId}?name=${name}`);
    localStorage.setItem('avatar', encodeURIComponent(avatar));


  };
  useEffect(() => {
    generateAvatar();
  }, []);

  const generateAvatar = () => {
    const seed = Math.random().toString(36).substring(2, 15)
    const avatar = createAvatar(adventurer, {
      seed: seed,
      size: 80,
      backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9'], 
    }).toDataUri();

    setAvatar(avatar);
  };
  
  return (
    <div className="flex flex-col gap-4 p-6 border rounded-xl shadow-lg bg-white w-full max-w-sm">
      {/* Avatar Section */}
      <div className="flex flex-col items-center gap-2">
        {avatar && (
          <img
            src={avatar}
            alt="Your Avatar"
            className="w-20 h-20 rounded-full border-2 border-blue-200"
          />
        )}
        <button
          onClick={generateAvatar}
          className="text-sm text-blue-500 hover:text-blue-600"
        >
          Generate New Avatar
        </button>
      </div>

      {/* Name Input */}
      <input
        type="text"
        placeholder="Enter your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {/* Room ID Input */}
      <input
        type="text"
        placeholder="Room ID (if joining)"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
        className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {/* Buttons */}
      <button
        onClick={joinRoom}
        className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition"
      >
        Join Room
      </button>
      <button
        onClick={createRoom}
        className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition"
      >
        Create Room
      </button>
    </div>
  );
};

export default HomeForm;
