package  
{
	import view.BitmapCanvas;
    import view.ExpandingCircle;

    import utils.Colour;
    
    import controller.*;
    
    import widgets.Spectrometer;
    
    import com.greensock.plugins.GlowFilterPlugin;
    import com.greensock.plugins.TweenPlugin;
    
    import model.sync.*;
    
    import flash.display.DisplayObject;
    import flash.display.Shape;
    import flash.display.Sprite;
    import flash.events.Event;
    import flash.events.KeyboardEvent;
    import flash.events.TimerEvent;
    import flash.geom.Point;
    import flash.text.TextField;
    import flash.text.TextFieldAutoSize;
    import flash.text.TextFormat;
    import flash.utils.*;        

    /**
     * @author Alastair Dant
     */
    public class Zombies extends Sprite 
    {
        private static const OFFSET : Number = 2 * Math.PI / 24;

        private var clock : Timer;
        private var tunnel : Sprite;
        private var spectrometer : Spectrometer;
        private var readout : TextField;
        private var cx : Number;
        private var cy : Number;
        private var w: Number = 512;
        private var h: Number = 384;
        private var tunnelMask : Shape;
        
        private var gridLines: Shape;
        private var smallRadius : Number;
        private var largeRadius : Number;
        private var angles : Array;
        private var colours : Array;
        
        private var mic: ProcessMicroPhone;

		private var bitmapCanvas:BitmapCanvas;
		
		private var container: Sprite;
		
        private var syncer: Syncer;
        private var syncOffset: Number;
        private var song: Song;
        
        private var lastTick: Number;
		
		private static const PIXEL_SIZE:int = 3 ;
		
        public function Zombies()
        {
			if (stage) start();
			else addEventListener( Event.ADDED_TO_STAGE, start );
		}

        
        public function start(e: Event = null) : void
        {
        	syncWithServer();
        }
		
        public function syncWithServer(): void
        {
        	syncer = new Syncer();
        	syncer.sync(syncComplete);
        }
        
        public function syncComplete(): void
        {
        	syncOffset = syncer.getOffset();
        	song = new Song();
        	song.load("http://murderdeathkitty.net/output/zombie/song.txt", startGame);
        }
        public function startGame(): void
        {
			removeEventListener(Event.ADDED_TO_STAGE, start);
			
            //TweenPlugin.activate([GlowFilterPlugin]);
			/*			w = 512;
			h =
			*/
            w = stage.stageWidth;
            h = stage.stageHeight;
			
			bitmapCanvas = new BitmapCanvas( w, h, false, 0, PIXEL_SIZE);
			addChild( bitmapCanvas );

			
			/*
			tunnelMask = new Shape();
			tunnelMask.graphics.beginFill(0);
            tunnelMask.graphics.drawCircle(cx, cy, largeRadius);
            tunnelMask.graphics.endFill();
        	
            tunnel.mask = tunnelMask;
			*/
			tunnel = new Sprite();
			container = new Sprite();
			container.addChild(tunnel);
			bitmapCanvas.setSprite( container );

            mic = new ProcessMicroPhone();
            mic.startRecording();
        	
            clock = new Timer(250, 0);
            clock.addEventListener(TimerEvent.TIMER, timerHandler);
            clock.start();
        	
            cx = w / 2;
            cy = h / 2;	
        	
            smallRadius = 30;
            largeRadius = Math.min(cx, cy) - 30;
			
        	spectrometer = new Spectrometer(largeRadius);
            readout = new TextField();
			
      
        	
            spectrometer.x = cx;
            spectrometer.y = cy;
        	
           	container.addChild(spectrometer);
           
            readout.textColor = 0xFFFFFF;
            readout.defaultTextFormat = new TextFormat("Courier");
            readout.autoSize = TextFieldAutoSize.LEFT;
        	
            setupKeys();
            setupAngles();
            setupColours();
            setupGrid();
            
            lastTick = getServerTime();
            
            addEventListener(Event.ENTER_FRAME, onEnterFrame);
        }

        private function setupAngles() : void
        {
            angles = [];
        	
            for (var i : int = 0;i < 12; i++) 
            {
                angles[i] = 30 * i;
            }
        }

        private function setupColours() : void
        {
            colours = [];
        	
            for (var i : int = 0;i < 12; i++) 
            {
                colours[i] = Colour.hsb2rgb(angles[i], 1, 1);
            }
        }

        private function setupKeys() : void
        {
            stage.addEventListener(KeyboardEvent.KEY_DOWN, handleKeyPress);
        }
        
        private function setupGrid(): void
        {
        	gridLines = new Shape();
        	for(var i: Number = 0; i < 12; ++i){
        		addGridLine(gridLines, 2*Math.PI*(i+0.5)/12);
        	}
        	gridLines.x = cx;
        	gridLines.y = cy;
        	addChild(gridLines);
        }

        private function handleKeyPress(keyEvent : KeyboardEvent) : void
        {
            if (keyEvent.keyCode == 37) 
            {
                spectrometer.pointer.rotation -= 30;
            } 
            else if (keyEvent.keyCode == 39) 
            {
                spectrometer.pointer.rotation += 30;
            }
        }
        
        private function timerHandler(e: Event): void
        {
        	spawnCircle(false, 0, 4);
        }

        private function spawnCircle(newNote: Boolean, note: Number, duration: Number) : void
        {
            //var newNote : Boolean 			= (Math.round(12 * Math.random()) == 1);
            var circle : ExpandingCircle 	= new ExpandingCircle();
        	var circleColour:uint 			= (newNote) ? 0xFFFFFF : 0x0000FF;
			
            tunnel.addChildAt(circle, 0);
        	
            circle.x = cx;
            circle.y = cy - smallRadius;
        	
            if (newNote)
            {
                addNoteIndicatorTo(circle);
            }
        	
        	if(newNote){
            	circle.addEventListener(Event.COMPLETE, handleNoteArrival);
        	} else {
        		circle.addEventListener(Event.COMPLETE, removeCircle);
        	}
			
			
            circle.start( circleColour, smallRadius, largeRadius, duration, cx, cy);
        }

        private function addNoteIndicatorTo(circle : Shape) : void
        {
            var noteNumber : Number = Math.round(Math.random() * 11);
            var lv : Point = Point.polar(smallRadius, -OFFSET);        			
            var mv : Point = Point.polar(smallRadius * 0.8, 0);        			
            var rv : Point = Point.polar(smallRadius, +OFFSET);        			

            with(circle.graphics)
            {
                moveTo(lv.x, lv.y);
                lineStyle(0, colours[noteNumber], 1);
                lineTo(mv.x, mv.y);
                lineTo(rv.x, rv.y);
            }
                
            circle.rotation = angles[noteNumber];
        }
        
        private function addGridLine(shape: Shape, angle: Number): void
        {
        	var inner: Point = Point.polar(smallRadius, angle);
        	var outer: Point = Point.polar(largeRadius, angle);
        	with(shape.graphics)
        	{
        		moveTo(inner.x, inner.y - smallRadius);
                lineStyle(0, 0xFFFFFF, 0.2);
        		lineTo(outer.x, outer.y);
        	}
        }

        private function handleNoteArrival(event : Event) : void
        {
            var circle : Shape = event.target as Shape;	
        	var correctAngle : Number = adjustAngle(circle.rotation, 360);
        	var attemptAngle : Number = adjustAngle(spectrometer.pointer.rotation+90, 360);
        	
        	readout.text = correctAngle + " / " + attemptAngle;
        	
        	var noteDifference: Number = (attemptAngle - correctAngle)/30;
        	var closeness: Number = (noteDifference+0.5+24)%12;//number between 0 and 1. 0.5 is bang on.
        	
            if (closeness < 0.5)
            {
                readout.text = "MATCH";
                spectrometer.pointer.pulse(colours[angles.indexOf(attemptAngle)]);            		
            }

            //fadeCircle(event);
            removeCircle(event);
        }
        
        //private function fadeCircle(event : Event) : void
        //{
        //    var circle: ExpandingCircle = event.target as ExpandingCircle;
        //    circle.removeEventListener(Event.COMPLETE, handleNoteArrival);
        //    circle.addEventListener(Event.UNLOAD, removeCircle);
        //    circle.fadeOut(1.2, 1);
        //}
        private function removeCircle(event : Event) : void
        {
            var circle: Shape = event.target as Shape;
            if(circle.parent != null){
            	circle.parent.removeChild(circle);
            }
            //tunnel.removeChild(circle);
			//bitmapCanvas.drawGraphic();
            //circle.removeEventListener(Event.UNLOAD, removeCircle);
            circle.removeEventListener(Event.COMPLETE, removeCircle);
            circle.removeEventListener(Event.COMPLETE, handleNoteArrival);
        }
        
        private function adjustAngle(i: Number, m: Number): Number
        {
            return (i < 0) ? m - Math.abs(i)%m : i%m;
        }
        
        private function onEnterFrame(e: Event): void
        {
        	
        	var tick: Number = getServerTime();
        	
        	
        	var polarPoint: Point = mic.pitchAndConfidence;
        	var pitch: Number = polarPoint.x;
        	spectrometer.pointer.rotation = pitch*30;
        	//readout.text = polarPoint.x + ", " + polarPoint.y;
        	
        	mic.enablePitchDetection(getTimer()%100 < 30);
			
			
			var spawnTime: Number = -4;
			var lastSongTime: Number = song.systemTimeToSongTime(lastTick);
			var newSongTime: Number = song.systemTimeToSongTime(tick);
			var newEvents: Array = song.getEvents(lastSongTime, newSongTime);
			
			trace(newEvents.length);
			
			if(newEvents.length > 0){
				var songEvent: SongEvent = newEvents[0];
				var note: Number = songEvent.notes[Math.random()*songEvent.notes.length];
				spawnCircle(true, note%12, 4);

			}
//			for each(var songEvent: SongEvent in newEvents){
//				var note: Number = songEvent.notes[Math.random()*songEvent.notes.length];
//				spawnCircle(true, note%12, 4);
//			}
//			
			
			
			bitmapCanvas.update();
			lastTick = tick;
			
        }
        
        public function getServerTime(): Number
        {
        	return (new Date().getTime() - syncOffset)/1000;
        }
        
    }
}
