/*//////////////////////////////////////////////////////////////////

B I T M A P - C A N V A S : A double buffering device for fast 
screen blitting of graphics objects

//////////////////////////////////////////////////////////////////*/

package view 
{
	import flash.display.Bitmap;
	import flash.display.BitmapData;
	
	public class AbstractBitmapCanvas extends Bitmap
	{
		
		// There is the internal super.bitmapData that forms the 
		
		public function AbstractBitmapCanvas( bitmapData:BitmapData = null, pixelSnapping:String = "auto", smoothing:Boolean = false ) 
		{
			super( bitmapData, pixelSnapping, smoothing );
		}
		
	}

}