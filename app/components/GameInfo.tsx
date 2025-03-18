interface GameInfoProps {
  round: number;
  totalRounds: number;
  wordHint: string;
  time:number;
  button:boolean;
  startRound:()=>void;
}

const GameInfo = ({ round, totalRounds, wordHint , time , startRound , button }: GameInfoProps) => {
  
  return (
    <div className="flex justify-between items-center p-2 bg-white border-b rounded-2xl">
      <div className="sm:text-sm text-xs">Round {round} of {totalRounds}</div>
      <div className="sm:text-lg font-bold tracking-widest text-xs">{wordHint}</div>
      <div className="flex gap-2">
        <button className="text-green-500">👍</button>
        <button className="text-red-500">👎</button>
      </div>
     <div className="sm:text-xl text-xs font-bold">{time} seconds</div>
      <button
          onClick={startRound}
          className={`px-4 py-2 text-white rounded-lg mt-4 sm:text-xl text-xs${!button? 'bg-blue-500' : 'bg-gray-500'}`}
        >
          Start Round
        </button>
    </div>
  );
};

export default GameInfo;