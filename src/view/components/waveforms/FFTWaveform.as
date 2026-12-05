package view.components.waveforms 
{
	import flash.utils.ByteArray;

	public class FFTWaveform extends AbstractWaveform
	{
		
		public function FFTWaveform( initialWidth:Number=500, initialHeight:Number=500 ) 
		{
			super( initialWidth, initialHeight );
		}
		
		// Simply supply the wave form with your sample data
		override public function draw( audioData:ByteArray ):void
		{
			var spectrLength:int = audioData.length >> 2;
			var horizontalSection:Number = visibleWidth / spectrLength;
			
			audioData.position = 0;
			
			graphics.clear();
			graphics.lineStyle( 1, 0xff0000, 1 );
			
			// move to the bottom...
			graphics.moveTo( 0,visibleHeight); 
			
			for(var i:int = 0; i < spectrLength; ++i)
			{
				var amplitude:Number = audioData.readFloat() ;
				//var flat:Number = (band + 1 ) * 0.5;
				var newX:Number = horizontalSection * i;
				//var newY:Number = amplitudeToDecibels( visibleHeight * band );
				var newY:Number =  (visibleHeight * amplitude);
				// draw it
				//trace( i + "/" + spectrLength + ". x:" + newX +" y:"+newY+" amplitude:"+amplitude);
				graphics.lineTo( newX , newY );
			}

		}
		
				
		/**
		 * Converts amplitude to dB (power).  
		 *  
		 * @param value  amplitude value
		 * @return       dB
		 * 
		 */		
		private function amplitudeToDecibels( amplitude:Number):Number
		{
			return 20 * Math.log(Math.abs(amplitude))*Math.LOG10E;
		}
		
		
	}

}