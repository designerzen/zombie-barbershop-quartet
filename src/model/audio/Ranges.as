/*/////////////////////////////////////////////////////////////

Ranges are sets of frequencies that have a beginning base 
frequency or *** 


frequency


/////////////////////////////////////////////////////////////*/
package model.audio 
{
	
	public class Ranges
	{
		// THIS IS THE FUNDAMENTAL FREQUENCY THAT ALL ARE MARKED AGAINST :
		public static const FUNDAMENTAL_FREQUENCY:Number = 440;
				
		// Each octave has a base frequency range of x hz:
		public static const OCTAVE_RATIO:Number = 12/6;		// 2:1
		public static const PERFECT_FIFTH:Number = 12/8;	// 3:2
		public static const PERFECT_FOURTH:Number = 12/9;	// 4:3
		
		
		
		// Each octave has a base frequency range of x hz:
		//public static const OCTAVE_RANGE:int = 440;	
		
		// so in this way the next octave is double the previous
		// ie. 440, 880, 1760, 3700 etc etc...
		// or 1, 1^2, 1^3, 1^4, 1^5, 1^x where x is the octave range you want 
		
		// And we want to start around octave 4,
		
		public static const RATE:int = 44100;				// Default frequency
		
		// Frequency is how many periods in a second.
		// As we are using 44.1 khz
		public static function getOctaveRange( octave:int = 1 ):Number 
		{
			// first ensure we aint looking for zero note...
			return Math.pow( FUNDAMENTAL_FREQUENCY, octave );
		};	
		
		public static function getRange( ratio:Number=OCTAVE_RATIO, note:int=1 ):Number
		{
			return Math.pow( ratio, (note/12) );
		}

	}

}