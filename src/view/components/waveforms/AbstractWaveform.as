package view.components.waveforms 
{
	import flash.display.Shape;
	import flash.utils.ByteArray;
	
	public class AbstractWaveform extends Shape
	{

		protected var visibleWidth:Number;
		protected var visibleHeight:Number;
		
		public function AbstractWaveform( initialWidth:Number=500, initialHeight:Number=500 ) 
		{
			visibleWidth = initialWidth;
			visibleHeight = initialHeight;
			super();
		}
		
		// Simply supply the wave form with your sample data
		public function draw( audioData:ByteArray ):void
		{
			graphics.clear();
			
			var spectrLength:int = audioData.length >> 2;
			for(var i:int = 0; i < spectrLength; ++i)
			{
				var spectrBand:Number = audioData.readFloat();
				// draw it
				//trace( spectrBand );
				visibleHeight;
			}

		}
		
	}

}