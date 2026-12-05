package view.components 
{
	import com.noteflight.standingwave3.sources.timbres.ITimbre;
	import flash.filters.DropShadowFilter;
	import gadtool.text.Label;

	public class AudioHoop extends Hoop
	{
		private var source:ITimbre;
		private var cachedFrequency:Number ;
		private static var shadow:DropShadowFilter = new DropShadowFilter( 4, 45, 0, 0.3, 20, 20, 1, 1);;
		private var label:Label;
		
		public function get timbre():ITimbre
		{ 
			return source;
		}
		
		public function AudioHoop( audioSource:ITimbre, startX:Number=0, startY:Number=0 ) 
		{
			source = audioSource;
			super();
			this.filters = [ shadow ];
			label =  new Label("0", 9);
			label.y = - radius - label.height;
			addChild( label );
			this.x = startX;
			this.y = startY;
		}
		
		override public function set colour( col:uint ):void 
		{
			super.colour = col;
		}

	
	// Set the BASELINE frequency, the others must be set individually!
		public function set frequency( freq:Number ):void 
		{ 
			// Number(0xFF) * 261.6 / 44100
			//source.frequency =  Number(0xFF) * freq / 44100;
			cachedFrequency = freq * 44000;
			
			// set the frequncy of the source
			source.frequency = cachedFrequency; 
			label.text = cachedFrequency.toFixed( 2 ) + "Hz";
			label.x = - int(label.width*0.5);
		};
	}

}