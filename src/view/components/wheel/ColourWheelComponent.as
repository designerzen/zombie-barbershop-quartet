package view.components.wheel
{
	import flash.geom.Point;
	import view.components.wheel.ColourWheel;
	
	public class ColourWheelComponent extends ColourWheel
	{
		public static const FREQUENCY_MIN:uint = 0x000000;
		public static const FREQUENCY_MAX:uint = 0xffffff;
		
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// This just shows the wheel and takes a single mouse coord click as input!
		public function ColourWheelComponent(setRadius:int = DEFAULT_RADIUS, setBrightness:Number = 1 )
		{
			super(setRadius, setBrightness );
		}

		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// then find out the hypoteneuse and the angle.
		// NB. We need to make sure this goes from 0 to 360 in RADS, mmm ok?
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function getAngleInRadians( centerMouseX:Number, centerMouseY:Number ):Number 
		{	
			var fullCircle:Number = 360 * DEGREES_TO_RADIANS;
			var offset:Number =  0*DEGREES_TO_RADIANS;
			var hypotenuse:Number = getDistance(centerMouseX, centerMouseY);
			var cos:Number = ( centerMouseX - radius )/ hypotenuse;
			var rad:Number = Math.acos(cos);
						
			// create the offset to measure from...
			if (centerMouseY < radius) rad = offset + fullCircle - rad;
			else rad += offset;

			// if its less than zero, make it a positive number!
			if (rad < 0) rad += fullCircle;
			// and make sure we don't exceed 360!
			else if (rad > fullCircle ) rad -= fullCircle;

			return rad;
		};


		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// then find out the hypoteneuse and the angle.
		public function getAngleInDegrees( centerMouseX:Number, centerMouseY:Number ):Number 
		{
			var degrees:Number = Math.floor(180 / (Math.PI /  getAngleInRadians(centerMouseX, centerMouseY)));
			return degrees;
		};
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		//
		public function getDistance( centerMouseX:Number, centerMouseY:Number ):Number
		{
			centerMouseX -= radius;
			centerMouseY -= radius;
			var hypotenuse:Number = Math.sqrt( (centerMouseX *centerMouseX) + (centerMouseY * centerMouseY) );
			return hypotenuse;
		};


		// This looks from the centre to give an x and y coord for this location!
		public function convert( angleInRadians:Number, distance:Number ):Point
		{
			var cos:Number = Math.cos( angleInRadians );
			var sine:Number = Math.sin( angleInRadians );
			var newX:Number = (cos * distance)+radius;
			var newY:Number = (sine * distance)+radius;;
			return new Point( newX , newY);
		}
		
	}

}