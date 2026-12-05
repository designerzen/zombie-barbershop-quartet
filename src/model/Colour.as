package model 
{

	public class Colour
	{
		// Vars to access
		public var alpha:Number;
		public var red:Number;
		public var green:Number;
		public var blue:Number;		
		
		private var hexCode:uint;
		private var alphaHexCode:uint;
		
		// a function to turn this into a uint hex compatible number
		// set the RGB from a hex uint
		public function set rgb( col:uint ):void
		{
			hexCode = col;
			// set individual values
			red = (col >> 16) & 0xFF;
			green = (col >> 8) & 0xFF;
			blue = col & 0xFF;
		}
		public function get rgb():uint 
		{	
			if (!hexCode) hexCode = red << 16 | green << 8 | blue;		
			return hexCode;
		}
			
		// set the ALPHA RGB
		public function set argb( acol:uint ):void
		{
			alphaHexCode = acol;
			// set individual values
			alpha = (acol >> 24) & 0xFF;
			red = (acol >> 16) & 0xFF;
			green = (acol >> 8) & 0xFF;
			blue = acol & 0xFF;
		}
		
		public function get argb():uint
		{	
			if (!alphaHexCode) alphaHexCode = alpha << 24 | this.rgb;	
			return alphaHexCode;
		}
		
		// Init
		public function Colour( r:uint=0, g:uint=0, b:uint=0, a:Number = 1 )
		{
			red = r;
			green = g;
			blue = b;
			alpha = a;
		}
	}

}