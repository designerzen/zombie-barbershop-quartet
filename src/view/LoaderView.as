package view
{

// Add this to the stage and self animate
	import flash.display.Bitmap;
	import flash.display.BitmapData;
	import flash.events.Event;

	public class LoaderView extends Bitmap
	{
		
		public function LoaderView( w:Number=100, h:Number=100 ) 
		{
			var newBitmapData:BitmapData = new BitmapData( w, h, true );
			super( newBitmapData );
			addEventListener(Event.ENTER_FRAME, update );
			
		}
		
		private function update( event:Event ):void
		{
			super.bitmapData.noise( Math.random() * 10, 0, 10, 7, true );
			
			// animate the bitmap!!!
			// loop through each row and each coloumn
			for ( var c:int = 0 ; c < 100 ; ++c )
			{
				for ( var r:int = 0; r < 100; ++r )
				{
					// fetch current colour
					var colour:uint = super.bitmapData.getPixel32( c , r );
					
					// paint pixel based on something
				}
			}
			trace("Loading...");
			
		}
	
		public function dispose():void
		{
			removeEventListener(Event.ENTER_FRAME, update );
		}
	}

}