"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { Socket } from "socket.io-client";
import { useWindowSize } from 'react-use';

interface CanvasProps {
  roomId: string;
  socket: Socket;
  canDraw: boolean;
}

const Canvas = ({ roomId, socket, canDraw }: CanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(4);
  const { width, height } = useWindowSize();

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isMobile = useMemo(() => width <= 768, [width]);

  const canvasDimensions = useMemo(() => {
    if (typeof window === 'undefined') return { width: 0, height: 0 }; 
    const ratio = window.devicePixelRatio || 1;
    return {
      width: width * 0.47 * ratio,
      height: (isMobile ? height * 0.4 : height * 0.6) * ratio,
    };
  }, [width, height, isMobile]);

  useEffect(() => {
    if (!isMounted) return; 

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      canvas.width = canvasDimensions.width;
      canvas.height = canvasDimensions.height;

      const ratio = window.devicePixelRatio || 1;
      ctx.scale(ratio, ratio);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;

      ctxRef.current = ctx;

      const startPathHandler = ({ x, y }: { x: number; y: number }) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
      };

      const drawLineHandler = ({ x, y, color, width }: { x: number; y: number; color: string; width: number }) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineTo(x, y);
        ctx.stroke();
      };

      const setConfigHandler = ({ color, width }: { color: string; width: number }) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
      };

      const clearCanvasHandler = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        clearCanvas();
      };

      socket.on("startPath", startPathHandler);
      socket.on("drawLine", drawLineHandler);
      socket.on("setConfig", setConfigHandler);
      socket.on("clearCanvas", clearCanvasHandler);
      socket.on('roundEnded', clearCanvasHandler);

      return () => {
        socket.off("startPath", startPathHandler);
        socket.off("drawLine", drawLineHandler);
        socket.off("setConfig", setConfigHandler);
        socket.off("clearCanvas", clearCanvasHandler);
        socket.off('roundEnded', clearCanvasHandler);
      };
    }
  }, [canvasDimensions, socket, color, lineWidth, isMounted]); 

  const startDrawing = (x: number, y: number) => {
    if (!canDraw) return;
    if (!ctxRef.current) return;
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(x, y);
    setIsDrawing(true);
    socket.emit("startPath", { roomId, x, y });
  };

  const draw = (x: number, y: number) => {
    if (!canDraw) return;
    if (!isDrawing || !ctxRef.current) return;
    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();

    socket.emit("drawLine", {
      roomId,
      x,
      y,
      color,
      width: lineWidth,
    });
  };

  const stopDrawing = () => setIsDrawing(false);

  const handleMouseDown = (e: React.MouseEvent) =>
    startDrawing(e.nativeEvent.offsetX, e.nativeEvent.offsetY);

  const handleMouseMove = (e: React.MouseEvent) =>
    draw(e.nativeEvent.offsetX, e.nativeEvent.offsetY);

  const handleMouseUp = () => stopDrawing();

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      startDrawing(touch.clientX - rect.left, touch.clientY - rect.top);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      draw(touch.clientX - rect.left, touch.clientY - rect.top);
    }
  };

  const handleTouchEnd = () => stopDrawing();

  const changeColor = (newColor: string) => {
    setColor(newColor);
    if (ctxRef.current) {
      ctxRef.current.strokeStyle = newColor;
    }
    socket.emit("setConfig", { roomId, color: newColor, width: lineWidth });
  };

  const changeWidth = (newWidth: number) => {
    setLineWidth(newWidth);
    if (ctxRef.current) {
      ctxRef.current.lineWidth = newWidth;
    }
    socket.emit("setConfig", { roomId, color, width: newWidth });
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      if (ctxRef.current) { ctxRef.current.lineWidth = lineWidth; ctxRef.current.strokeStyle = color; }
      ctxRef.current?.clearRect(0, 0, canvas.width, canvas.height);
      socket.emit("clearCanvas", { roomId });
    }
  };
  if (!isMounted) return null;
  return (
    <div className="flex flex-col w-full h-full">
    
      <div className="flex items-center justify-between p-2 bg-gray-100 border-b">
        
        <div className="flex items-center">
          <label className="mr-2">🎨 Color:</label>
          <input
            type="color"
            value={color}
            onChange={(e) => changeColor(e.target.value)}
            className="w-10 h-10 border rounded"
          />
        </div>

        <div className="flex items-center">
          <label className="mr-2">✏️ Width:</label>
          <input
            type="range"
            min="1"
            max="20"
            value={lineWidth}
            onChange={(e) => changeWidth(Number(e.target.value))}
            className="w-24"
          />
          <span className="ml-2">{lineWidth}px</span>
        </div>

        <button
          onClick={clearCanvas}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          🗑️ Clear
        </button>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full border rounded-md bg-white"
        style={{
          width: `${isMobile?width*0.5 : width*0.5} px`,
          height: `${isMobile ? height * 0.3 : height * 0.6}px`, 
          touchAction: "none", 
        }}
      />
    </div>
  );
};

export default Canvas;