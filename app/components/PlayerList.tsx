import { Player } from "@/types/types";
interface PlayerListProps {
  players: Player[];
}

const PlayerList = ({ players }: PlayerListProps) => {
  return (
    <div className="w-[70%] bg-white border-r rounded-xl">
      <div className="overflow-y-auto max-h-full w-full">
        {players.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No players yet
          </div>
        ) : (
          players.map((player) => (
            <div
              key={player.id}
              className={`flex items-center justify-between p-2 border-b ${
                player.isDrawing ? 'bg-red-100 font-bold' : ''
              }`}
            >
               {player.avatar && (
                <img
                  src={decodeURIComponent(player.avatar)}
                  alt={player.name}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              )}
              <span className="sm:text-sm text-xs">{player.leader ? "🚩" : ""}{player.name} {player.isDrawing?"🖋️":""}</span>
              <span className="sm:text-sm text-xs">{player.score} pts</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlayerList;
