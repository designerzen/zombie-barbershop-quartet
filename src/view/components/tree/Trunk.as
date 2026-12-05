package view.components.tree 
{
	import flash.display.Shape;

	public class Trunk extends Shape
	{
		
		private var colour:uint = 0xaa1100;
		
		public function Trunk() 
		{
			super();
		}
		
		public function draw( w:Number, h:Number ):void
		{
			graphics.clear();
			graphics.beginFill( colour, 0.9 );
			graphics.drawRect( -w*0.5, -h, w, h );
			graphics.endFill();
		}
	}

}