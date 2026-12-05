/*


The basic formula for the frequencies of the notes of the equal tempered scale is given by
fn = f0 * (a)n
where
f0 = the frequency of one fixed note which must be defined. A common choice is setting the A above middle C (A4) at f0 = 440 Hz.
n = the number of half steps away from the fixed note you are. If you are at a higher note, n is positive. If you are on a lower note, n is negative.
fn = the frequency of the note n half steps away.
a = (2)1/12 = the twelth root of 2 = the number which when multiplied by itself 12 times equals 2 = 1.059463094359...

The wavelength of the sound for the notes is found from
Wn = c/fn
where W is the wavelength and c is the speed of sound. The speed of sound depends on temperature, but is approximately 345 m/s at "room temperature."

Human-perceptible frequency range:  12Hz ~ 20kHz
	
	Sound quality
		44100 Hz Stereo
		You should provide 44100 sample values each second for each channel

		public static const TWO_PI:Number = Math.PI * 2;
		
		public static const NUM_SAMPLES:int = 8192;			// 2048, 4096, 8192
		p
		public static const LIMIT:Number = 2048;
		

		
		Step is the distance between loops.
		As I am using preset loops, where only the length changes,
		I have to find out how long to make the loop (the period)
		Based on a frequency.
		
		Now, we know that 
		step:Number = TWO_PI * 440/44100
		
		or for a specific frequency :
		
		phaseStep = 110.0*Math.pow( 2, octave + semiTone / 12 ) / RATE;
		
		now, this is the difference between steps.
		
		So how many of these phaseSteps are there in one cycle?
		
		TWO_PI / phaseStep;

		

		
		// TODO : Reverse engineer
		// private var step:Number = TWO_PI * 440/44100
		//private var A4:Number = 110.0*Math.pow( 2, 4 + 0 / 12 )/44100;
		// this is supposed to be added to counter
		
		protected function createData( index:int, requestedPeriod:Number ):Number 
		{
			//trace("CREATING NEW DATA "+ index/requestedPeriod);
			// check to see if timbres exist, and if so use them instead...
			if (timbres.length)
			{
				var mean:Number = 0;
				// loop throught the timbres and extract their waveforms...
				for each(var timbre:ITimbre in timbres)
				{
					mean += timbre.getValueAtPosition( index, requestedPeriod );
				}
				return mean / timbres.length;
			}else {
				var radians:Number = TWO_PI * (index / requestedPeriod);
				//trace("radians"+radians);
				return Math.sin( radians )*amplitude;				
			};
		}

		

		


*/
package model.audio
{
	// This holds all of our specific ranges
	public class Intonations
	{
		// Each octave has a base frequency range of x hz:
		public static const OCTAVE_RANGE:int = 440;	
		// so in this way the next octave is double the previous
		// ie. 440, 880, 1760, 3700 etc etc...
		// or 1, 1^2, 1^3, 1^4, 1^5, 1^x where x is the octave range you want 
		
		// And we want to start around octave 4,
		
		public static const RATE:int = 44100;				// Default frequency
		
		public static const A1_FREQUENCY:Number = 27.5;		// Key Frequency
		public static const C_FREQUENCY:Number = 440;		// Key Frequency
		public static const TWELTH_ROOT:Number = Math.pow(2 ,(1 / 12) )
		
		public static const MAJOR_C:Array = [ 0.1, 0.22, 0.33 ];
		
		
		
		// Frequency is how many periods in a second.
		// As we are using 44.1 khz

		
		// Frequency is how many periods in a second.
		// As we are using 44.1 khz
		// A4:Number = 110.0*Math.pow( 2, 4 + 0 / 12 )/44100;
		public static function toNote(note:int, octave:int = 5):Number 
		{
			// first ensure we aint looking for zero note...
			return Math.pow(2 ,(note / 12) * A1_FREQUENCY) * Math.pow(2, octave - 1);
		};
		
		// As we are using 44.1 khz
		// note is any number between 1-12
		public static function toFrequency( note:Number, range:Number=C_FREQUENCY ):Number 
		{
			// first ensure we aint looking for zero note...
			//if ((note >> 0) == 0) return 0;
			return range * Math.pow(2 ,(note / 12) );
		};
		
		public function toSemitone( octave:int=0, semiTone:int=0 ):void 
		{
			//Math.pow(2 , (note / 12) * C_FREQUENCY);
			var phaseStep:Number = 110.0 * Math.pow( 2, octave + semiTone / 12 );
		};
		

	}

}