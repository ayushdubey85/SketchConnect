"use client"


// components/Header.tsx
import React from 'react';

const Header = ({ round, totalRounds, timer }:any) => {
  return (
    <div className="flex justify-between items-center p-4 bg-gray-800 text-white">
      <div>skribbl.io#</div>
      <div>Round {round} of {totalRounds}</div>
      <div>{timer}</div>
    </div>
  );
};

export default Header;