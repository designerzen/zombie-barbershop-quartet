package controller 
{

	import flash.events.SampleDataEvent;
	import flash.utils.ByteArray;
	import flash.utils.Endian;
	import flash.geom.*;
	
	import controller.MicroPhone;
	
	//import ru.inspirit.analysis.FFT;
	//import ru.inspirit.analysis.FFTSpectrumAnalyzer;
	
	import controller.AutoCorrelator;
	
	public class ProcessMicroPhone extends MicroPhone
	{
		// SETTINGS : 
		private static const BUFFER_SIZE:int 					= 2048;
		private static const SAMPLE_RATE:Number 				= 4096;
		private static const NUMBER_OF_BANDS_PER_OCTAVE:int 	= 12;
		private static const BANDWIDTH:int 						= 22;
		private static const SMOOTH:Boolean 					= false;
		private static const SMOOTHING_RATIO:Number 			= 0.3;
		private static const ONE_NOTE_RATIO:Number 				= 1/12;
		
		private static const PITCH_SMOOTHING: Number			= 0.3;
		private static const MIN_CONFIDENCE_FOR_MATCH: Number	= 0.1;
		
		// EVENTS TO LISTEN TO :
		public static const ON_RECORDING_INITIALISING:String 	= MicroPhone.ON_RECORDING_INITIALISING;
		public static const ON_RECORDING_STARTING:String 		= MicroPhone.ON_RECORDING_STARTING;
		public static const ON_RECORDING_ACTIVITY:String 		= MicroPhone.ON_RECORDING_ACTIVITY;
		public static const ON_RECORDING_ENDING:String 			= MicroPhone.ON_RECORDING_ENDING;
		public static const ON_RECORDING_READY:String 			= MicroPhone.ON_RECORDING_READY;
		public static const ON_RECORDING_FAILED:String 			= MicroPhone.ON_RECORDING_FAILED;
		public static const ON_RECORDING_DATA:String 			= MicroPhone.ON_RECORDING_DATA;
	
		
		private var useFFT:Boolean = false;
		
		/*
		private var fft:FFT;
		private var fftHelp:FFTSpectrumAnalyzer;
		*/
		private var autoCorrelate:AutoCorrelator;
		
		private var bufferArray:ByteArray;
		private var spectralArray:ByteArray;
		
		private var currentDominantFrequency:Number = 0;
		private var currentDominantPitch:Number = 0;
		
		
		private var lastFewTones:Array = [];
		private var smoothedPoint: Point;
		
		private var iir:Number = 0.000001;
		private var smoothedWavelength: Number = 0;
		
		private var pitchDetectEnabled: Boolean = false;
	
		public function get percentage():Number { return 100*this.pitch/12 };
		public function get pitch():Number { return currentDominantPitch; };
		public function get frequency():Number { return currentDominantFrequency; };
		public function get sampleData():ByteArray { return bufferArray; };
		public function get processedSampleData():ByteArray { return spectralArray; };
		public function get micRate():Number { return super.microphone.rate * 1000;  };
		
		
		public function get pitchAndConfidence(): Point {return smoothedPoint;}
		public function get smoothedPitch(): Number {return smoothedPoint.x;}
		public function get smoothedConfidence(): Number {return smoothedPoint.y;}
		public function get isNoteCertain(): Boolean { return smoothedPoint.y > MIN_CONFIDENCE_FOR_MATCH;}
		
		
		private var temperament: Array = [
			1,
			1.0594630943592953,
			1.122462048309373,
			1.1892071150027212,
			1.2599210498948734,
			1.3348398541700346,
			1.4142135623730954,
			1.498307076876682,
			1.5874010519682,
			1.6817928305074297,
			1.7817974362806794,
			1.887748625363388
		];
		
		public function ProcessMicroPhone( dataLength:Number=2048, channels:int=2, silenceLevel:Number = MicroPhone.DEFAULT_SILENCE_THRESHOLD, gain:Number = MicroPhone.DEFAULT_MICROPHONE_GAIN, silenceTimeOut:Number = DEFAULT_SILENCE_TIMEOUT, recordImmediately:Boolean = false, stopOnSilence:Boolean = true) 
		{
			// create a new instance of the processor!
			
			// init fft instance with required length of data and specify number of channels			 
			
			// create buffer to handle sound data before/after FFT analysis
			// please note that all data that come to/from FFT Lib is LITTLE_ENDIAN	
			//bufferArray = new ByteArray();
			//bufferArray.endian = Endian.LITTLE_ENDIAN;
			
			if (useFFT) createFFT(dataLength, channels );
			else createDFT();
			
			smoothedPoint = new Point();
			
			super(silenceLevel, gain, silenceTimeOut, recordImmediately, stopOnSilence);
		}
		
		private function createDFT():void
		{
			autoCorrelate = new AutoCorrelator();
			trace("Detecting Pitch from Autocorrelator");
		}
		
		private function createFFT( dataLength:Number=2048, channels:int=2 ):void
		{
			/*
			// init FFT Spectrum helper instance to work with desired sample Rate
			fft = new FFT();
			fft.init( dataLength, channels );
			fftHelp = new FFTSpectrumAnalyzer(fft, 44100);
			// lets init Logarithmic Average mode to get more visually correct spectrum
			// you should provide min bandwidth to include and number of bands
			// you want to divide each octave to
			fftHelp.initLogarithmicAverages( BANDWIDTH, NUMBER_OF_BANDS_PER_OCTAVE);
			//	fftHelp.initLinearAverages(BANDWIDTH);
			trace("Detecting Pitch from FFT");*/
		
		}
		
		// Proccess this data yo!
		override protected function onMicrophoneData(event:SampleDataEvent):void 
		{
			// imagine that you extract data from loaded MP3 sound object into out playing sound
			//bufferArray.writeBytes( event.data );
			//bufferArray.position = 0;
			
			// PreProcess :
	
			// Process
			if (useFFT)
			{
			/*	
				// now we send our data to FFT instance
				fft.setStereoRAWDataByteArray( bufferArray );

				// perform forward FFT to calculate Real and Imaginary parts after which we can analyze sound spectrum
				fft.forwardFFT();
				
				// this method call will return average spectrum data
				spectralArray = fftHelp.analyzeSpectrum( SMOOTH );

				// now lets do some data beat detection!
				var fullSpectrumLength:int = spectralArray.length >> 2;
				var spectrumLength:int = fullSpectrumLength >> 1;
				
				var amplitude:Number;
				var frequency:Number = 0;
				*/
				/*
				// Left Channel
				for(var i:int = 0; i < spectrumLength; ++i)
				{
					frequency = i;
					amplitude = spectralArray.readFloat() ;
					// if 
				}
				
				// Right Channel
				for(var j:int = spectrumLength; j < fullSpectrumLength; ++j)
				{
					frequency = j - spectrumLength;
					amplitude = spectralArray.readFloat() ;
					// if 
				}
				*/
				
				/*
			
				// To write this back into the event after processing : 
				fft.inverseFFT();

				// now we should put data into our playing sound
				// we have to perform inverse FFT to get original data
				bufferArray.position = 0;
				bufferArray.writeBytes( fft.getStereoRAWDataByteArray() );
				bufferArray.position = 0;
				
				for(var i:int = 0; i < BUFFER_SIZE; ++i)
				{
					event.data.writeFloat( bufferArray.readFloat() );
					event.data.writeFloat( bufferArray.readFloat() );
				}
				
				*/
				
			}else {
				// PreProcess :
				if (SMOOTH) smoothedWavelength = smooth( event.data );
				// Process :
				setFrequency( event.data );				
				// Post Prod :
				//trace("Guessing DFT frequency" );
			}
			
			// Post Process :
			super.onMicrophoneData(event);
		}
	
		///////////////////////////////////////////////////////////////////////////////////
		// Take a byte array and set the class parameters!
		// trace( "Wavelength = "+wavelength );
		///////////////////////////////////////////////////////////////////////////////////
		private function setFrequency( soundData:ByteArray ):void
		{
			if(!pitchDetectEnabled) return;
			
			var searchLength: Number = 16;
			searchLength = (soundData.length * 0.25 > searchLength) ? soundData.length * 0.25 : searchLength;
			
			//vocal range is 80 hz to 1100 hz... so 137.5 samples down to 10 samples.
			var pitchDetect: Point = autoCorrelate.detectPitch( soundData, searchLength, 10, 128);
			var wavelength: Number = pitchDetect.x;
			var confidence: Number = pitchDetect.y;
			var noteNumber: Number = 0;
			
			if(confidence != 0 && wavelength != 0){
				noteNumber = frequencyToPitch(this.micRate/wavelength);
			}
			
			//do some smoothing here:
			var newCartesianPoint: Point = Point.polar(confidence, Math.PI*2*noteNumber/12);//convert from polar to cartesian
			var oldCartesianPoint: Point = Point.polar(smoothedPoint.y, Math.PI*2*smoothedPoint.x/12);//convert from polar to cartesian
			var smoothedCartesianPoint: Point = Point.interpolate(oldCartesianPoint, newCartesianPoint, PITCH_SMOOTHING);
			var center: Point = new Point();
			
			smoothedPoint.y = Point.distance(center, smoothedCartesianPoint);//get the new confidence
			smoothedPoint.x = 12*Math.atan2(smoothedCartesianPoint.y, smoothedCartesianPoint.x)/(2*Math.PI);//get the new pitch
			smoothedPoint.x = (smoothedPoint.x+12)%12;//ensure it is in the range 0 to 12, rather than -6 to 6
			//smoothedPoint.x = confidence;
			//smoothedPoint.y = wavelength;
			
			if (smoothedPoint.y < MIN_CONFIDENCE_FOR_MATCH) {
				//The estimated pitch is too uncertain;
			} else {
				currentDominantFrequency = this.micRate/wavelength;
				currentDominantPitch = frequencyToPitch(frequency); 
				//trace( "Wave currentDominantFrequency = " + currentDominantFrequency + " wavelength = " + wavelength  );
			}
		}
	
		
		///////////////////////////////////////////////////////////////////////////////////
		// Convert a frequency in hz to a pitch
		///////////////////////////////////////////////////////////////////////////////////
		private function frequencyToPitch( frequency:Number): Number
		{
			var pitchValue:Number =  ( 45 + Math.log( frequency / 440) * Math.LOG2E * 12 );
			return (pitchValue+120)%12;//make sure it is positive, then mod it
		}

		
		///////////////////////////////////////////////////////////////////////////////////
		// Smooth a waveform
		///////////////////////////////////////////////////////////////////////////////////
		protected function smooth( byteArray:ByteArray ):Number
		{
			var numSamples: uint = byteArray.bytesAvailable*0.25;
			var smoothed: Number = 0;
			var iiir: Number = 1 - iir;
			var wavelengths: Array = [];
			var lastCrossing: uint = 0;
			var wasBelow: Boolean = false;
			var numCrossings: Number = 0;
			var i: uint;
			
			for (i = 0; i < numSamples; ++i)
			{
				var sample: Number = byteArray.readFloat();
				smoothed = smoothed*iiir + sample*iir;
				var below: Boolean = smoothed < 0;
				if (below && !wasBelow)
				{
					wavelengths.push(i - lastCrossing);
					lastCrossing = i;
					++numCrossings;
				}
				wasBelow = below;
			}
			
			var numWavelengths: uint = wavelengths.length;
			var avgWavelength: Number = numSamples/numWavelengths;

			return smoothedWavelength*(1 - SMOOTHING_RATIO) + avgWavelength*SMOOTHING_RATIO;
		}
			
		
		///////////////////////////////////////////////////////////////////////////////////
		// This function returns the amplitude of the a seeked wave in the buffer.
		//  
		// @param buffer      the byteArray that is being searched.
		// @param bufferSize  the size of the buffer that we wish to search.
		// @param frequency   the frequency (in Hz) that we are searching for.
		// @param bufferPos   the starting point that we want to search from.
		// @return            amplitude of the searched frequency, if any.
		//
		///////////////////////////////////////////////////////////////////////////////////
		private function goertzel(buffer:ByteArray, bufferSize:int, frequency:int, bufferPos:int=0):Number
		{
			var skn:Number = 0;
			var skn1:Number = 0;
			var skn2:Number = 0;
			
			buffer.position = bufferPos;
			
			for (var i:int=0; i < bufferSize; ++i)
			{
				skn2 = skn1;
				skn1 = skn;
				// make sure we empty the buffer!
				if (buffer.bytesAvailable > 0) skn = 2 * Math.cos(2 * Math.PI * frequency / SAMPLE_RATE) * skn1 - skn2 + buffer.readFloat();
			}
			
			var wnk:Number = Math.exp(-2 * Math.PI * frequency / SAMPLE_RATE);
			return (skn - wnk * skn1);
		}
		
		
		public function enablePitchDetection(enabled: Boolean): void
		{
			pitchDetectEnabled = enabled;
		}
		
	}

}



