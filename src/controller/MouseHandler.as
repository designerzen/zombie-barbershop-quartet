package controller 
{
	import flash.display.Stage;
	import flash.events.EventDispatcher;
	import flash.events.MouseEvent;
	import flash.geom.Point;
	import flash.utils.getTimer;

	public class MouseHandler extends EventDispatcher
	{
		private var stage:Stage;
		
		private var direction:String;
		private var isMouseDown:Boolean = false;
		
		public static const DOUBLE_CLICK_DURATION:Number = 500;
		public static const UP:String = "Up";
		public static const DOWN:String = "Down";
		public static const LEFT:String = "Left";
		public static const RIGHT:String = "Right";
		
		private var pastCoord:Point = new Point();
		private var coord:Point = new Point();
		
		private var gesture:Array = new Array();
		
		public function MouseHandler( stageToListenTo:Stage ) 
		{
			stage = stageToListenTo;
			stage.addEventListener( MouseEvent.MOUSE_MOVE, onMouseMove );	// check to see if the mouse is being moved and if so change the frequency!
			stage.addEventListener( MouseEvent.MOUSE_DOWN, onMouseDown );
			stage.addEventListener( MouseEvent.MOUSE_UP, onMouseUp );
		}
		
		public function get mouseDown ( ):Boolean {	return isMouseDown;	};
		
		//
		private function onMouseDoubleClicked ( event:MouseEvent=null ):void
		{
			dispatchEvent ( new MouseEvent( MouseEvent.DOUBLE_CLICK ) );
		}
		
		// start measuring the angle...
		private var timePressed:Number = 0;
		
		private function onMouseDown ( event:MouseEvent ):void
		{
			isMouseDown = true;
			
			pastCoord.x = stage.mouseX;
			pastCoord.y = stage.mouseY;
			var timeElapsed:Number = getTimer() - timePressed;
			if (( timeElapsed < DOUBLE_CLICK_DURATION ) && (timePressed > 10))
			{ 
				// double click!
				timePressed = 0;
				onMouseDoubleClicked();
			}else {
				// single click
				timePressed = getTimer();
				dispatchEvent ( event );
			}
			
		}
		
		private function onMouseUp ( event:MouseEvent ):void
		{
			isMouseDown = false;
		
			// change gesture direction :
			coord.x = stage.mouseX;
			coord.y = stage.mouseY;
			setGesture( pastCoord.x , pastCoord.y);
			dispatchEvent ( event );
		}
		

		private function onMouseMove ( event:MouseEvent=null ):void
		{
			coord.x = stage.mouseX;
			coord.y = stage.mouseY;
			// check to see if mouse h
			dispatchEvent ( event );
		}
		
		private function setGesture( savedX:Number, savedY:Number ):void
		{
			// find out if we have travelled up or down :
			if ( coord.x < savedX ) gesture[ 0 ] = LEFT;
			else gesture[ 0 ] = RIGHT;
		
			// find out if we have gone left or right :
			if ( coord.y < savedY ) gesture[ 1 ] = UP;
			else gesture[ 1 ] = DOWN;
		}
	}

}