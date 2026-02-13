import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { RotateCcw } from 'lucide-react';

interface DrawingCanvasProps {
  width: number;
  height: number;
  onDrawStart?: () => void;
  onDrawEnd?: () => void;
  guideChar?: string; // Character to show in background for tracing
  showGuide?: boolean;
}

export interface DrawingCanvasHandle {
  getImageData: () => string;
  clear: () => void;
}

const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(({ 
  width, 
  height, 
  onDrawStart, 
  onDrawEnd,
  guideChar = '',
  showGuide = false
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

  useImperativeHandle(ref, () => ({
    getImageData: () => {
      if (canvasRef.current) {
        // We need to return the image without the guide if possible, 
        // or just the strokes. 
        // For simplicity, we grab the current canvas state. 
        // Note: The guide is HTML behind the canvas, so toDataURL only grabs strokes. Perfect.
        return canvasRef.current.toDataURL('image/png');
      }
      return '';
    },
    clear: clearCanvas
  }));

  useEffect(() => {
    if (canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.lineWidth = 12; // Thicker stroke for hiragana
        context.strokeStyle = '#1e293b'; // Slate 800
        setCtx(context);
        clearCanvas(); 
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearCanvas = () => {
    if (canvasRef.current && ctx) {
      ctx.clearRect(0, 0, width, height);
      // We don't fill rect white here so the background guide shows through
      // But we need a white background for the exported image usually.
      // Strategy: The canvas is transparent. The container has white bg.
      // When exporting, we might need to composite, but standard toDataURL on transparent PNG is fine for Gemini.
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!ctx) return;
    setIsDrawing(true);
    onDrawStart?.();
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !ctx) return;
    e.preventDefault(); // Prevent scrolling on touch
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || !ctx) return;
    setIsDrawing(false);
    ctx.closePath();
    onDrawEnd?.();
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  return (
    <div className="relative inline-block rounded-lg shadow-inner overflow-hidden border-2 border-slate-200 bg-white">
      {/* Background Guide Layer */}
      {showGuide && guideChar && (
        <div 
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          style={{ width, height }}
        >
          <span className="text-[200px] font-serif text-slate-200 opacity-60 leading-none pb-4">
            {guideChar}
          </span>
        </div>
      )}

      {/* Grid Lines Layer (Always visible but faint) */}
      <div className="absolute inset-0 pointer-events-none">
         <svg width={width} height={height} className="opacity-20">
           <line x1={width/2} y1={0} x2={width/2} y2={height} stroke="#94a3b8" strokeDasharray="5,5" />
           <line x1={0} y1={height/2} x2={width} y2={height/2} stroke="#94a3b8" strokeDasharray="5,5" />
         </svg>
      </div>

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="relative z-10 touch-none cursor-crosshair bg-transparent"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      
      <div className="absolute bottom-2 right-2 z-20 flex gap-2">
         <button 
           onClick={clearCanvas}
           className="p-2 bg-white/80 backdrop-blur text-slate-600 rounded-full hover:bg-slate-100 hover:text-red-500 transition-colors shadow-sm border border-slate-200"
           title="Clear Canvas"
         >
           <RotateCcw size={18} />
         </button>
      </div>
    </div>
  );
});

export default DrawingCanvas;
