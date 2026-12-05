package view.components.wheel
{
	import flash.display.Bitmap;
	import flash.display.Graphics;
	import flash.display.Shape;
	import flash.geom.Matrix;
	import flash.display.BitmapData;
	import flash.display.CapsStyle;
	import flash.display.GradientType;
	import flash.display.LineScaleMode;
	import model.Colour;
	
	import media.visualisations.process.colour.ColourAngles;
	
	public class ColourWheel extends Bitmap
	{
		public static const DEGREES_TO_RADIANS:Number = ( Math.PI / 180 );
		public static const DEFAULT_RADIUS:Number = 100;
		
		public var initialized:Boolean = false;
		
		protected var radius:Number;
		protected var brightness:Number;	
		
		private var wheel:Shape;

		// Safety for not getting bad results from outter radius of a circle with getPixel(); 
		// You may consider this bad coding. :)		
		// public var marginal:int = 8; 
		public var marginal:int = 0; 
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// Simply request the aRGB colour of any pixel at X , Y coordinates
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function getRGBAt( centerMouseX:Number, centerMouseY:Number ):uint 
		{
			return this.bitmapData.getPixel( centerMouseX, centerMouseY);
		};
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// Simply request the aRGB colour of any pixel at X , Y coordinates
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function getColourAt( centerMouseX:Number, centerMouseY:Number ):Colour 
		{
			//mouseX += (this.width + marginal) * 0.5;
			//mouseY += (this.height + marginal) * 0.5;
			var rgb:uint = this.bitmapData.getPixel( centerMouseX, centerMouseY);
			var red:Number = 1;
			var green:Number = 1;
			var blue:Number = 1;
			var opacity:Number = 1;
			var colour:Colour = new Colour( red, green, blue, opacity );
			return colour;
		}
		
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// a simple view that doesn't do anything by itself, but is extended by ColourWheelComponent
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function ColourWheel( setRadius:int = DEFAULT_RADIUS, setBrightness:Number = 1 ) 
		{
			radius = setRadius;
			brightness = setBrightness;
			wheel = create();
			super( draw( wheel ) , "auto", true );
			initialized = true;
		}

		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// draw the wheel as a graphic
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function create():Shape 
		{
			var angle:Number;
			var color:int;
			var matrix:Matrix; 
			var newX:Number;
			var newY:Number;
			var thickness:Number = 1 + radius / 50;
			var colourWheel:Shape = new Shape();
			var graphics:Graphics = colourWheel.graphics;
			var i:int = 0;
			
			graphics.clear();
			
			// loop through 360 degrees and draw our gradient lines
			for ( i ; i < 360; ++i ) 
			{
				// Convert the degree to radians.
				angle = i * (Math.PI / 180);
				
				// Get Color from ColorMath.angle_to_colour
				color = ColourAngles.radsToColour(angle,brightness);
				
				// Calculate the coordinate in which the line should be drawn to.
				newX = (radius+marginal) * Math.cos(angle);
				newY = (radius+marginal) * Math.sin(angle);
				
				// Create a matrix for the lines gradient color.
				matrix = new Matrix();
				matrix.createGradientBox( radius * 2, radius * 2, angle, -radius, -radius );
				
				// Create and drawn the line.
				graphics.lineStyle( thickness, 0, 1, false, LineScaleMode.NONE, CapsStyle.NONE );
				graphics.lineGradientStyle( GradientType.LINEAR, [0xFFFFFF, color], [1, 1], [127, 255], matrix );
				graphics.moveTo( 0, 0 );
				graphics.lineTo( newX, newY );
			};
			
			return colourWheel;
		};
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		//
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		private function draw( item:Shape ):BitmapData
		{
			//matrix.tx = radius+marginal;
			//matrix.ty = radius+marginal;
			var bitmapSize:Number 	= radius * 2 + marginal;
			var matrix:Matrix = new Matrix( 1,0,0,1,radius+marginal, radius+marginal );
			var wheelBitmapData:BitmapData = new BitmapData( bitmapSize, bitmapSize, false, 0 );
			wheelBitmapData.draw( item, matrix );
			return wheelBitmapData;
		};
		
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		//
		/////////////////////////////////////////////////////////////////////////////////////////////////////
		public function setSize():void
		{
			
		};
	}

}