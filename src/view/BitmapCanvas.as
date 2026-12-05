package view 
{
	import flash.display.Bitmap;
	import flash.display.BitmapData;
	import flash.display.DisplayObject;
	import flash.display.Graphics;
	import flash.display.Sprite;
	import flash.geom.Matrix;

	public class BitmapCanvas extends AbstractBitmapCanvas
	{
		private var buffer:BitmapData;
		
		private var scaleDownMatrix:Matrix;
		private var scaleUpMatrix:Matrix;
		
		private var doubleBuffered:Boolean = true;
		
		// create
		public function BitmapCanvas( w:Number, h:Number, transparent:Boolean=false, fillColour:uint=0, scaleSize:Number=2, pixelSnapping:String = "auto", smoothing:Boolean = false ) 
		{
			trace( w + ""+ h );
			var emptyBitmapData:BitmapData = new BitmapData( w, h, transparent, fillColour );	// create some new bitmap data to project into our bitmap!
			
			// create blit function
			if (doubleBuffered) 
			{
				var scaledWidth:Number = int(w / scaleSize);
				var scaledHeight:Number = int(h / scaleSize);
			
				trace( "sw : " + scaledWidth );
				buffer = new BitmapData( scaledWidth, scaledHeight, transparent, fillColour );
			}
			
			// create scalar Matrix
			scaleDownMatrix = new Matrix( 1, 0, 0, 1, 0, 0 );
			scaleDownMatrix.scale( 1/scaleSize, 1/scaleSize );
			
			scaleUpMatrix = new Matrix( 1, 0, 0, 1, 0, 0 );
			scaleUpMatrix.scale( scaleSize, scaleSize );				// update teh scale
			
			// super!
			super( emptyBitmapData, pixelSnapping, smoothing );			// Now put some 
		}
		
		private var graphics:DisplayObject;
		public function setSprite( DO:DisplayObject ):void
		{
			graphics = DO;
		}
		
		private function drawGraphic( DO:DisplayObject ):BitmapData
		{
			// copy one bitmap data over the other with a scale factor
			buffer.lock();
			// clear the bitmap data :
			buffer.fillRect( super.bitmapData.rect, 0 );
			// Now draw the graphic onto the buffer and the buffer onto the bitmap
			buffer.draw( DO, scaleDownMatrix );
			// now iunlock
			buffer.unlock();
			return buffer;
		}
		
		//
		public function update():void
		{
			// redraw the graphics
			
			// lock the screen
			super.bitmapData.lock();
			// clear the bitmap data :
			super.bitmapData.fillRect( super.bitmapData.rect, 0 );
			
			// Now draw the graphic onto the buffer and the buffer onto the bitmap
			if (doubleBuffered) super.bitmapData.draw( drawGraphic( graphics ), scaleUpMatrix );
			else super.bitmapData.draw( graphics );
			
			// now unlock the screen
			super.bitmapData.unlock();
		}
		
	}

}