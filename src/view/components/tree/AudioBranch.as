/*//////////////////////////////////////////////////////////////////////////////////

These are simply vertical waveforms

//////////////////////////////////////////////////////////////////////////////////*/
package view.components.tree
{
	import flash.display.Shape;

	public class AudioBranch extends Shape
	{
		public function AudioBranch( sampleData:Vector.<Number>=0 ) 
		{
			super();
			update( sampleData );
		}
		
		// height is this next sample depth
		public function update( sampleData:Vector.<Number> ):void
		{
			//var nx:Number = super._width / channelRange;
			//if (filledIn) super.graphics.drawRect( index*nx, super._height/2, nx, -value*super._height/2);
			//super.graphics.lineTo( index * nx, -(value * super._height/2) + (super._height / 2));
			graphics.clear();
			// loop through vector :
			
		};
		
		
		 
	}

}