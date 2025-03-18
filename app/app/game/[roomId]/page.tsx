'use client';

import GameInfo from '@/components/GameInfo';
import PlayerList from '@/components/PlayerList';
import ChatBox from '@/components/ChatBox';
import Canvas from '@/components/Canvas';
import { use, useEffect, useRef, useState } from "react";
import { socket } from '@/app/socket';
import { Socket } from 'socket.io-client';
import { useSearchParams } from 'next/navigation';
import { Chat, Player, Round } from '@/types/types';
import toast from 'react-hot-toast';
import Modal from '@/components/Modal';
const Page = ({ params }: { params: Promise<{ roomId: string }> }) => {

    const { roomId } = use(params);
    const searchParams = useSearchParams();

    const name = searchParams.get('name');
    const avatar = searchParams.get('avatar');


    const [chat, setChat] = useState<Chat[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    // const [wordHint, setWordHint] = useState<string>('');
    const [round, setRound] = useState<number>(0);
    const [isDrawing, setIsDrawing] = useState<boolean>(false);
    const [timer, setTimer] = useState<number>(0);
    const [word, setWord] = useState<string>('________');
    const [maxRound , setMaxRound] = useState<number>(3);
    const [playing, setPlaying] = useState<boolean>(false);
    const [winner , setWinner] = useState<Player>()
    const [canDraw , setCanDraw] = useState<boolean>(false)


    const [gameEnded, setGameEnded] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalDetails , setModalDetails] = useState<string[]>([])

    
    const timerRef =  useRef<any>(null)
    const playerRef = useRef<Player[]>([])
    const gameGoing = useRef<boolean>(false)
    const selfPlayerData = useRef<string>(null)


    const [isConnected, setIsConnected] = useState(false);
    const [transport, setTransport] = useState("N/A");



    const joinRoom = (socket: Socket) => {
        console.clear()
        console.log("Joining room with room Id :: " , roomId , " and name :: " , name)
        const avatar = localStorage.getItem('avatar');


        roomId && socket.emit('joinRoom', { roomId, name , avatar });
    }

    const getUid = (uid:string)=>{
        selfPlayerData.current = uid;

    }

    const playersUpdated = (updatedPlayers: Player[], newPlayer: Player) => {
        playerRef.current = updatedPlayers
        setPlayers(updatedPlayers);
        console.log("new players :: " , newPlayer)
        toast(`${newPlayer.name} joined ` , {duration:3000 , icon:"👋" , ariaProps: {
            role: 'status',
            'aria-live': 'polite',
          },})
    }
    const roundEnded = (scoreBoard: Player[] , word:string) => {
        setPlayers(scoreBoard)
        setWord(word)
        toast("Next guy turn starts in 10 seconds " , {duration:10000})
        clearInterval(timerRef.current)
        setTimer(10)
        timerRef.current = setInterval(() => {
            setTimer((prevTime) => {
              if (prevTime === 0) {
                clearInterval(timerRef.current); 
                return 0;
              }
              return prevTime - 1; 
            });
          }, 1000);
        setTimeout(()=> {
                resetDrawingStatus()
                // socket.emit("startRound" , roomId)
            } , 10000)

    }

    const gameEndFunc = (winner: Player[]) => {
        // setWinner(winner);
        setGameEnded(true);
        setPlaying(false);
        const winners = sortPlayersByScore(winner)
        const w = winners.map(w=>`${w.name} - ${w.score}`).join("\n")
        setModalDetails(["Player Won " , w])
        setIsModalOpen(true)
        resetDrawingStatus()
    }

    const halfTime = () => {
        setTimer(30)
    }

    const cannotStart = (message:string)=>{
        toast(message , {duration:2000 , icon:"❌"})

    }

    const timeHandler = (time:any)=>{
        setTimer(time)
    }


    const chatUpdated = (chat1: { playerId: string, message?: string, guess?: string }) => {
        const players = playerRef.current
        players.map((player) => {
            if(player.id===chat1.playerId){
                if (chat1.guess) {

                    setChat((prev) => [
                        ...prev,
                        { playerId: player.id, username: player.name, message: `${player.name} Got Correct Guess`, color: true },
                      ]);
    
                 } else {
                        setChat(prev=>[...prev , {playerId:chat1.playerId , username: player.name , message:chat1.message??"empty" , color:false}])
    
                    
                  }
            }
        })
    }

    const handleWord = (word:string)=>{
        setModalDetails(["Your Word" , word])
        setIsModalOpen(true)
        setWord(word)
    }

    const resetDrawingStatus = () => {
        setPlayers((prev) =>
          prev.map((player) => ({ ...player, isDrawing: false }))
        );
      };
      



    const roundStarted = (roundData: Round) => {
        if(!playing) setPlaying(true)
        toast("Round started !!! 🚀🚀🚀" , {duration:10000}) 

        setRound(roundData.currentRound);
        setWord(roundData.wordHint);
        setTimer(roundData.roundTime);
        gameGoing.current = true;

        if(roundData.drawerId===selfPlayerData.current) setCanDraw(true)
        else setCanDraw(false)

        setMaxRound(roundData.maxRounds)

        setPlayers((prev) =>
            prev.map((player) =>
              player.id === roundData.drawerId
                ? { ...player, isDrawing: true }
                : player
            )
          );

    }
    const startRound = () =>{
        socket.emit('startRound' , roomId);
        setPlaying(true);
    }
    const sendMessage = (message:string)=>{
        socket.emit("guess" , {roomId , guess:message})
    }
    const sortPlayersByScore = (players: Player[]) => {
        return [...players]
          .sort((a, b) => b.score - a.score)
      };


    useEffect(() => {
        if (socket.connected) {
            onConnect();
            console.log("Joining socket")
            joinRoom(socket)
        }
        
        

        function onConnect() {
            setIsConnected(true);
            setTransport(socket.io.engine.transport.name);

            socket.io.engine.on("upgrade", (transport) => {
                setTransport(transport.name);
            });
        }

        function onDisconnect() {
            setIsConnected(false);
            setTransport("N/A");
        }


        socket.on("connect", onConnect);
        socket.on("uid" , getUid)
        socket.on('updatePlayers', playersUpdated);
        socket.on('roundStarted' , roundStarted)
        socket.on("word" , handleWord)
        socket.on('halwayReached' , halfTime);
        socket.on("correctGuess" , chatUpdated);
        socket.on('chat' , chatUpdated)
        socket.on("disconnect", onDisconnect);
        socket.on('roundEnded' , roundEnded)
        socket.on('gameEnded' , gameEndFunc)
        socket.on("cannotStart" , cannotStart)
        socket.on("time" , timeHandler);
        return () => {
            console.log("Returned ::  ")
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("uid" , getUid)
            socket.off('updatePlayers', playersUpdated);
            socket.off('roundStarted' , roundStarted)
            socket.off("word" , handleWord)
            socket.off('halwayReached' , halfTime);
            socket.off("correctGuess" , chatUpdated);
            socket.off('chat' , chatUpdated)
            socket.off('roundEnded' , roundEnded)
            socket.off('gameEnded' , gameEndFunc)
            socket.off("cannotStart" , cannotStart)
            socket.off("time" , timeHandler);
            socket.disconnect()

        };
    }, []);

    return (
        <div className='sm:p-10 p-5 max-w-screen'>
            <GameInfo round={round} totalRounds={maxRound} wordHint={word} time={timer} startRound={startRound} button={playing} />
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-4 max-h-screen mt-5">
                <div className="w-[50vw] sm:w-[25vw] col-span-3 order-2 sm:order-1 flex justify-center items-center">
                    <PlayerList players={players} />
                </div>

                <div className="col-span-6  h-full order-1 sm:order-2 flex justify-center items-center sm:p-0 p-10 sm:w-full w-screen">
                    <Canvas roomId={roomId} socket={socket} canDraw={canDraw} />
                </div>

                <div className="col-span-3 sm:max-h-[60vh] max-h-[25vh] order-3 sm:order-3">
                    <ChatBox messages={chat} onSendMessage={sendMessage} canChat={canDraw} />
                </div>
            </div>

            {isModalOpen && (
               <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalDetails[0]} children={modalDetails[1]} />
            )}
        </div>

    );
};

export default Page;
