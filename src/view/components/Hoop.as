package view.components 
{
	import flash.display.Sprite;
	
	public class Hoop extends Sprite
	{
		public static const RADIUS:Number = 20;
		protected var radius:Number;
		
		public function Hoop( size:Number= RADIUS ) 
		{
			radius = size;
			this.colour = 0xff0000;
		}
		
		public function set colour( col:uint ):void 
		{
			super.graphics.clear();
			super.graphics.beginFill( col, 1 );
			super.graphics.drawCircle( 0, 0, radius );
			super.graphics.endFill();			
		}
		
	}

}